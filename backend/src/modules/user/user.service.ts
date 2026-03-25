import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
  ForbiddenException,
  Logger,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { AccountStatus, FileCategory, SecurityLevel } from 'src/common/enums';
import * as bcrypt from 'bcrypt';
import { CryptoService } from 'src/security/crypto/crypto.service';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, In, IsNull } from 'typeorm';

import { AuthorizationService } from '../rbac/services/authorization/authorization.service';
import {
  User,
  SystemRole,
  PaymentMethod,
  UserNotificationSettings,
  PhoneVerification,
  UserRole,
  UserPermission,
  FileEntity,
} from 'src/database/entities';
import { IUserService } from 'src/common/interfaces/interfaces'; // adjust path
import {
  UserProfile,
  UserDetail,
  PaymentMethod as PaymentMethodDto,
  NotificationSettings as NotificationSettingsDto,
  UserStats,
  ActivityItem,
  ApiResponse,
  YemeniComplianceStatus,
  UserNotification,
  MulterFile,
} from 'src/common/interfaces/responses'; // adjust path
import {
  UpdateProfileRequest,
  ListUsersParams,
  AddPaymentMethodRequest,
  RequestPhoneVerificationRequest,
  ConfirmPhoneVerificationRequest,
  UpdateNotificationSettingsRequest,
  PaginationParams,
} from 'src/common/dto/dto'; // adjust path
import { FileService } from 'src/shared/file/file.service';
import { AuditService } from 'src/shared/audit/audit.service';
import { JobService } from 'src/shared/job/job.service';
import { UserRoleService } from '../rbac/services/user-role/user-role.service';
import { UserPermissionService } from '../rbac/services/user-permission/user-permission.service';
import { SystemRoleService } from '../rbac/services/system-role/system-role.service';
import { ScopeType } from 'src/common/enums';
import { GLOBAL_SCOPE_SENTINEL } from 'src/common/constants';
import { UserMapper } from './mappers/user.mapper';

// Then use it

@Injectable()
export class UserService implements IUserService {
  private readonly logger = new Logger(UserService.name);

  constructor(
    @InjectRepository(SystemRole)
    private systemRoleRepo: Repository<SystemRole>,
    private cryptoService: CryptoService,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(PaymentMethod)
    private readonly paymentRepo: Repository<PaymentMethod>,
    @InjectRepository(UserNotificationSettings)
    private readonly settingsRepo: Repository<UserNotificationSettings>,
    @InjectRepository(PhoneVerification)
    private readonly phoneVerificationRepo: Repository<PhoneVerification>,

    private readonly userRoleService: UserRoleService,
    private readonly userPermissionService: UserPermissionService,
    private readonly systemRoleService: SystemRoleService,
    private readonly fileService: FileService,

    private readonly authz: AuthorizationService,

    private readonly auditService: AuditService,

    private readonly userMapper: UserMapper, // new

    private readonly jobService: JobService,
    // private readonly notificationService: NotificationService,
    // private readonly complianceService: YemeniComplianceService,
  ) {}

