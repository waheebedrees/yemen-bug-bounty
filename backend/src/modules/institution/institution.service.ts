import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, In, Not } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import * as crypto from 'crypto';

import {
  Institution,
  User,
  InstitutionMemberEntity,
} from 'src/database/entities';

import { FileService } from 'src/shared/file/file.service';
import { AuditService } from 'src/shared/audit/audit.service';

import { NotificationService } from 'src/shared/notification/notification.service';
import { AuthorizationService } from '../rbac/services/authorization/authorization.service';

import { IInstitutionService } from 'src/common/interfaces/interfaces';

import {
  CreateInstitutionRequest,
  UpdateInstitutionRequest,
  AddMemberRequest,
  UpdateMemberRequest,
  VerificationRequest,
  ListInstitutionsParams,
  ListProgramsParams,
  ListReportsParams,
} from 'src/common/dto/dto';

import {
  InstitutionDetail,
  InstitutionProfile,
  InstitutionMember,
  InstitutionCompliance,
  InstitutionStats,
  InstitutionPerformance,
  BountyProgramSummary,
  ReportSummary,
} from 'src/common/interfaces/responses';

import { PaginationParams } from 'src/common/dto/dto';
import { ApiResponse } from 'src/common/interfaces/responses';

import {
  InstitutionType,
  InstitutionVerificationStatus,
  InstitutionMembershipType,
  FileCategory,
  AccountStatus,
  ScopeType,
} from 'src/common/enums';

import { CryptoService } from 'src/security/crypto/crypto.service';
import { ResourcePermissionService } from '../rbac/services/resource-permission.service';
import { GLOBAL_SCOPE_SENTINEL } from 'src/common/constants';

@Injectable()
export class InstitutionService implements IInstitutionService {
  private readonly logger = new Logger(InstitutionService.name);

  constructor(
    @InjectRepository(Institution)
    private readonly institutionRepo: Repository<Institution>,
    @InjectRepository(InstitutionMemberEntity)
    private readonly memberRepo: Repository<InstitutionMemberEntity>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    private readonly fileService: FileService,
    private readonly auditService: AuditService,
    private readonly notificationService: NotificationService,
    private readonly authz: AuthorizationService,
    private readonly cryptoService: CryptoService,
    private readonly resourcePermission: ResourcePermissionService,

    // private readonly complianceService: YemeniComplianceService,
    private readonly dataSource: DataSource,
  ) {}

  async createInstitution(
    userId: string,
    data: CreateInstitutionRequest,
  ): Promise<ApiResponse<InstitutionDetail>> {
    const institution = new Institution();
    institution.name = data.name;
    institution.institutionType = data.institutionType;
    institution.nameArabic = data.nameArabic || null;
    institution.governorate = data.governorate || null;
    institution.contactEmail = data.contactEmail;
    institution.description = data.description ?? null;
    institution.descriptionArabic = data.descriptionArabic ?? null;
    institution.websiteUrl = data.websiteUrl ?? null;
    institution.address = data.address ?? null;
    institution.addressArabic = data.addressArabic ?? null;
    institution.subSector = data.subSector ?? null;
    institution.legalName = data.legalName ?? null;
    institution.securityEmail = data.securityEmail ?? null;
    institution.legalNameArabic = data.legalNameArabic ?? null;
    institution.sector = data.sector ?? null;
    institution.yemeniRegistrationNumber =
      data.yemeniRegistrationNumber ?? null;
    institution.yemeniMinistryAffiliation =
      data.yemeniMinistryAffiliation ?? null;
    institution.verificationStatus = InstitutionVerificationStatus.PENDING;
    institution.city = data.city ?? null;

    await this.institutionRepo.save(institution);

    // Add creator as owner – only entity fields
    await this.addMemberInternal(institution.id, {
      userId: userId,
      membershipType: InstitutionMembershipType.OWNER,
      joinedAt: new Date(),
      invitedByUserId: userId, // adjust field name to match your entity
      membershipStatus: 'ACTIVE', // if this is a string column, ok
      canManagePrograms: true,
      canManageMembers: true,
      canViewReports: true,
      canTriageReports: true,
      canPayBounties: true,
      canManageSettings: true,
    });

    const detail = await this.getInstitutionDetail(institution.id, userId);
    return ApiResponse.success(detail.data);
  }
  listInstitutions(
    params: ListInstitutionsParams,
  ): Promise<
    ApiResponse<{ institutions: InstitutionProfile[]; total: number }>
  > {
    throw new Error('Method not implemented.');
  }
  async getInstitution(id: string): Promise<ApiResponse<InstitutionProfile>> {
    const institution = await this.institutionRepo.findOne({
      where: { id, status: Not('DELETED') },
    });
    if (!institution) throw new NotFoundException('Institution not found');
    const profile = await this.mapToProfile(institution);
    return ApiResponse.success(profile);
  }

