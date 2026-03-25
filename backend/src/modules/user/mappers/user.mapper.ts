// // src/modules/user/mappers/user.mapper.ts
// import { Injectable, Logger } from '@nestjs/common';
// import { BaseMapper } from '../../../common/mappers/base.mapper';
// import { User } from '../../../database/entities';
// import {
//   UserProfile,
//   UserDetail,
// } from 'src/common/interfaces/responses';
// import { PermissionCode } from '../../../common/constants';
// import { UserPermissionService } from '../../rbac/services/user-permission/user-permission.service';
// import { UserRoleService } from '../../rbac/services/user-role/user-role.service';
// import { AccountStatus, ScopeType } from '../../../common/enums';
// import { GLOBAL_SCOPE_SENTINEL } from '../../../common/constants';

// import { UserListItem } from '../interfaces/responses/user-list-item.interface';
// import { UserPermissionInfo } from '../interfaces/responses/user-permission-info.interface';
// @Injectable()
// export class UserMapper extends BaseMapper<User, UserProfile> {
//   private readonly logger = new Logger(UserMapper.name);

//   constructor(
//     private readonly userPermissionService: UserPermissionService,
//     private readonly userRoleService: UserRoleService,
//   ) {
//     super();
//   }

//   /**
//    * Get user's effective permissions (cached or computed)
//    */
//   private async getUserPermissions(userId: string): Promise<PermissionCode[]> {
//     try {
//       const effective = await this.userPermissionService.getUserEffectivePermissions(
//         userId,
//         ScopeType.GLOBAL,
//         GLOBAL_SCOPE_SENTINEL,
//       );
//       return effective.allowed.map(p => p.permissionCode as PermissionCode);
//     } catch (error) {
//       this.logger.error(`Failed to get permissions for user ${userId}: ${error.message}`);
//       return [];
//     }
//   }

//   /**
//    * Get user's role codes
//    */
//   private async getUserRoles(userId: string): Promise<string[]> {
//     try {
//       const userRoles = await this.userRoleService.getUserRoles(userId,  ScopeType.GLOBAL, GLOBAL_SCOPE_SENTINEL)
//       return userRoles.map(ur => ur.role?.roleCode).filter(Boolean);
//     } catch (error) {
//       this.logger.error(`Failed to get roles for user ${userId}: ${error.message}`);
//       return [];
//     }
//   }

//   /**
//    * Mask email for privacy
//    */
//   private maskEmail(email: string): string {
//     if (!email) return '';
//     const [local, domain] = email.split('@');
//     if (local.length <= 2) return '***@' + domain;
//     return local.substring(0, 2) + '***@' + domain;
//   }

//   /**
//    * Mask phone for privacy
//    */
//   private maskPhone(phone: string): string {
//     if (!phone || phone.length < 8) return '****';
//     return '****' + phone.slice(-4);
//   }

//   /**
//    * Get user's display name (full name or username)
//    */
//   private getDisplayName(user: User): string {
//     return user.username;
//   }

//   /**
//    * Basic user profile (public info)
//    */
//   async toDto(user: User): Promise<UserProfile> {
//     const permissions = await this.getUserPermissions(user.id);
//     const roles = await this.getUserRoles(user.id);

//     return {
//       id: user.id,
//       username: user.username,
//       email: this.maskEmail(user.email),
//       profileImageUrl: user.profileImageUrl,
//       bio: user.biography,
//       bioArabic: user.biographyArabic,
//       countryCode: user.countryCode,
//       governorate: user.governorate,
//       city: user.city,
//       yemeniVerified: user.yemeniVerified,
//       yemeniVerificationLevel: user.yemeniVerificationLevel,
//       isYemeniStudent: user.isYemeniStudent,
//       isYemeniAcademic: user.isYemeniAcademic,
//       isYemeniProfessional: user.isYemeniProfessional,
//       areasOfExpertise: user.areasOfExpertise,
//       certifications: user.certifications,
//       reputationScore: user.reputationScore,
//       reportsSubmitted: user.reportsSubmitted,
//       reportsAccepted: user.reportsAccepted,
//       totalBountyEarned: user.totalBountyEarned,
//       createdAt: user.createdAt.toISOString(),
//       yemeniReportsSubmitted: user.yemeniReportsSubmitted,
//       yemeniReportsAccepted: user.yemeniReportsAccepted,
//       yemeniInstitutionsHelped: user.yemeniInstitutionsHelped,
//       yemeniBountyEarned: user.yemeniBountyEarned,
//       securityLevel: user.securityLevel,
//       riskScore: user.riskScore,
//       lastSeenAt: user.lastSeenAt?.toISOString(),
//       role: roles,
//       permissions: permissions,
//     };
//   }

//   /**
//    * Detailed user profile (for authenticated user or admins)
//    */
//   async toUserDetail(
//     user: User,
//     paymentMethods: any[],
//     settings: any,
//     roles: string[],
//     permissions: PermissionCode[],
//   ): Promise<UserDetail> {
//     const profile = await this.toDto(user);

//     return {
//       ...profile,
//       phone: user.phoneNumberHash ? this.maskPhone(user.phoneNumberHash) : undefined,
//       email: user.email, // Full email for authorized users
//       mfaEnabled: user.mfaEnabled,
//       accountStatus: user.accountStatus,
//       securityLevel: user.securityLevel,
//       riskScore: user.riskScore,
//       lastLoginAt: user.lastLoginAt?.toISOString(),
//       yemeniReportsSubmitted: user.yemeniReportsSubmitted,
//       yemeniReportsAccepted: user.yemeniReportsAccepted,
//       yemeniInstitutionsHelped: user.yemeniInstitutionsHelped,
//       yemeniBountyEarned: user.yemeniBountyEarned,
//       paymentMethods: paymentMethods,
//       notificationSettings: settings,
//       role: roles, // Additional detailed roles
//       permissions: permissions, // All permissions
//     };
//   }

