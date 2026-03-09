// import {
//   Injectable,
//   Logger,
//   NotFoundException,
//   BadRequestException,
//   ForbiddenException,
// } from '@nestjs/common';
// import { InjectRepository } from '@nestjs/typeorm';
// import { Repository, In, LessThan, MoreThan, IsNull, DataSource } from 'typeorm';
// import { v4 as uuidv4 } from 'uuid';

// import { AcademicVerification } from './academic-verification.entity';
// import { BankingVerification } from './banking-verification.entity';
// import { NationalIdVerification } from './national-id-verification.entity';

// import {
//   IYemeniComplianceService,
// } from 'src/common/interfaces/interfaces'; // adjust path
// import {
  
//   VerifyAcademicRequest,
//   VerifyBankingRequest,
//   VerifyNationalIdRequest,
//   ApproveResearcherRequest,
//   ApproveBountyComplianceRequest,
//   RejectBountyComplianceRequest,
//   ReviewReportRequest,
//   GenerateRegulatoryReportRequest,
//   AddHolidayRequest,
//   PaginationParams,

// } from 'src/common/dto/dto'; // adjust path

// import { YemeniComplianceDetail,
//   YemeniBountyCompliance,
//   YemeniComplianceStatus,
//   RegulatoryReportSummary,
//   YemeniHoliday as YemeniHolidayDto,
//   YemeniBank as YemeniBankDto,
//   YemeniUniversity as YemeniUniversityDto,
//  } from 'src/common/interfaces/responses';

// import {
//   AcademicVerificationStatus,
//   YemeniVerificationLevel,
//   VerificationMethod,
//   ComplianceRecordType,
//   ComplianceRecordStatus,
//   JobType,
//   ExportFormat,
// } from 'src/common/enums/enum';
// import { ComplianceRecord, User, YemeniBank, YemeniHoliday, YemeniUniversity } from 'src/database/entities';
// import { ApiResponse } from 'src/common/interfaces/responses';
// import { FileUploadService } from '../file-module/file-upload.service';
// import { JobService } from '../job-module/job.service';
// import { AuditService } from 'src/common/interfaces/services/audit.service';

// @Injectable()
// export class YemeniComplianceService implements IYemeniComplianceService {
//   private readonly logger = new Logger(YemeniComplianceService.name);

//   constructor(
//     @InjectRepository(User)
//     private readonly userRepository: Repository<User>,
//     @InjectRepository(AcademicVerification)
//     private readonly academicRepo: Repository<AcademicVerification>,
//     @InjectRepository(BankingVerification)
//     private readonly bankingRepo: Repository<BankingVerification>,
//     @InjectRepository(NationalIdVerification)
//     private readonly nationalIdRepo: Repository<NationalIdVerification>,
//     @InjectRepository(YemeniHoliday)
//     private readonly holidayRepo: Repository<YemeniHoliday>,
//     @InjectRepository(YemeniBank)
//     private readonly bankRepo: Repository<YemeniBank>,
//     @InjectRepository(YemeniUniversity)
//     private readonly universityRepo: Repository<YemeniUniversity>,
//     @InjectRepository(ComplianceRecord)
//     private readonly complianceRepo: Repository<ComplianceRecord>,
//     private readonly fileService: FileUploadService,
//     private readonly jobService: JobService,
//     private readonly auditService: AuditService,
//     private readonly dataSource: DataSource,
//   ) {}

//   // ========== Researcher Verification ==========

//   async listPendingResearchers(
//     params: PaginationParams,
//   ): Promise<ApiResponse<{ items: User[]; total: number }>> {
//     const { page = 1, limit = 20 } = params;

//     // Find users who have pending verification in any category
//     const [users, total] = await this.userRepository
//       .createQueryBuilder('user')
//       .leftJoinAndSelect('user.academicVerification', 'academic')
//       .leftJoinAndSelect('user.bankingVerification', 'banking')
//       .leftJoinAndSelect('user.nationalIdVerification', 'nationalId')
//       .where('academic.status = :pending OR banking.status = :pending OR nationalId.status = :pending', {
//         pending: AcademicVerificationStatus.PENDING,
//       })
//       .skip((page - 1) * limit)
//       .take(limit)
//       .getManyAndCount();

//     return ApiResponse.success({ items: users, total });
//   }

//   async getResearcherCompliance(userId: string): Promise<ApiResponse<YemeniComplianceDetail>> {
//     const user = await this.userRepository.findOne({
//       where: { id: userId },
//       relations: ['academicVerification', 'bankingVerification', 'nationalIdVerification'],
//     });
//     if (!user) {
//       throw new NotFoundException('User not found');
//     }