  async getInstitutionDetail(
    id: string,
    userId: string,
  ): Promise<ApiResponse<InstitutionDetail>> {
    const institution = await this.institutionRepo.findOne({
      where: { id, status: Not('DELETED') },
    });
    if (!institution) throw new NotFoundException('Institution not found');

    // Global admin check (platform‑wide)
    // const canViewGlobal = await this.authz.checkPermission(
    //   userId,
    //   'institution:read:any',
    //   ScopeType.GLOBAL,
    //   GLOBAL_SCOPE_SENTINEL,
    // );

    // let hasAccess = canViewGlobal;

    // if (!hasAccess) {
    //   // Resource‑specific check (institution scope)
    //   hasAccess = await this.resourcePermission.checkResourcePermission(
    //     userId,
    //     institution.createdByUserId,
    //     'institution:read:any',
    //     'institution:read:own',
    //     ScopeType.INSTITUTION,
    //     id,
    //   );
    // }

    // if (!hasAccess) {
    //   throw new ForbiddenException('You do not have permission to view this institution');
    // }

    const members = await this.memberRepo.find({
      where: { institutionId: id, membershipStatus: 'ACTIVE' },
      relations: ['user'],
    });

    const memberDtos = await Promise.all(
      members.map((m) => this.mapToMemberDto(m)),
    );

    const detail: InstitutionDetail = {
      ...(await this.mapToProfile(institution)),
      legalName: institution.legalName ?? undefined,
      legalNameArabic: institution.legalNameArabic ?? undefined,
      securityEmail: institution.securityEmail ?? undefined,
      contactEmail: institution.contactEmail ?? undefined,
      address: institution.address ?? undefined,
      addressArabic: institution.addressArabic ?? undefined,
      sector: institution.sector ?? undefined,
      subSector: institution.subSector ?? undefined,
      yemeniRegistrationNumber: institution.yemeniRegistrationNumber
        ? institution.yemeniRegistrationNumber.slice(-4)
        : undefined,
      yemeniTaxNumber: institution.yemeniTaxNumber
        ? institution.yemeniTaxNumber.slice(-4)
        : undefined,
      securityMaturityLevel: institution.securityMaturityLevel,
      complianceFrameworks: institution.complianceFrameworks,
      securityCertifications: institution.securityCertifications,
      acceptedPaymentMethods: institution.acceptedPaymentMethods,
      paymentTermsDays: institution.paymentTermsDays,
      autoPaymentEnabled: institution.autoPaymentEnabled,
      yemeniBankCode: institution.yemeniBankCode,
      yemeniBankAccountLast4: institution.yemeniBankAccountHash?.slice(-4),
      status: institution.status,
      members: memberDtos,
      programs: institution.totalPrograms,
      stats: [],
    };

    return ApiResponse.success(detail);
  }