  async getUser(userId): Promise<User> {
    const user = await this.userRepo.findOne({
      where: { id: userId, deletedAt: IsNull() },
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }
  async assignRoleToUser(
    userId: string,
    roleId: string,
    scopeType: ScopeType = ScopeType.GLOBAL,
    scopeId: string = GLOBAL_SCOPE_SENTINEL,
    assignedByUserId?: string,
  ): Promise<UserRole> {
    return this.userRoleService.assignRoleToUser(
      { userId, roleId, scopeType, scopeId },
      assignedByUserId,
    );
  }

  async grantPermissionToUser(
    userId: string,
    permissionId: string,
    scopeType: ScopeType = ScopeType.GLOBAL,
    scopeId: string = GLOBAL_SCOPE_SENTINEL,
    grantedByUserId?: string,
  ): Promise<UserPermission> {
    return this.userPermissionService.grantPermissionToUser(
      { userId, permissionId, scopeType, scopeId },
      grantedByUserId,
    );
  }
  async findOne(id: string): Promise<User> {
    const user = await this.userRepo.findOne({
      where: { id },
      relations: ['roles', 'roles.role'], // if role details needed
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepo.findOne({
      where: { email },
      relations: ['roles', 'roles.role'],
    });
  }
  async getCurrentUser(userId: string): Promise<ApiResponse<UserDetail>> {
    const user = await this.userRepo.findOne({
      where: { id: userId, deletedAt: IsNull() },
      relations: [
        'roles',
        'roles.role',
        'userPermissions',
        'userPermissions.permission',
      ],
    });
    if (!user) throw new NotFoundException('User not found');

    // Fetch effective permissions (global scope)
    const effective =
      await this.userPermissionService.getUserEffectivePermissions(
        userId,
        ScopeType.GLOBAL,
        GLOBAL_SCOPE_SENTINEL,
      );
    const permissionCodes = effective.allowed.map((p) => p.permissionCode);

    // Get role codes from assigned roles
    const roleCodes =
      user.roles?.map((ur) => ur.role?.roleCode).filter(Boolean) || [];

    // Payment methods and settings
    const paymentMethods = await this.paymentRepo.find({
      where: { userId, verified: true },
    });
    const settings =
      (await this.settingsRepo.findOne({ where: { userId } })) ||
      (await this.createDefaultSettings(userId));

    const userDetail = await this.userMapper.toUserDetail(
      user,
      paymentMethods,
      settings,
      roleCodes,
      permissionCodes,
    );
    return ApiResponse.success(userDetail);
  }

  async create(createUserDto: CreateUserDto): Promise<User> {
    const existing = await this.findByEmail(createUserDto.email);
    if (existing) {
      throw new BadRequestException('Email already in use');
    }
    const user = new User();
    user.email = createUserDto.email;
    user.username = createUserDto.username;
    // user.phoneNumberHash = createUserDto.phoneNumber;
    user.passwordHash = createUserDto.password;
    user.emailHash = (await this.cryptoService.hash(createUserDto.email)).hash;
    user.accountStatus = AccountStatus.PENDING_VERIFICATION;
    user.securityLevel = SecurityLevel.STANDARD;
    user.lastPasswordChangeAt = new Date();
    user.emailVerified = false;

    user.passwordChangedAt = new Date();
    user.passwordExpiresAt = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000); // 90 days
    const savedUser = await this.userRepo.save(user);
    // Assign default roles via RBAC
    const defaultRoles = await this.systemRoleService.getAllRoles({
      isDefaultRole: true,
    });
    for (const role of defaultRoles) {
      await this.userRoleService.assignRoleToUser(
        {
          userId: savedUser.id,
          roleId: role.id,
          scopeType: ScopeType.GLOBAL,
          scopeId: GLOBAL_SCOPE_SENTINEL,
          isActive: true,
          requiresApproval: false, // default roles usually don't require approval
          yemeniApprovalRequired: false,
        },
        null, // assignedByUserId – system or null
      );
    }

    return savedUser;
  }

  async setAccountStatus(id: string, status: AccountStatus): Promise<User> {
    const user = await this.findOne(id);
    user.accountStatus = status;
    return this.userRepo.save(user);
  }

  private async handleFailedLogin(user: User): Promise<void> {
    const maxAttempts = 5;
    const lockDuration = 15 * 60 * 1000; // 15 minutes

    const updatedAttempts = user.failedLoginAttempts + 1;

    const updateData: any = {
      failedLoginAttempts: updatedAttempts,
    };

    if (updatedAttempts >= maxAttempts) {
      updateData.accountLockedUntil = new Date(Date.now() + lockDuration);
    }

    await this.userRepo.update(user.id, updateData);
  }

  async validateUser(user: User, deviceInfo: any) {
    // if (user.accountStatus !== AccountStatus.ACTIVE) {
    //   throw new UnauthorizedException(`Account is ${user.accountStatus}`);
    // }
    if (user.accountLockedUntil && user.accountLockedUntil > new Date()) {
      const minutesLeft = Math.ceil(
        (user.accountLockedUntil.getTime() - Date.now()) / (1000 * 60),
      );
      throw new UnauthorizedException(
        `Account is locked. Try again in ${minutesLeft} minutes.`,
      );
    }
    if (user.passwordExpiresAt && user.passwordExpiresAt < new Date()) {
      throw new UnauthorizedException(
        'Password has expired. Please reset your password.',
      );
    }
  }

  private async createDefaultSettings(
    userId: string,
  ): Promise<UserNotificationSettings> {
    const settings = this.settingsRepo.create({ userId });
    return this.settingsRepo.save(settings);
  }

  async updateProfile(
    userId: string,
    data: UpdateProfileRequest,
  ): Promise<ApiResponse<UserProfile>> {
    throw new Error('Method not implemented.');
  }

  async uploadAvatar(
    userId: string,
    file: MulterFile,
  ): Promise<ApiResponse<{ avatarUrl: string | null }>> {
    const user = await this.getUser(userId);
    if (!file.mimetype.startsWith('image/')) {
      throw new BadRequestException('Only image files are allowed');
    }
    if (file.size > 2 * 1024 * 1024) {
      throw new BadRequestException('File size exceeds 2MB');
    }
    const uploadResult = await this.fileService.initiateUpload(
      {
        fileName: file.originalname,
        fileSize: file.size,
        mimeType: file.mimetype,
        category: FileCategory.AVATAR,
        relatedEntityId: userId,
      },
      userId,
    );
    // For local storage, we'd need to actually upload the file. Assuming file is already in temp location.
    // For simplicity, we'll complete upload immediately.
    if (uploadResult.data?.fileId) {
      const complete = await this.fileService.completeUpload(
        { fileId: uploadResult.data.fileId },
        userId,
      );
      const fileInfo = complete.data;
      user.profileImageUrl = fileInfo?.url ?? null; // or use a permanent URL
      await this.userRepo.save(user);
    }
    return ApiResponse.success({ avatarUrl: user.profileImageUrl });
  }

  async deleteAvatar(userId: string): Promise<ApiResponse<void>> {
    const user = await this.getUser(userId);
    if (!user.profileImageUrl) return ApiResponse.success(undefined);
    // Extract file ID from URL (if stored) and delete via file service
    // This depends on how you store URLs. For simplicity, we'll just remove the URL.
    user.profileImageUrl = null;
    await this.userRepo.save(user);
    return ApiResponse.success(undefined);
  }

  async getUserProfile(userId: string): Promise<ApiResponse<UserProfile>> {
    const user = await this.getUser(userId);
    return ApiResponse.success(await this.mapToUserProfile(user));
  }
  async listUsers(
    params: ListUsersParams,
  ): Promise<ApiResponse<{ users: UserProfile[]; total: number }>> {
    const {
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      role,
      countryCode,
      governorate,
      yemeniVerified,
      yemeniVerificationLevel,
      accountStatus,
      search,
    } = params;

    const query = this.userRepo
      .createQueryBuilder('user')
      .where('user.deletedAt IS NULL');

    if (countryCode) {
      query.andWhere('user.countryCode = :countryCode', { countryCode });
    }
    if (governorate) {
      query.andWhere('user.governorate = :governorate', { governorate });
    }
    if (yemeniVerified !== undefined) {
      query.andWhere('user.yemeniVerified = :yemeniVerified', {
        yemeniVerified,
      });
    }
    if (yemeniVerificationLevel) {
      query.andWhere('user.yemeniVerificationLevel = :level', {
        level: yemeniVerificationLevel,
      });
    }
    if (accountStatus) {
      query.andWhere('user.accountStatus = :status', { status: accountStatus });
    }
    if (search) {
      query.andWhere(
        '(user.username ILIKE :search OR user.email ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    // Role filtering – requires join with user_roles, may be complex; omit for now or implement separately.
    const [users, total] = await query
      .orderBy(`user.${sortBy}`, sortOrder.toUpperCase() as any)
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    const profiles = await Promise.all(
      users.map((u) => this.mapToUserProfile(u)),
    );
    return ApiResponse.success({ users: profiles, total });
  }

  async getNotifications(
    userId: string,
    params: PaginationParams & { unreadOnly?: boolean },
  ): Promise<
    ApiResponse<{
      notifications: UserNotification[];
      total: number;
      unreadCount: number;
    }>
  > {
    // This should query the notifications table. We'll assume there is a Notification entity.
    // For now, we'll delegate to NotificationService.
    // const result = await this.notificationService.listNotifications({
    //   userId,
    //   ...params,
    // });
    // // Get unread count
    // const unreadCount = await this.notificationService.getUnreadCount(userId);
    // return ApiResponse.success({
    //   notifications: result.data.notifications,
    //   total: result.data.total,
    //   unreadCount,
    // });
    throw new Error('Method not implemented.');
  }
  async markNotificationRead(
    userId: string,
    notificationId: string,
  ): Promise<ApiResponse<void>> {
    // Delegate to NotificationService
    // await this.notificationService.markAsRead(notificationId, userId);
    return ApiResponse.success(undefined);
  }
  async markAllNotificationsRead(userId: string): Promise<ApiResponse<void>> {
    //  await this.notificationService.markAllAsRead(userId);
    return ApiResponse.success(undefined);
  }
  async getNotificationSettings(
    userId: string,
  ): Promise<ApiResponse<NotificationSettingsDto>> {
    let settings = await this.settingsRepo.findOne({ where: { userId } });
    if (!settings) {
      settings = await this.createDefaultSettings(userId);
    }
    return ApiResponse.success(this.mapToSettingsDto(settings));
  }

  async updateNotificationSettings(
    userId: string,
    data: UpdateNotificationSettingsRequest,
  ): Promise<ApiResponse<NotificationSettingsDto>> {
    let settings = await this.settingsRepo.findOne({ where: { userId } });
    if (!settings) {
      settings = await this.createDefaultSettings(userId);
    }
    // Update allowed fields
    if (data.emailEnabled !== undefined)
      settings.emailEnabled = data.emailEnabled;
    if (data.smsEnabled !== undefined) settings.smsEnabled = data.smsEnabled;
    if (data.inAppEnabled !== undefined)
      settings.inAppEnabled = data.inAppEnabled;
    if (data.telegramEnabled !== undefined)
      settings.telegramEnabled = data.telegramEnabled;
    if (data.webhookEnabled !== undefined)
      settings.webhookEnabled = data.webhookEnabled;
    if (data.categories !== undefined)
      settings.categories = { ...settings.categories, ...data.categories };
    if (data.quietHoursEnabled !== undefined)
      settings.quietHoursEnabled = data.quietHoursEnabled;
    if (data.quietHoursStart !== undefined)
      settings.quietHoursStart = data.quietHoursStart;
    if (data.quietHoursEnd !== undefined)
      settings.quietHoursEnd = data.quietHoursEnd;
    if (data.pauseOnYemeniHolidays !== undefined)
      settings.pauseOnYemeniHolidays = data.pauseOnYemeniHolidays;
    if (data.maxDailyEmails !== undefined)
      settings.maxDailyEmails = data.maxDailyEmails;
    if (data.maxDailySms !== undefined) settings.maxDailySms = data.maxDailySms;

    await this.settingsRepo.save(settings);
    return ApiResponse.success(this.mapToSettingsDto(settings));
  }
  async getPaymentMethods(
    userId: string,
  ): Promise<ApiResponse<PaymentMethodDto[]>> {
    const methods = await this.paymentRepo.find({
      where: { userId, verified: true },
      order: { isDefault: 'DESC', createdAt: 'DESC' },
    });
    const dtos = await Promise.all(
      methods.map((m) => this.mapToPaymentMethodDto(m)),
    );
    return ApiResponse.success(dtos);
  }

  async addPaymentMethod(
    userId: string,
    data: AddPaymentMethodRequest,
  ): Promise<ApiResponse<PaymentMethodDto>> {
    const encryptedDetails = await this.encryptPaymentDetails(data.details);

    const method = this.paymentRepo.create({
      userId,
      type: data.type,
      label: data.label,
      encryptedDetails,
      isDefault: data.setAsDefault || false,
      verified: false, // requires verification later
    });
    await this.paymentRepo.save(method);

    // If set as default, unset others
    if (data.setAsDefault) {
      await this.paymentRepo.update(
        { userId, isDefault: true },
        { isDefault: false },
      );
      method.isDefault = true;
      await this.paymentRepo.save(method);
    }

    await this.auditService.log({
      userId,
      action: 'ADD_PAYMENT_METHOD',
      entityType: 'PAYMENT_METHOD',
      entityId: method.id,
    });

    return ApiResponse.success(await this.mapToPaymentMethodDto(method));
  }

  async setDefaultPaymentMethod(
    userId: string,
    methodId: string,
  ): Promise<ApiResponse<void>> {
    const method = await this.paymentRepo.findOne({
      where: { id: methodId, userId },
    });
    if (!method) throw new NotFoundException('Payment method not found');

    // Unset current default
    await this.paymentRepo.update(
      { userId, isDefault: true },
      { isDefault: false },
    );

    method.isDefault = true;
    await this.paymentRepo.save(method);

    return ApiResponse.success(undefined);
  }

  async deletePaymentMethod(
    userId: string,
    methodId: string,
  ): Promise<ApiResponse<void>> {
    const method = await this.paymentRepo.findOne({
      where: { id: methodId, userId },
    });
    if (!method) throw new NotFoundException('Payment method not found');

    await this.paymentRepo.remove(method);
    return ApiResponse.success(undefined);
  }

  async getUserStats(userId: string): Promise<ApiResponse<UserStats>> {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    // Fetch additional stats from other services (reports, bounties)
    // For now, we'll use the user's aggregated fields.
    const stats: UserStats = {
      reports: {
        submitted: user.reportsSubmitted,
        accepted: user.reportsAccepted,
        awarded: user.reportsAwarded,
        averageSeverity: user.averageSeverityScore,
        bySeverity: {}, // would need to query
      },
      bounties: {
        totalEarned: user.totalBountyEarned,
        currency: 'USD',
        byYear: {}, // query
        pending: 0, // query
        paid: 0,
      },
      institutions: {
        helped: user.yemeniInstitutionsHelped,
        unique: user.yemeniInstitutionsHelped,
      },
      reputation: {
        score: user.reputationScore,
        rank: 0, // compute later
        level: this.getReputationLevel(user.reputationScore),
      },
      activity: {
        lastMonthReports: 0,
        lastMonthComments: 0,
        lastMonthBounties: 0,
      },
      yemeniSpecific: {
        verified: user.yemeniVerified,
        academicVerified: user.isYemeniAcademic || false,
        bankingCompliant: false, // would need to check banking compliance
        totalYemeniBounty: user.yemeniBountyEarned,
      },
    };

    return ApiResponse.success(stats);
  }
  async getActivityLog(
    userId: string,
    params: PaginationParams & { types?: string[] },
  ): Promise<ApiResponse<ActivityItem[]>> {
    // This would query audit logs or a dedicated activity table.
    // For now, return empty array.
    return ApiResponse.success([]);
  }
  async requestPhoneVerification(
    userId: string,
    data: RequestPhoneVerificationRequest,
  ): Promise<ApiResponse<void>> {
    // const user = await this.userRepo.findOne({ where: { id: userId } });
    //   if (!user) throw new NotFoundException('User not found');

    //   // Hash phone for storage
    //   const phoneHash = await hash(data.phone);

    //   // Check if phone already verified for this user
    //   if (user.phoneVerified && user.phoneNumberHash === phoneHash) {
    //     throw new BadRequestException('Phone already verified');
    //   }
    // // Generate 6-digit code
    //   const code = randomInt(100000, 999999).toString();

    //   // Store verification record
    //   const verification = this.phoneVerificationRepo.create({
    //     userId,
    //     phoneNumberHash: phoneHash,
    //     code,
    //     expiresAt: moment().add(10, 'minutes').toDate(),
    //   });
    //   await this.phoneVerificationRepo.save(verification);

    //   // Send SMS via notification service
    //   await this.notificationService.sendSms({
    //     to: data.phone,
    //     message: `Your verification code is: ${code}`,
    //     userId,
    //   });
    throw new Error('Method not implemented.');
  }
  confirmPhoneVerification(
    userId: string,
    data: ConfirmPhoneVerificationRequest,
  ): Promise<ApiResponse<void>> {
    throw new Error('Method not implemented.');
  }
  async getYemeniComplianceStatus(
    userId: string,
  ): Promise<ApiResponse<YemeniComplianceStatus>> {
    // return this.complianceService.getResearcherCompliance(userId);

    throw new Error('Method not implemented.');
  }

  // ========== Internal Helpers ==========

  private async mapToPaymentMethodDto(
    method: PaymentMethod,
  ): Promise<PaymentMethodDto> {
    // Decrypt details? Only last 4 digits etc. We'll return masked details.
    return {
      id: method.id,
      type: method.type,
      label: method.label,
      isDefault: method.isDefault,
      details: await this.maskPaymentDetails(method.encryptedDetails),
      verified: method.verified,
      createdAt: method.createdAt.toISOString(),
    };
  }
  private async mapToUserDetail(
    user: User,
    paymentMethods: PaymentMethod[],
    settings: UserNotificationSettings,
  ): Promise<UserDetail> {
    const profile = await this.mapToUserProfile(user);
    return {
      ...profile,
      phone: user.phoneNumberHash
        ? this.maskPhone(user.phoneNumberHash)
        : undefined,
      email: user.email,
      mfaEnabled: user.mfaEnabled,
      accountStatus: user.accountStatus,
      securityLevel: user.securityLevel,
      riskScore: user.riskScore,
      lastLoginAt: user.lastLoginAt?.toISOString(),
      yemeniReportsSubmitted: user.yemeniReportsSubmitted,
      yemeniReportsAccepted: user.yemeniReportsAccepted,
      yemeniInstitutionsHelped: user.yemeniInstitutionsHelped,
      yemeniBountyEarned: user.yemeniBountyEarned,
      paymentMethods: await Promise.all(
        paymentMethods.map((m) => this.mapToPaymentMethodDto(m)),
      ),
      notificationSettings: this.mapToSettingsDto(settings),
    };
  }

  private mapToSettingsDto(
    settings: UserNotificationSettings,
  ): NotificationSettingsDto {
    return {
      emailEnabled: settings.emailEnabled,
      smsEnabled: settings.smsEnabled,
      inAppEnabled: settings.inAppEnabled,
      telegramEnabled: settings.telegramEnabled,
      webhookEnabled: settings.webhookEnabled,
      categories: settings.categories,
      quietHoursEnabled: settings.quietHoursEnabled,
      quietHoursStart: settings.quietHoursStart,
      quietHoursEnd: settings.quietHoursEnd,
      pauseOnYemeniHolidays: settings.pauseOnYemeniHolidays,
      maxDailyEmails: settings.maxDailyEmails,
      maxDailySms: settings.maxDailySms,
    };
  }

  async mapToUserProfile(user: User): Promise<UserProfile> {
    const effective =
      await this.userPermissionService.getUserEffectivePermissions(
        user.id,
        ScopeType.GLOBAL,
        GLOBAL_SCOPE_SENTINEL,
      );
    const permissionCodes = effective.allowed.map((p) => p.permissionCode);

    // Get role codes from assigned roles
    const roleCodes =
      user.roles?.map((ur) => ur.role?.roleCode).filter(Boolean) || [];
    return {
      id: user.id,
      username: user.username,
      email: user.email ? this.maskEmail(user.email) : undefined,
      profileImageUrl: user.profileImageUrl,
      bio: user.biography,
      bioArabic: user.biographyArabic,
      countryCode: user.countryCode,
      governorate: user.governorate,
      city: user.city,
      yemeniVerified: user.yemeniVerified,
      yemeniVerificationLevel: user.yemeniVerificationLevel,
      isYemeniStudent: user.isYemeniStudent,
      isYemeniAcademic: user.isYemeniAcademic,
      isYemeniProfessional: user.isYemeniProfessional,
      areasOfExpertise: user.areasOfExpertise,
      certifications: user.certifications,
      reputationScore: user.reputationScore,
      reportsSubmitted: user.reportsSubmitted,
      reportsAccepted: user.reportsAccepted,
      totalBountyEarned: user.totalBountyEarned,
      createdAt: user.createdAt.toISOString(),
      yemeniReportsSubmitted: user.yemeniReportsSubmitted,
      yemeniReportsAccepted: user.yemeniReportsAccepted,
      yemeniInstitutionsHelped: user.yemeniInstitutionsHelped,
      yemeniBountyEarned: user.yemeniBountyEarned,
      securityLevel: user.securityLevel,
      riskScore: user.riskScore,
      lastSeenAt: user.lastSeenAt?.toISOString(),
      role: roleCodes,
      permissions: permissionCodes,
    };
  }

  async mapToResponse(user: User): Promise<UserProfile> {
    return {
      id: user.id,
      username: user.username,
      email: user.email ? this.maskEmail(user.email) : undefined,
      profileImageUrl: user.profileImageUrl,
      bio: user.biography,
      bioArabic: user.biographyArabic,
      countryCode: user.countryCode,
      governorate: user.governorate,
      city: user.city,
      yemeniVerified: user.yemeniVerified,
      yemeniVerificationLevel: user.yemeniVerificationLevel,
      isYemeniStudent: user.isYemeniStudent,
      isYemeniAcademic: user.isYemeniAcademic,
      isYemeniProfessional: user.isYemeniProfessional,
      areasOfExpertise: user.areasOfExpertise,
      certifications: user.certifications,
      reputationScore: user.reputationScore,
      reportsSubmitted: user.reportsSubmitted,
      reportsAccepted: user.reportsAccepted,
      totalBountyEarned: user.totalBountyEarned,
      createdAt: user.createdAt.toISOString(),
      yemeniReportsSubmitted: user.yemeniReportsSubmitted,
      yemeniReportsAccepted: user.yemeniReportsAccepted,
      yemeniInstitutionsHelped: user.yemeniInstitutionsHelped,
      yemeniBountyEarned: user.yemeniBountyEarned,
      securityLevel: user.securityLevel,
      riskScore: user.riskScore,
      lastSeenAt: user.lastSeenAt?.toISOString(),
      role: [],
      permissions: [],
    };
  }

  private maskEmail(email: string): string {
    const [local, domain] = email.split('@');
    if (local.length <= 2) return '***@' + domain;
    return local.substring(0, 2) + '***@' + domain;
  }

  private maskPhone(phoneHash: string): string {
    // Since it's hashed, we can't mask; better to store last 4 digits separately.
    // For now, return placeholder.
    return '****' + phoneHash.slice(-4);
  }

  private async encryptPaymentDetails(details: any): Promise<any> {
    // Use encryption service (from earlier) to encrypt sensitive fields.
    // For now, return as is (but in production, encrypt).
    return details;
  }

  private async maskPaymentDetails(encrypted: any): Promise<any> {
    // Decrypt and mask sensitive fields.
    // Return only non‑sensitive info (e.g., last 4 digits).
    return { masked: true };
  }

  private getReputationLevel(score: number): string {
    if (score >= 1000) return 'Expert';
    if (score >= 500) return 'Advanced';
    if (score >= 100) return 'Intermediate';
    return 'Beginner';
  }
}