// /**
//  * User list item (for admin lists)
//  */
// async toListItem(user: User): Promise<UserListItem> {
//   const permissions = await this.getUserPermissions(user.id);
//   const roles = await this.getUserRoles(user.id);

//   return {
//     id: user.id,
//     username: user.username,
//     email: this.maskEmail(user.email),
//     profileImageUrl: user.profileImageUrl,
//     countryCode: user.countryCode,
//     governorate: user.governorate,
//     city: user.city,
//     yemeniVerified: user.yemeniVerified,
//     yemeniVerificationLevel: user.yemeniVerificationLevel,
//     accountStatus: user.accountStatus,
//     securityLevel: user.securityLevel,
//     reputationScore: user.reputationScore,
//     reportsSubmitted: user.reportsSubmitted,
//     reportsAccepted: user.reportsAccepted,
//     totalBountyEarned: user.totalBountyEarned,
//     createdAt: user.createdAt.toISOString(),
//     lastLoginAt: user.lastLoginAt?.toISOString(),
//     lastSeenAt: user.lastSeenAt?.toISOString(),
//     role: roles.slice(0, 3), // Show only primary roles in list view
//     permissionsCount: permissions.length,

//     // Derived status flags
//     isActive: user.accountStatus === AccountStatus.ACTIVE,
//     isVerified: user.yemeniVerified,
//     hasMfaEnabled: user.mfaEnabled || false,

//     // Optional fields
//     riskScore: user.riskScore,
//     failedLoginAttempts: user.failedLoginAttempts,
//     accountLockedUntil: user.accountLockedUntil?.toISOString(),
//   };
// }
//   /**
//    * Get user permission info (for frontend permission checks)
//    */
//   async toPermissionInfo(userId: string): Promise<UserPermissionInfo> {
//     const permissions = await this.getUserPermissions(userId);
//     const roles = await this.getUserRoles(userId);

//     return {
//       userId,
//       roles,
//       permissions,
//       hasPermission: (permission: PermissionCode) => permissions.includes(permission),
//       hasAnyPermission: (perms: PermissionCode[]) => perms.some(p => permissions.includes(p)),
//       hasAllPermissions: (perms: PermissionCode[]) => perms.every(p => permissions.includes(p)),
//       hasRole: (role: string) => roles.includes(role),
//     };
//   }
// }
import { Injectable } from '@nestjs/common';
import {
  User,
  PaymentMethod,
  UserNotificationSettings,
} from 'src/database/entities';
import {
  UserProfile,
  UserDetail,
  PaymentMethod as PaymentMethodDto,
  NotificationSettings as NotificationSettingsDto,
} from 'src/common/interfaces/responses';

@Injectable()
export class UserMapper {
  /**
   * Maps a User entity to a UserProfile DTO.
   * Used for public profiles and list views.
   */
  toUserProfile(
    user: User,
    roleCodes: string[] = [],
    permissionCodes: string[] = [],
  ): UserProfile {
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

  /**
   * Maps a User entity to a detailed UserDetail DTO.
   * Includes private information like email, phone, and associated data.
   */
  async toUserDetail(
    user: User,
    paymentMethods: PaymentMethod[] = [],
    settings: UserNotificationSettings | null,
    roleCodes: string[] = [],
    permissionCodes: string[] = [],
  ): Promise<UserDetail> {
    const profile = this.toUserProfile(user, roleCodes, permissionCodes);
    return {
      ...profile,
      phone: user.phoneNumberHash
        ? this.maskPhone(user.phoneNumberHash)
        : undefined,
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
      paymentMethods: await Promise.all(
        paymentMethods.map((m) => this.toPaymentMethodDto(m)),
      ),
      notificationSettings: this.toNotificationSettingsDto(settings),
    };
  }

  /**
   * Maps a PaymentMethod entity to a DTO.
   */
  async toPaymentMethodDto(method: PaymentMethod): Promise<PaymentMethodDto> {
    // Mask sensitive details – you may implement decryption here
    return {
      id: method.id,
      type: method.type,
      label: method.label,
      isDefault: method.isDefault,
      details: { masked: true }, // replace with actual masked details
      verified: method.verified,
      createdAt: method.createdAt.toISOString(),
    };
  }

  /**
   * Maps UserNotificationSettings to DTO.
   */
  toNotificationSettingsDto(
    settings: UserNotificationSettings | null,
  ): NotificationSettingsDto {
    if (!settings) {
      // Return defaults if no settings found
      return {
        emailEnabled: true,
        smsEnabled: false,
        inAppEnabled: true,
        telegramEnabled: false,
        webhookEnabled: false,
        categories: {
          community: true,
          marketing: false,
          systemAlerts: true,
          bountyUpdates: true,
          reportUpdates: true,
          yemeniCompliance: true,
        },
        quietHoursEnabled: true,
        quietHoursStart: '22:00:00',
        quietHoursEnd: '08:00:00',
        pauseOnYemeniHolidays: true,
        maxDailyEmails: 50,
        maxDailySms: 5,
      };
    }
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

  // ========== Private helpers ==========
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
}