//     const academic = await this.academicRepo.findOne({ where: { userId }, relations: ['university'] });
//     const banking = await this.bankingRepo.findOne({ where: { userId }, relations: ['bank'] });
//     const nationalId = await this.nationalIdRepo.findOne({ where: { userId } });

//     // Mask sensitive data
//     const detail: YemeniComplianceDetail = {
//       user: {
//         id: user.id,
//         username: user.username,
//         email: user.email, // compliance officers can see full
//         // ... other fields
//       },
//       academic: academic
//         ? {
//             universityName: academic.university?.name || academic.universityName,
//             studentIdLast4: academic.studentId?.slice(-4),
//             academicProgram: academic.academicProgram,
//             enrollmentYear: academic.enrollmentYear,
//             expectedGraduationYear: academic.expectedGraduationYear,
//             verificationStatus: academic.status,
//             verificationMethod: academic.verificationMethod,
//             verifiedAt: academic.verifiedAt?.toISOString(),
//             expiresAt: academic.expiresAt?.toISOString(),
//           }
//         : undefined,
//       banking: banking
//         ? {
//             bankName: banking.bank?.name,
//             accountLast4: banking.accountNumber?.slice(-4),
//             accountHolderName: banking.accountHolderName,
//             kycLevel: banking.kycLevel,
//             centralBankRegistered: banking.centralBankRegistered,
//             taxRegistered: banking.taxRegistered,
//             amlCheckPassed: banking.amlCheckPassed,
//             sanctionsCheckPassed: banking.sanctionsCheckPassed,
//             pepCheckPassed: banking.pepCheckPassed,
//             status: banking.status,
//           }
//         : undefined,
//       nationalIdVerified: nationalId?.status === AcademicVerificationStatus.VERIFIED,
//       nationalIdLast4: nationalId?.idNumber?.slice(-4),
//       overallStatus: this.calculateOverallStatus(user),
//     };

//     return ApiResponse.success(detail);
//   }

//   async verifyAcademic(
//     userId: string,
//     data: VerifyAcademicRequest,
//   ): Promise<ApiResponse<void>> {
//     const user = await this.userRepository.findOne({ where: { id: userId } });
//     if (!user) throw new NotFoundException('User not found');

//     // Create or update academic verification record
//     let verification = await this.academicRepo.findOne({ where: { userId } });
//     if (!verification) {
//       verification = this.academicRepo.create({ userId });
//     }

//     // Hash sensitive student ID if provided
//     const studentIdHash = data.studentId ? await hash(data.studentId) : undefined;

//     verification.universityId = data.universityId;
//     verification.studentId = studentIdHash;
//     verification.academicProgram = data.academicProgram;
//     verification.enrollmentYear = data.enrollmentYear;
//     verification.expectedGraduationYear = data.expectedGraduationYear;
//     verification.verificationMethod = data.verificationMethod;
//     verification.documents = data.documentIds;
//     verification.notes = data.notes;
//     verification.status = AcademicVerificationStatus.PENDING; // Reset to pending

//     await this.academicRepo.save(verification);

//     // Log audit
//     await this.auditService.log({
//       userId: userId,
//       action: 'VERIFY_ACADEMIC',
//       entityType: 'USER',
//       entityId: userId,
//       newValues: { verificationId: verification.id },
//       ipAddress: data.ipAddress,
//       userAgent: data.userAgent,
//     });

//     return ApiResponse.success(undefined);
//   }

//   async verifyBanking(
//     userId: string,
//     data: VerifyBankingRequest,
//   ): Promise<ApiResponse<void>> {
//     const user = await this.userRepository.findOne({ where: { id: userId } });
//     if (!user) throw new NotFoundException('User not found');

//     let verification = await this.bankingRepo.findOne({ where: { userId } });
//     if (!verification) {
//       verification = this.bankingRepo.create({ userId });
//     }

//     // Hash sensitive data
//     const accountHash = await hash(data.accountNumber);
//     const nationalIdHash = data.nationalId ? await hash(data.nationalId) : undefined;

//     verification.bankCode = data.bankCode;
//     verification.accountNumber = accountHash;
//     verification.accountHolderName = data.accountHolderName;
//     verification.nationalId = nationalIdHash;
//     verification.documents = data.documentIds;
//     verification.notes = data.notes;
//     verification.status = AcademicVerificationStatus.PENDING;

//     await this.bankingRepo.save(verification);

//     await this.auditService.log({
//       userId,
//       action: 'VERIFY_BANKING',
//       entityType: 'USER',
//       entityId: userId,
//       newValues: { verificationId: verification.id },
//     });

//     return ApiResponse.success(undefined);
//   }

//   async verifyNationalId(
//     userId: string,
//     data: VerifyNationalIdRequest,
//   ): Promise<ApiResponse<void>> {
//     const user = await this.userRepository.findOne({ where: { id: userId } });
//     if (!user) throw new NotFoundException('User not found');

