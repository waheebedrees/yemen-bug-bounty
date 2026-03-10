import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { AccountStatus, SecurityLevel } from 'src/common/enums/enums';
import { UpdateProfileDto } from './dto/update-profile.dto';
import * as bcrypt from 'bcrypt';
import { RbacScope } from 'src/common/interfaces/rbac-scope.interface';
import { AuthorizationService } from '../rbac';
import { CryptoService } from 'src/security/crypto/crypto.service';
import { ScopeType } from 'src/common/enums';



import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, In, IsNull } from 'typeorm';

import { User, SystemRole, PaymentMethod,UserNotificationSettings ,PhoneVerification} from 'src/database/entities';
import {
  IUserService,
} from 'src/common/interfaces/interfaces'; // adjust path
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

@Injectable()
export class UserService implements IUserService {

  constructor(
    @InjectRepository(SystemRole)
    private systemRoleRepo: Repository<SystemRole>,
    private cryptoService: CryptoService,
    private rbacService: AuthorizationService,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(PaymentMethod)
    private readonly paymentRepo: Repository<PaymentMethod>,
    @InjectRepository(UserNotificationSettings)
    private readonly settingsRepo: Repository<UserNotificationSettings>,
    @InjectRepository(PhoneVerification)
    private readonly phoneVerificationRepo: Repository<PhoneVerification>,
    private readonly fileService: FileService,
    private readonly auditService: AuditService,
    // private readonly notificationService: NotificationService,
    // private readonly complianceService: YemeniComplianceService,
    private readonly jobService: JobService,
  ) {}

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
    return this.userRepo.findOne({ where: { email } });
  }

  async getUser(identifier: string): Promise<User> {
    let user;
    user = await this.userRepo.findOne({
      where: { email: identifier },
    });
    if (!user) {
      user = await this.userRepo.findOne({
        where: { username: identifier },
      });
    }
    return user;
  }
  async exists(email: string) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const existing = await this.findByEmail(createUserDto.email);
    if (existing) {
      throw new BadRequestException('Email already in use');
    }
    const user = new User();
    user.email = createUserDto.email;
    user.username = createUserDto.username;
    // user.phoneNumberHash = createUserDto.phoneNumber;
    user.passwordHash = await bcrypt.hash(createUserDto.password, 12);
    user.emailHash = (await this.cryptoService.hash(createUserDto.email)).hash;
    user.accountStatus = AccountStatus.PENDING_VERIFICATION;
    user.securityLevel = SecurityLevel.STANDARD;
    user.lastPasswordChangeAt = new Date();
    user.emailVerified = false;

    user.passwordChangedAt = new Date();
    user.passwordExpiresAt = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000); // 90 days
    const savedUser = await this.userRepo.save(user);
    // Assign default roles via RBAC
    await this.assignDefaultRolesToUser(savedUser.id, {
      type: ScopeType.GLOBAL,
    });
    return savedUser;
  }

  toSafeObject(user: User) {
    return {
      id: user.id,
      email: user.email,
      username: user.username,
      isActive: user.isActive,
      isEmailVerified: user.emailVerified,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      requiresMfa: user.mfaEnabled && user.mfaType,
    };
  }

  async getProfile(userId: string): Promise<any> {
    const user = await this.userRepo.findOne({
      where: { id: userId },
      relations: ['sessions'],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }
    return this.toSafeObject(user);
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

  async assignDefaultRolesToUser(
    userId: string,
    scope: RbacScope,
    assignedBy?: string | null,
  ): Promise<void> {
    const defaultRoles = await this.systemRoleRepo.find({
      where: { isDefaultRole: true },
    });
    for (const role of defaultRoles) {
      await this.rbacService.assignRoleToUser(
        userId,
        role.roleCode,
        scope,
        assignedBy,
      );
    }
  }

  async mapToResponse(user: User) {
    const role = await this.rbacService.getUserRoles(user.id);
    const permissionsSet = await this.rbacService.getUserPermissions(user.id, {
      type: ScopeType.GLOBAL,
    });
    const permissions = Array.from(permissionsSet);
    return {
      id: user.id,
      email: user.email,
      username: user.username,
      isActive: user.isActive,
      isEmailVerified: user.emailVerified,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      requiresMfa: user.mfaEnabled && user.mfaType,
      role: role,
      permissions: permissions,
    };
  }

  async getCurrentUser(userId: string): Promise<ApiResponse<UserDetail>> {
        const user = await this.userRepo.findOne({
      where: { id: userId, deletedAt: IsNull() },
    });
    if (!user) throw new NotFoundException('User not found');

    // Fetch additional data
    const paymentMethods = await this.paymentRepo.find({ where: { userId, verified: true } });
    const settings = await this.settingsRepo.findOne({ where: { userId } }) || await this.createDefaultSettings(userId);

    const userDetail = await this.mapToUserDetail(user, paymentMethods, settings);
    return ApiResponse.success(userDetail);
  }

  updateProfile(data: UpdateProfileRequest): Promise<ApiResponse<UserProfile>> {
    throw new Error('Method not implemented.');
  }
  uploadAvatar(file: File): Promise<ApiResponse<{ avatarUrl: string; }>> {
    throw new Error('Method not implemented.');
  }
  deleteAvatar(): Promise<ApiResponse<void>> {
    throw new Error('Method not implemented.');
  }
  getUserProfile(userId: string): Promise<ApiResponse<UserProfile>> {
    throw new Error('Method not implemented.');
  }
  listUsers(params: ListUsersParams): Promise<ApiResponse<{ users: UserProfile[]; total: number; }>> {
    throw new Error('Method not implemented.');
  }
  getNotifications(params: PaginationParams & { unreadOnly?: boolean; }): Promise<ApiResponse<{ notifications: UserNotification[]; total: number; unreadCount: number; }>> {
    throw new Error('Method not implemented.');
  }
  markNotificationRead(notificationId: string): Promise<ApiResponse<void>> {
    throw new Error('Method not implemented.');
  }
  markAllNotificationsRead(): Promise<ApiResponse<void>> {
    throw new Error('Method not implemented.');
  }
  getNotificationSettings(): Promise<ApiResponse<NotificationSettingsDto>> {
    throw new Error('Method not implemented.');
  }
  updateNotificationSettings(settings: UpdateNotificationSettingsRequest): Promise<ApiResponse<NotificationSettingsDto>> {
    throw new Error('Method not implemented.');
  }
  getPaymentMethods(): Promise<ApiResponse<PaymentMethodDto[]>> {
    throw new Error('Method not implemented.');
  }
  addPaymentMethod(data: AddPaymentMethodRequest): Promise<ApiResponse<PaymentMethodDto>> {
    throw new Error('Method not implemented.');
  }
  setDefaultPaymentMethod(methodId: string): Promise<ApiResponse<void>> {
    throw new Error('Method not implemented.');
  }
  deletePaymentMethod(methodId: string): Promise<ApiResponse<void>> {
    throw new Error('Method not implemented.');
  }
  getUserStats(): Promise<ApiResponse<UserStats>> {
    throw new Error('Method not implemented.');
  }
  getActivityLog(params: PaginationParams & { types?: string[]; }): Promise<ApiResponse<ActivityItem[]>> {
    throw new Error('Method not implemented.');
  }
  requestPhoneVerification(data: RequestPhoneVerificationRequest): Promise<ApiResponse<void>> {
    throw new Error('Method not implemented.');
  }
  confirmPhoneVerification(data: ConfirmPhoneVerificationRequest): Promise<ApiResponse<void>> {
    throw new Error('Method not implemented.');
  }
  getYemeniComplianceStatus(): Promise<ApiResponse<YemeniComplianceStatus>> {
    throw new Error('Method not implemented.');

    // return this.complianceService.getResearcherCompliance(userId);

  }
  

  // ========== Internal Helpers ==========

  private async createDefaultSettings(userId: string): Promise<UserNotificationSettings> {
    const settings = this.settingsRepo.create({ userId });
    return this.settingsRepo.save(settings);
  }


  private async mapToPaymentMethodDto(method: PaymentMethod): Promise<PaymentMethodDto> {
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
      phone: user.phoneNumberHash ? this.maskPhone(user.phoneNumberHash) : undefined,
      email: user.email, // unmasked for current user
      mfaEnabled: user.mfaEnabled,
      accountStatus: user.accountStatus,
      securityLevel: user.securityLevel,
      riskScore: user.riskScore,
      lastLoginAt: user.lastLoginAt?.toISOString(),
      yemeniReportsSubmitted: user.yemeniReportsSubmitted,
      yemeniReportsAccepted: user.yemeniReportsAccepted,
      yemeniInstitutionsHelped: user.yemeniInstitutionsHelped,
      yemeniBountyEarned: user.yemeniBountyEarned,
      paymentMethods: await Promise.all(paymentMethods.map(m => this.mapToPaymentMethodDto(m))),
      notificationSettings: this.mapToSettingsDto(settings),
    };
  }
  
  private mapToSettingsDto(settings: UserNotificationSettings): NotificationSettingsDto {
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

  private async mapToUserProfile(user: User): Promise<UserProfile> {
    // Mask sensitive fields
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