  updateInstitution(
    id: string,
    data: UpdateInstitutionRequest,
  ): Promise<ApiResponse<InstitutionDetail>> {
    throw new Error('Method not implemented.');
  }
  uploadLogo(
    id: string,
    file: File,
  ): Promise<ApiResponse<{ logoUrl: string }>> {
    throw new Error('Method not implemented.');
  }
  deleteLogo(id: string): Promise<ApiResponse<void>> {
    throw new Error('Method not implemented.');
  }
  getMembers(
    id: string,
    params: PaginationParams,
  ): Promise<ApiResponse<{ members: InstitutionMember[]; total: number }>> {
    throw new Error('Method not implemented.');
  }
  addMember(
    id: string,
    data: AddMemberRequest,
  ): Promise<ApiResponse<InstitutionMember>> {
    throw new Error('Method not implemented.');
  }
  updateMember(
    id: string,
    userId: string,
    data: UpdateMemberRequest,
  ): Promise<ApiResponse<InstitutionMember>> {
    throw new Error('Method not implemented.');
  }
  removeMember(id: string, userId: string): Promise<ApiResponse<void>> {
    throw new Error('Method not implemented.');
  }
  getPrograms(
    id: string,
    params: ListProgramsParams,
  ): Promise<ApiResponse<{ programs: BountyProgramSummary[]; total: number }>> {
    throw new Error('Method not implemented.');
  }
  requestVerification(
    id: string,
    data: VerificationRequest,
  ): Promise<ApiResponse<void>> {
    throw new Error('Method not implemented.');
  }
  getComplianceStatus(id: string): Promise<ApiResponse<InstitutionCompliance>> {
    throw new Error('Method not implemented.');
  }
  getStats(
    id: string,
    period?: 'week' | 'month' | 'year',
  ): Promise<ApiResponse<InstitutionStats>> {
    throw new Error('Method not implemented.');
  }
  getReports(
    id: string,
    params: ListReportsParams,
  ): Promise<ApiResponse<{ reports: ReportSummary[]; total: number }>> {
    throw new Error('Method not implemented.');
  }

  private async addMemberInternal(
    institutionId: string,
    data: Partial<InstitutionMemberEntity>,
  ): Promise<InstitutionMemberEntity> {
    const member = this.memberRepo.create({
      institutionId,
      ...data,
    });
    return this.memberRepo.save(member);
  }

  private async mapToProfile(inst: Institution): Promise<InstitutionProfile> {
    return {
      id: inst.id,
      name: inst.name,
      nameArabic: inst.nameArabic ?? undefined,
      description: inst.description ?? undefined,
      descriptionArabic: inst.descriptionArabic ?? undefined,
      // logoUrl: inst.logoUrl ?? undefined,
      websiteUrl: inst.websiteUrl ?? undefined,
      institutionType: inst.institutionType,
      countryCode: inst.countryCode,
      governorate: inst.governorate ?? undefined,
      city: inst.city ?? undefined,
      verificationStatus: inst.verificationStatus,
      hasBountyProgram: inst.hasBountyProgram,
      totalPrograms: inst.totalPrograms,
      totalReports: inst.totalReports,
      totalBountiesPaid: inst.totalBountiesPaid,
      createdAt: inst.createdAt.toISOString(),
    };
  }

  private async mapToMemberDto(
    member: InstitutionMemberEntity,
  ): Promise<InstitutionMember> {
    const user =
      member.user ||
      (await this.userRepo.findOne({ where: { id: member.userId } }));
    return {
      userId: member.userId,
      username: user?.username,
      email: user?.email,
      profileImageUrl: user?.profileImageUrl ?? undefined,
      membershipType: member.membershipType,
      title: member.title,
      department: member.department,
      canManagePrograms: member.canManagePrograms,
      canManageMembers: member.canManageMembers,
      canViewReports: member.canViewReports,
      canTriageReports: member.canTriageReports,
      canPayBounties: member.canPayBounties,
      canManageSettings: member.canManageSettings,
      membershipStatus: member.membershipStatus,
      joinedAt: member.joinedAt.toISOString(),
    };
  }
}