//     let verification = await this.nationalIdRepo.findOne({ where: { userId } });
//     if (!verification) {
//       verification = this.nationalIdRepo.create({ userId });
//     }

//     verification.idNumber = await hash(data.nationalId);
//     verification.documents = data.idImage ? [data.idImage] : undefined;
//     verification.status = AcademicVerificationStatus.PENDING;

//     await this.nationalIdRepo.save(verification);

//     await this.auditService.log({
//       userId,
//       action: 'VERIFY_NATIONAL_ID',
//       entityType: 'USER',
//       entityId: userId,
//     });

//     return ApiResponse.success(undefined);
//   }

//   async approveResearcher(
//     userId: string,
//     data: ApproveResearcherRequest,
//   ): Promise<ApiResponse<void>> {
//     // Run in transaction to update all verification records
//     await this.dataSource.transaction(async (manager) => {
//       const user = await manager.findOne(User, { where: { id: userId } });
//       if (!user) throw new NotFoundException('User not found');

//       // Update academic verification if exists
//       const academic = await manager.findOne(AcademicVerification, { where: { userId } });
//       if (academic) {
//         academic.status = AcademicVerificationStatus.VERIFIED;
//         academic.verifiedBy = data.approverId;
//         academic.verifiedAt = new Date();
//         academic.notes = data.notes;
//         await manager.save(academic);
//       }

//       // Update banking verification
//       const banking = await manager.findOne(BankingVerification, { where: { userId } });
//       if (banking) {
//         banking.status = AcademicVerificationStatus.VERIFIED;
//         banking.verifiedBy = data.approverId;
//         banking.verifiedAt = new Date();
//         await manager.save(banking);
//       }

//       // Update national ID verification
//       const nationalId = await manager.findOne(NationalIdVerification, { where: { userId } });
//       if (nationalId) {
//         nationalId.status = AcademicVerificationStatus.VERIFIED;
//         nationalId.verifiedBy = data.approverId;
//         nationalId.verifiedAt = new Date();
//         await manager.save(nationalId);
//       }

//       // Set user's verification level
//       user.yemeniVerificationLevel = data.level;
//       user.yemeniVerified = data.level !== YemeniVerificationLevel.NONE;
//       await manager.save(user);
//     });

//     await this.auditService.log({
//       userId,
//       action: 'APPROVE_RESEARCHER',
//       entityType: 'USER',
//       entityId: userId,
//       newValues: { level: data.level },
//     });

//     return ApiResponse.success(undefined);
//   }

//   // ========== Bounty Compliance ==========

//   async listPendingBounties(
//     params: PaginationParams,
//   ): Promise<ApiResponse<{ items: any[]; total: number }>> {
//     // This would query bounties that need compliance approval
//     // For now, placeholder – implement based on your bounty entity
//     throw new Error('Method not implemented.');
//   }

//   async approveBountyCompliance(
//     bountyId: string,
//     data: ApproveBountyComplianceRequest,
//   ): Promise<ApiResponse<void>> {
//     // Update bounty compliance status
//     // This is a placeholder; actual implementation depends on your bounty entity
//     await this.auditService.log({
//       action: 'APPROVE_BOUNTY_COMPLIANCE',
//       entityType: 'BOUNTY',
//       entityId: bountyId,
//       newValues: { notes: data.notes },
//     });
//     return ApiResponse.success(undefined);
//   }

//   async rejectBountyCompliance(
//     bountyId: string,
//     data: RejectBountyComplianceRequest,
//   ): Promise<ApiResponse<void>> {
//     // Update bounty compliance status with rejection reason
//     await this.auditService.log({
//       action: 'REJECT_BOUNTY_COMPLIANCE',
//       entityType: 'BOUNTY',
//       entityId: bountyId,
//       newValues: { reason: data.reason, notes: data.notes },
//     });
//     return ApiResponse.success(undefined);
//   }

//   // ========== Flagged Reports ==========

//   async listFlaggedReports(
//     params: PaginationParams,
//   ): Promise<ApiResponse<{ items: any[]; total: number }>> {
//     // Query reports flagged for Yemeni data
//     throw new Error('Method not implemented.');
//   }

//   async reviewReport(
//     reportId: string,
//     data: ReviewReportRequest,
//   ): Promise<ApiResponse<void>> {
//     // Update report with compliance review decision
//     await this.auditService.log({
//       action: 'REVIEW_REPORT',
//       entityType: 'REPORT',
//       entityId: reportId,
//       newValues: { approved: data.approved, notes: data.notes },
//     });
//     return ApiResponse.success(undefined);
//   }

//   // ========== Regulatory Reports ==========

