

import {
  Injectable,
  NotFoundException,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, LessThan } from 'typeorm';
import { AttachmentStatus, AttachmentType, MessageAttachment } from '../entity/message-attachments';
import { ConfigService } from '@nestjs/config';
import * as AWS from 'aws-sdk';

@Injectable()
export class AttachmentService {
  private s3: AWS.S3;
  constructor(
    @InjectRepository(MessageAttachment)
    private attachmentRepo: Repository<MessageAttachment>,
    private configService: ConfigService,
  ) {
    this.s3 = new AWS.S3({
      region: configService.get('aws.region'),
      accessKeyId: configService.get('aws.accessKeyId'),
      secretAccessKey: configService.get('aws.secretAccessKey'),
    });
  }

  async generateUploadUrl(messageId: string, userId: string, fileName: string, fileSize: number, mimeType: string) {
    const attachment = this.attachmentRepo.create({
      messageId, uploadedById: userId, fileName, originalFileName: fileName,
      fileSize, mimeType, type: this.detectType(mimeType), status: AttachmentStatus.UPLOADING,
    });
    await this.attachmentRepo.save(attachment);
    const key = `attachments/${attachment.id}/${Date.now()}_${fileName}`;
    const uploadUrl = await this.s3.getSignedUrlPromise('putObject', {
      Bucket: this.configService.get('aws.bucket'),
      Key: key,
      Expires: 3600,
      ContentType: mimeType,
    });
    return { uploadUrl, attachmentId: attachment.id, s3Key: key };
  }

  async confirmUpload(attachmentId: string, userId: string, encryptionMetadata: any) {
    const attachment = await this.attachmentRepo.findOne({ where: { id: attachmentId, uploadedById: userId } });
    if (!attachment) throw new NotFoundException();
    attachment.encryptedFileUrl = encryptionMetadata.encryptedFileUrl;
    attachment.thumbnailUrl = encryptionMetadata.thumbnailUrl || null;
    attachment.metadata = { ...attachment.metadata, ...encryptionMetadata, processingStartedAt: new Date() };
    attachment.status = AttachmentStatus.PROCESSING;
    await this.attachmentRepo.save(attachment);
    // Optionally trigger async processing
    return attachment;
  }

  async getDownloadUrl(attachmentId: string, userId: string) {
    const attachment = await this.attachmentRepo.findOne({ where: { id: attachmentId }, relations: ['message'] });
    if (!attachment) throw new NotFoundException();
    // Verify user has access to the message (simplified)
    // For production, check message's conversation/group membership
    const key = attachment.metadata.s3Key;
    const url = await this.s3.getSignedUrlPromise('getObject', {
      Bucket: this.configService.get('aws.bucket'),
      Key: key,
      Expires: 3600,
    });
    return { attachment, url };
  }

  private detectType(mimeType: string): AttachmentType {
    if (mimeType.startsWith('image/')) return AttachmentType.IMAGE;
    if (mimeType.startsWith('video/')) return AttachmentType.VIDEO;
    if (mimeType.startsWith('audio/')) return AttachmentType.AUDIO;
    if (mimeType.includes('pdf') || mimeType.includes('document')) return AttachmentType.DOCUMENT;
    if (mimeType.includes('zip') || mimeType.includes('tar')) return AttachmentType.ARCHIVE;
    return AttachmentType.OTHER;
  }
}
