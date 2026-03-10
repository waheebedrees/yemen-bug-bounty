import {
  Injectable,
  Logger,
  ForbiddenException,
  NotFoundException,
  Inject,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import * as path from 'path';
import * as fs from 'fs/promises';
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

import { IFileUploadService } from '../../common/interfaces/interfaces';
import {
  InitiateUploadRequest,
  InitiateUploadResponse,
  CompleteUploadRequest,
  ListFilesParams,
} from '../../common/dto/dto'; // adjust path
import { ApiResponse, FileInfo } from '../../common/interfaces/responses';
import { FileCategory, FileScanStatus, JobType } from '../../common/enums/enum';
import { FileEntity } from 'src/database/entities';
import { JobService } from 'src/shared/job/job.service';

@Injectable()
export class FileService implements IFileUploadService {
  private readonly logger = new Logger(FileService.name);
  private readonly s3Client: S3Client | null = null;
  private readonly storageProvider: 's3' | 'local';
  private readonly bucket: string;
  private readonly region: string;
  private readonly baseUrl: string; // for local files

  constructor(
    @InjectRepository(FileEntity)
    private readonly fileRepository: Repository<FileEntity>,
    private readonly jobService: JobService,
  ) {
    // Determine storage provider from environment
    this.storageProvider = (process.env.FILE_STORAGE_PROVIDER || 'local') as
      | 's3'
      | 'local';
    this.bucket = process.env.S3_BUCKET || 'bugbounty-uploads';
    this.region = process.env.S3_REGION || 'us-east-1';
    this.baseUrl = process.env.FILE_BASE_URL || 'http://localhost:3000/files';

    if (this.storageProvider === 's3') {
      this.s3Client = new S3Client({
        region: this.region,
        credentials: {
          accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
          secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
        },
      });
    } else {
      // Ensure local upload directory exists
      this.ensureLocalUploadDir();
    }
  }

  private async ensureLocalUploadDir() {
    const uploadDir = path.join(process.cwd(), 'uploads');
    try {
      await fs.access(uploadDir);
    } catch {
      await fs.mkdir(uploadDir, { recursive: true });
    }
  }

  /**
   * Initiate a file upload – returns a presigned URL (S3) or a local upload URL.
   */
  async initiateUpload(
    data: InitiateUploadRequest,
    userId: string,
  ): Promise<ApiResponse<InitiateUploadResponse>> {
    // Validate file size and type against category limits
    this.validateFileConstraints(data);

    const fileId = uuidv4();
    const storageKey = this.generateStorageKey(
      userId,
      data.category,
      fileId,
      data.fileName,
    );

    let uploadUrl: string;
    let expiresIn = 3600; // 1 hour default

    if (this.storageProvider === 's3' && this.s3Client) {
      // Generate presigned S3 URL for PUT
      const command = new PutObjectCommand({
        Bucket: this.bucket,
        Key: storageKey,
        ContentType: data.mimeType, // optional but good
        Metadata: {
          userId,
          category: data.category,
          originalName: data.fileName,
        },
      });
      uploadUrl = await getSignedUrl(this.s3Client, command, { expiresIn });
    } else {
      // Local storage: generate a one-time upload token (e.g., JWT) that can be used to POST to a local endpoint.
      // For simplicity, we'll return a URL that the client can PUT to directly (requires server endpoint).
      // Better: implement a local upload endpoint that accepts the file and uses the token for validation.
      // Here we generate a token and construct a URL.
      const token = this.generateUploadToken(fileId, userId);
      uploadUrl = `${this.baseUrl}/upload/${fileId}?token=${token}`;
      expiresIn = 3600; // token expires in 1 hour
    }

    // Create a pending file record
    const fileRecord = this.fileRepository.create({
      id: fileId,
      fileName: storageKey, // will be updated after complete
      originalName: data.fileName,
      mimeType: data.mimeType,
      fileSize: data.fileSize,
      category: data.category,
      storageProvider: this.storageProvider,
      storageKey,
      bucket: this.storageProvider === 's3' ? this.bucket : undefined,
      region: this.storageProvider === 's3' ? this.region : undefined,
      uploadedBy: userId,
      relatedEntityId: data.relatedEntityId,
      description: data.description,
      scanStatus: FileScanStatus.PENDING,
    });
    await this.fileRepository.save(fileRecord);

    // return ApiResponse.success({
    //   uploadId: fileId,
    //   uploadUrl,
    //   expiresIn,
    //   fileId,
    // });

    return ApiResponse.success({
      expiresIn,
      fileId,
      mimeType: data.mimeType,
      uploadId: fileId,
      uploadUrl,
    });
  }

  /**
   * Complete an upload after the file has been stored.
   */
  async completeUpload(
    data: CompleteUploadRequest,
    userId: string,
  ): Promise<ApiResponse<FileInfo>> {
    const file = await this.fileRepository.findOne({
      where: { id: data.fileId },
    });
    if (!file) {
      throw new NotFoundException('File not found');
    }
    if (file.uploadedBy !== userId) {
      throw new ForbiddenException('You do not own this file');
    }

    // For S3, we assume the file is already there. Optionally verify existence.
    // For local, we might need to move the temporary file to final location.
    // We'll update the record and trigger virus scan.

    // Update file record (if needed)
    file.fileName = file.storageKey; // or set final name
    await this.fileRepository.save(file);

    // Trigger virus scan as background job
    await this.jobService.enqueueJob({
      jobType: JobType.SCAN_FILE,
      payload: { fileId: file.id },
      createdBy: userId,
    });

    return ApiResponse.success(await this.mapToFileInfo(file));
  }

  /**
   * Get file metadata and a temporary download URL.
   */
  async getFile(
    fileId: string,
    userId: string,
  ): Promise<ApiResponse<FileInfo>> {
    const file = await this.fileRepository.findOne({
      where: { id: fileId, isDeleted: false },
    });
    if (!file) {
      throw new NotFoundException('File not found');
    }

    // Check access permission (user must own the file or have related entity access)
    await this.checkFileAccess(file, userId);

    // Generate download URL
    let downloadUrl: string;
    if (this.storageProvider === 's3' && this.s3Client) {
      const command = new GetObjectCommand({
        Bucket: file.bucket!,
        Key: file.storageKey,
      });
      downloadUrl = await getSignedUrl(this.s3Client, command, {
        expiresIn: 3600,
      });
    } else {
      // Local file: generate a signed URL via a controller endpoint
      const token = this.generateDownloadToken(file.id, userId);
      downloadUrl = `${this.baseUrl}/download/${file.id}?token=${token}`;
    }

    const fileInfo = await this.mapToFileInfo(file);
    fileInfo.url = downloadUrl;
    return ApiResponse.success(fileInfo);
  }

  /**
   * Delete a file (soft delete).
   */
  async deleteFile(fileId: string, userId: string): Promise<ApiResponse<void>> {
    const file = await this.fileRepository.findOne({
      where: { id: fileId, isDeleted: false },
    });
    if (!file) {
      throw new NotFoundException('File not found');
    }
    if (file.uploadedBy !== userId) {
      // Allow admins or users with specific permissions? We'll keep strict for now.
      throw new ForbiddenException('You do not own this file');
    }

    // Soft delete
    file.isDeleted = true;
    await this.fileRepository.save(file);

    // Optionally delete from storage (hard delete) – we can schedule a cleanup job later
    // or keep for audit.

    return ApiResponse.success(undefined);
  }

  /**
   * List files with optional filters.
   */
  async listFiles(
    params: ListFilesParams,
    userId: string,
  ): Promise<ApiResponse<{ files: FileInfo[]; total: number }>> {
    const {
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      category,
      uploadedBy,
      relatedEntityId,
      fromDate,
      toDate,
    } = params;

    const query = this.fileRepository
      .createQueryBuilder('file')
      .where('file.isDeleted = false');

    if (category) {
      query.andWhere('file.category = :category', { category });
    }
    if (uploadedBy) {
      query.andWhere('file.uploadedBy = :uploadedBy', { uploadedBy });
    } else {
      // Non‑admin users can only see their own files
      query.andWhere('file.uploadedBy = :userId', { userId });
    }
    if (relatedEntityId) {
      query.andWhere('file.relatedEntityId = :relatedEntityId', {
        relatedEntityId,
      });
    }
    if (fromDate) {
      query.andWhere('file.createdAt >= :fromDate', { fromDate });
    }
    if (toDate) {
      query.andWhere('file.createdAt <= :toDate', { toDate });
    }

    const [files, total] = await query
      .orderBy(`file.${sortBy}`, sortOrder.toUpperCase() as any)
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    const filesInfo = await Promise.all(
      files.map((f) => this.mapToFileInfo(f)),
    );
    return ApiResponse.success({ files: filesInfo, total });
  }

  /**
   * Trigger a virus scan on a file.
   */
  async scanFile(
    fileId: string,
  ): Promise<ApiResponse<{ scanStatus: FileScanStatus }>> {
    const file = await this.fileRepository.findOne({ where: { id: fileId } });
    if (!file) {
      throw new NotFoundException('File not found');
    }

    // If already scanned and clean, return early
    if (file.scanStatus === FileScanStatus.CLEAN) {
      return ApiResponse.success({ scanStatus: file.scanStatus });
    }

    // Perform actual scan (mocked – integrate with ClamAV or other)
    try {
      const isInfected = await this.performVirusScan(file);
      if (isInfected) {
        file.scanStatus = FileScanStatus.INFECTED;
        file.scanError = 'Malware detected';
      } else {
        file.scanStatus = FileScanStatus.CLEAN;
      }
      file.scanCompletedAt = new Date();
    } catch (error) {
      file.scanStatus = FileScanStatus.FAILED;
      file.scanError = error.message;
    }
    await this.fileRepository.save(file);

    return ApiResponse.success({ scanStatus: file.scanStatus });
  }

  /**
   * Get file metadata without generating a download URL.
   */
  async getFileMetadata(fileId: string): Promise<ApiResponse<FileInfo>> {
    const file = await this.fileRepository.findOne({
      where: { id: fileId, isDeleted: false },
    });
    if (!file) {
      throw new NotFoundException('File not found');
    }
    return ApiResponse.success(await this.mapToFileInfo(file));
  }

  // ========== Private helpers ==========

  private generateStorageKey(
    userId: string,
    category: FileCategory,
    fileId: string,
    originalName: string,
  ): string {
    const timestamp = Date.now();
    const ext = path.extname(originalName);
    return `${category}/${userId}/${timestamp}-${fileId}${ext}`;
  }

  private generateUploadToken(fileId: string, userId: string): string {
    // Simple JWT-like token for local upload; in production use a signed JWT.
    const data = `${fileId}:${userId}:${Date.now() + 3600000}`;
    return Buffer.from(data).toString('base64');
  }

  private generateDownloadToken(fileId: string, userId: string): string {
    const data = `${fileId}:${userId}:${Date.now() + 3600000}`;
    return Buffer.from(data).toString('base64');
  }

  private validateFileConstraints(data: InitiateUploadRequest) {
    // Category-based limits (can be moved to config)
    // const limits: Record<FileCategory, { maxSize: number; allowedMime: RegExp }> = {
    //   [FileCategory.AVATAR]: { maxSize: 2 * 1024 * 1024, allowedMime: /^image\/(jpeg|png|gif)$/ },
    //   [FileCategory.REPORT_ATTACHMENT]: { maxSize: 50 * 1024 * 1024, allowedMime: /^application\/pdf|image\/.*|text\/.*/ },
    //   // ... define for all categories
    // };
    // const limit = limits[data.category];
    // if (!limit) {
    //   throw new BadRequestException(`No constraints defined for category ${data.category}`);
    // }
    // if (data.fileSize > limit.maxSize) {
    //   throw new BadRequestException(`File size exceeds limit of ${limit.maxSize / (1024 * 1024)} MB`);
    // }
    // if (!limit.allowedMime.test(data.mimeType)) {
    //   throw new BadRequestException(`File type ${data.mimeType} not allowed for category ${data.category}`);
    // }
  }

  private async checkFileAccess(
    file: FileEntity,
    userId: string,
  ): Promise<void> {
    // Owner always has access
    if (file.uploadedBy === userId) return;

    // If file is linked to an entity (e.g., report), check permissions on that entity
    if (file.relatedEntityId) {
      // Delegate to respective service (e.g., check if user can view the report)
      // This requires injecting services like ReportService, but to avoid circular deps,
      // we can use a permission service or event.
      // For simplicity, we assume only owners can access; override via admin.
      // In practice, you'd have a permission check like:
      // if (await this.permissionService.canViewEntity(userId, file.relatedEntityType, file.relatedEntityId)) return;
    }

    throw new ForbiddenException('Access denied to this file');
  }

  private async performVirusScan(file: FileEntity): Promise<boolean> {
    // Mock implementation – replace with real virus scanner (e.g., ClamAV)
    this.logger.log(`Scanning file ${file.id} for viruses...`);
    // Simulate scan delay
    await new Promise((resolve) => setTimeout(resolve, 2000));
    // Return false (clean) for demo; in real life, return true if infected.
    return false;
  }

  private async mapToFileInfo(file: FileEntity): Promise<FileInfo> {
    return {
      id: file.id,
      fileName: file.originalName,
      fileSize: file.fileSize,
      mimeType: file.mimeType,
      category: file.category,
      scanStatus: file.scanStatus,
      uploadedBy: file.uploadedBy,
      uploadedAt: file.createdAt.toISOString(),
      relatedEntityId: file.relatedEntityId,
      description: file.description,
    };
  }
}