//   async generateRegulatoryReport(
//     data: GenerateRegulatoryReportRequest,
//   ): Promise<ApiResponse<{ reportId: string; downloadUrl: string }>> {
//     // Enqueue a background job to generate the report
//     const job = await this.jobService.enqueueJob({
//       jobType: JobType.GENERATE_REGULATORY_REPORT,
//       payload: { ...data, requestedBy: data.userId },
//       createdBy: data.userId,
//     });

//     // Create a compliance record
//     const record = this.complianceRepo.create({
//       recordType: ComplianceRecordType.REGULATORY_REPORT,
//       status: ComplianceRecordStatus.PENDING,
//       requestData: data,
//       createdByUserId: data.u,
//     });
//     await this.complianceRepo.save(record);

//     return ApiResponse.success({
//       reportId: record.id,
//       downloadUrl: '', // will be available after job completes
//     });
//   }

//   async listRegulatoryReports(
//     params: PaginationParams & { type?: string; year?: number },
//   ): Promise<ApiResponse<{ items: RegulatoryReportSummary[]; total: number }>> {
//     const { page = 1, limit = 20, type, year } = params;
//     const query = this.complianceRepo
//       .createQueryBuilder('record')
//       .where('record.recordType = :type', { type: ComplianceRecordType.REGULATORY_REPORT });

//     if (type) {
//       query.andWhere('record.metadata->>\'reportType\' = :reportType', { reportType: type });
//     }
//     if (year) {
//       query.andWhere('EXTRACT(YEAR FROM record.createdAt) = :year', { year });
//     }

//     const [records, total] = await query
//       .orderBy('record.createdAt', 'DESC')
//       .skip((page - 1) * limit)
//       .take(limit)
//       .getManyAndCount();

//     const items = records.map((r) => ({
//       id: r.id,
//       type: r.metadata?.reportType,
//       periodStart: r.metadata?.periodStart,
//       periodEnd: r.metadata?.periodEnd,
//       generatedAt: r.createdAt.toISOString(),
//       generatedBy: r.createdByUserId,
//       status: r.status,
//       format: r.metadata?.format || ExportFormat.PDF,
//     }));

//     return ApiResponse.success({ items, total });
//   }

//   async downloadRegulatoryReport(id: string): Promise<ApiResponse<{ url: string }>> {
//     const record = await this.complianceRepo.findOne({ where: { id } });
//     if (!record) throw new NotFoundException('Report not found');
//     if (!record.metadata?.fileId) {
//       throw new BadRequestException('Report file not ready');
//     }

//     // Get temporary download URL from file service
//     const file = await this.fileService.getFile(record.metadata.fileId, record.createdByUserId);
//     return ApiResponse.success({ url: file.data.url! });
//   }

//   // ========== Reference Data ==========

//   async getHolidays(year?: number): Promise<ApiResponse<YemeniHolidayDto[]>> {
//     const query = this.holidayRepo.createQueryBuilder('holiday');
//     if (year) {
//       query.where('EXTRACT(YEAR FROM holiday.date) = :year', { year });
//     }
//     const holidays = await query.orderBy('holiday.date', 'ASC').getMany();
//     return ApiResponse.success(holidays);
//   }

//   async addHoliday(data: AddHolidayRequest): Promise<ApiResponse<YemeniHolidayDto>> {
//     const holiday = this.holidayRepo.create({
//       ...data,
//       date: new Date(data.date),
//     });
//     await this.holidayRepo.save(holiday);
//     return ApiResponse.success(holiday);
//   }

//   async getBanks(): Promise<ApiResponse<YemeniBankDto[]>> {
//     const banks = await this.bankRepo.find({ order: { name: 'ASC' } });
//     return ApiResponse.success(banks);
//   }

//   async getUniversities(params?: {
//     governorate?: string;
//     type?: string;
//   }): Promise<ApiResponse<YemeniUniversityDto[]>> {
//     const query = this.universityRepo.createQueryBuilder('uni');
//     if (params?.governorate) {
//       query.andWhere('uni.governorate = :governorate', { governorate: params.governorate });
//     }
//     if (params?.type) {
//       query.andWhere('uni.type = :type', { type: params.type });
//     }
//     const universities = await query.orderBy('uni.name', 'ASC').getMany();
//     return ApiResponse.success(universities);
//   }

//   // ========== Internal Helpers ==========

//   private calculateOverallStatus(user: User): string {
//     if (user.yemeniVerificationLevel === YemeniVerificationLevel.FULL) return 'FULLY_COMPLIANT';
//     if (user.yemeniVerificationLevel !== YemeniVerificationLevel.NONE) return 'PARTIALLY_COMPLIANT';
//     return 'NON_COMPLIANT';
//   }
// }