# 🧼 Full Implementation of Shared Helpers for Yemen Bug Bounty Platform (NestJS + TypeORM)

Based on your provided TypeORM entities, here is the complete implementation of the `shared/` folder with all helpers: constants, utilities, mappers, permission service, guards, decorators, and interceptor. This code is ready to be placed in your NestJS project, assuming your entities are located at `src/infrastructure/database/entities/`.

---

## 📁 Project Structure

```
src/
├── shared/
│   ├── constants/
│   │   ├── roles.const.ts
│   │   ├── permissions.const.ts
│   │   ├── yemeni-holidays.const.ts
│   │   └── index.ts
│   ├── utils/
│   │   ├── report-id.util.ts
│   │   ├── yemeni-holiday.util.ts
│   │   └── index.ts
│   ├── mappers/
│   │   ├── user.mapper.ts
│   │   ├── report.mapper.ts
│   │   └── index.ts
│   ├── permissions/
│   │   ├── permission.service.ts
│   │   ├── guards/
│   │   │   ├── view-report.guard.ts
│   │   │   └── manage-program.guard.ts
│   │   └── index.ts
│   ├── decorators/
│   │   ├── current-user.decorator.ts
│   │   ├── require-permission.decorator.ts
│   │   └── index.ts
│   └── interceptors/
│       └── transform.interceptor.ts
```

---

## 1️⃣ Constants

### `shared/constants/roles.const.ts`

```typescript
export const ROLES = {
  PLATFORM_ADMIN: 'PLATFORM_ADMIN',
  SECURITY_ANALYST: 'SECURITY_ANALYST',
  COMPLIANCE_OFFICER: 'COMPLIANCE_OFFICER',
  YEMENI_AUDITOR: 'YEMENI_AUDITOR',
  INSTITUTION_OWNER: 'INSTITUTION_OWNER',
  INSTITUTION_ADMIN: 'INSTITUTION_ADMIN',
  INSTITUTION_SECURITY: 'INSTITUTION_SECURITY',
  INSTITUTION_VIEWER: 'INSTITUTION_VIEWER',
  YEMENI_RESEARCHER: 'YEMENI_RESEARCHER',
  ACADEMIC_RESEARCHER: 'ACADEMIC_RESEARCHER',
  YEMENI_COMPLIANCE_MANAGER: 'YEMENI_COMPLIANCE_MANAGER',
  YEMENI_BANKING_OFFICER: 'YEMENI_BANKING_OFFICER',
} as const;

export type RoleCode = typeof ROLES[keyof typeof ROLES];
```

### `shared/constants/permissions.const.ts`

```typescript
export const PERMISSIONS = {
  // Yemeni Compliance
  YEMENI_VIEW_COMPLIANCE: 'yemeni:view_compliance',
  YEMENI_MANAGE_COMPLIANCE: 'yemeni:manage_compliance',
  YEMENI_APPROVE_RESEARCHER: 'yemeni:approve_researcher',
  YEMENI_VIEW_BANKING: 'yemeni:view_banking',
  YEMENI_GENERATE_REPORTS: 'yemeni:generate_reports',

  // User Management
  USER_CREATE: 'user:create',
  USER_READ: 'user:read',
  USER_UPDATE: 'user:update',
  USER_DELETE: 'user:delete',
  USER_SUSPEND: 'user:suspend',
  USER_VERIFY_YEMENI: 'user:verify_yemeni',

  // Report Management
  REPORT_CREATE: 'report:create',
  REPORT_READ: 'report:read',
  REPORT_UPDATE: 'report:update',
  REPORT_TRIAGE: 'report:triage',
  REPORT_ASSIGN: 'report:assign',

  // Institution Management
  INSTITUTION_CREATE: 'institution:create',
  INSTITUTION_READ: 'institution:read',
  INSTITUTION_UPDATE: 'institution:update',
  PROGRAM_CREATE: 'program:create',
  PROGRAM_MANAGE: 'program:manage',

  // Bounty Management
  BOUNTY_CREATE: 'bounty:create',
  BOUNTY_APPROVE: 'bounty:approve',
  BOUNTY_PAY: 'bounty:pay',
  BOUNTY_VIEW: 'bounty:view',
} as const;

export type PermissionCode = typeof PERMISSIONS[keyof typeof PERMISSIONS];
```

### `shared/constants/yemeni-holidays.const.ts`

```typescript
// List of fixed Yemeni holidays for 2025 (extend as needed)
export const YEMENI_HOLIDAYS_2025 = [
  '2025-04-10', // Eid al-Fitr
  '2025-04-11',
  '2025-04-12',
  '2025-06-16', // Eid al-Adha
  '2025-06-17',
  '2025-06-18',
  '2025-06-19',
  '2025-07-07', // Islamic New Year
  '2025-09-15', // Prophet's Birthday
  '2025-05-22', // National Day
  '2025-09-26', // Revolution Day
  '2025-11-30', // Independence Day
];

export const YEMENI_HOLIDAYS = [...YEMENI_HOLIDAYS_2025];
```

### `shared/constants/index.ts`

```typescript
export * from './roles.const';
export * from './permissions.const';
export * from './yemeni-holidays.const';
```

---

## 2️⃣ Utilities

### `shared/utils/report-id.util.ts`

```typescript
/**
 * Generates a unique report ID in format YBB-YYYY-XXXXX
 * @param createdAt Date of creation
 * @param sequence Sequential number for the year
 */
export function generateReportId(createdAt: Date, sequence: number): string {
  const year = createdAt.getFullYear();
  const paddedSequence = sequence.toString().padStart(5, '0');
  return `YBB-${year}-${paddedSequence}`;
}
```

### `shared/utils/yemeni-holiday.util.ts`

```typescript
import { YEMENI_HOLIDAYS } from '../constants';

/**
 * Checks if a given date is a Yemeni holiday.
 */
export function isYemeniHoliday(date: Date): boolean {
  const dateString = date.toISOString().split('T')[0];
  return YEMENI_HOLIDAYS.includes(dateString);
}

/**
 * Calculates the number of Yemeni business days between two dates.
 * Excludes Fridays and Yemeni holidays.
 * @param start Start date (inclusive)
 * @param end End date (inclusive)
 */
export function calculateYemeniBusinessDays(start: Date, end: Date): number {
  let count = 0;
  const current = new Date(start);
  while (current <= end) {
    const isFriday = current.getDay() === 5; // Friday
    if (!isFriday && !isYemeniHoliday(current)) {
      count++;
    }
    current.setDate(current.getDate() + 1);
  }
  return count;
}
```

### `shared/utils/index.ts`

```typescript
export * from './report-id.util';
export * from './yemeni-holiday.util';
```

---

## 3️⃣ Mappers

### `shared/mappers/user.mapper.ts`

```typescript
import { Injectable } from '@nestjs/common';
import { User } from '../../../infrastructure/database/entities/user.entity';
import {
  UserProfileResponseDto,
  UserSummaryResponseDto,
} from '../../../application/dtos/response/users/user-profile.response.dto';

@Injectable()
export class UserMapper {
  toProfileDto(user: User, includeSensitive = false): UserProfileResponseDto {
    const dto: UserProfileResponseDto = {
      id: user.id,
      username: user.username,
      email: user.email,
      fullName: user.fullNameHash, // Note: actual decryption would happen here
      profileImageUrl: user.profileImageUrl,
      countryCode: user.countryCode,
      governorate: user.governorate,
      city: user.city,
      timezone: user.timezone,
      preferredLanguage: user.preferredLanguage,
      yemeniVerificationLevel: user.yemeniVerificationLevel,
      yemeniVerified: user.yemeniVerified,
      isYemeniStudent: user.isYemeniStudent,
      isYemeniAcademic: user.isYemeniAcademic,
      isYemeniProfessional: user.isYemeniProfessional,
      biography: user.biography,
      biographyArabic: user.biographyArabic,
      websiteUrl: user.websiteUrl,
      githubUsername: user.githubUsername,
      linkedinUrl: user.linkedinUrl,
      twitterUsername: user.twitterUsername,
      areasOfExpertise: user.areasOfExpertise,
      certifications: user.certifications,
      toolsUsed: user.toolsUsed,
      yearsOfExperience: user.yearsOfExperience,
      reputationScore: user.reputationScore,
      reportsSubmitted: user.reportsSubmitted,
      reportsAccepted: user.reportsAccepted,
      reportsAwarded: user.reportsAwarded,
      totalBountyEarned: Number(user.totalBountyEarned),
      yemeniBountyEarned: Number(user.yemeniBountyEarned),
      yemeniReportsSubmitted: user.yemeniReportsSubmitted,
      yemeniReportsAccepted: user.yemeniReportsAccepted,
      yemeniInstitutionsHelped: user.yemeniInstitutionsHelped,
      accountStatus: user.accountStatus,
      mfaEnabled: user.mfaEnabled,
      createdAt: user.createdAt,
      lastLoginAt: user.lastLoginAt,
      lastSeenAt: user.lastSeenAt,
    };

    if (includeSensitive && user.phoneNumberHash) {
      // In a real app, you would decrypt the phone number here.
      // dto.phoneNumber = decrypt(user.phoneNumberHash);
    }
    return dto;
  }

  toSummaryDto(user: User): UserSummaryResponseDto {
    return {
      id: user.id,
      username: user.username,
      fullName: user.fullNameHash, // decrypted name
      profileImageUrl: user.profileImageUrl,
      countryCode: user.countryCode,
      governorate: user.governorate,
      yemeniVerified: user.yemeniVerified,
      reputationScore: user.reputationScore,
      reportsAccepted: user.reportsAccepted,
    };
  }
}
```

### `shared/mappers/report.mapper.ts`

```typescript
import { Injectable } from '@nestjs/common';
import { VulnerabilityReport } from '../../../infrastructure/database/entities/vulnerability-report.entity';
import { VulnerabilityReportResponseDto } from '../../../application/dtos/response/reports/vulnerability-report.response.dto';

@Injectable()
export class ReportMapper {
  toResponseDto(report: VulnerabilityReport): VulnerabilityReportResponseDto {
    const dto: VulnerabilityReportResponseDto = {
      id: report.id,
      reportId: report.reportId,
      reporterId: report.reporterId,
      reporterUsername: report.reporter?.username,
      isAnonymous: report.isAnonymous,
      institutionId: report.institutionId,
      institutionName: report.institution?.name,
      programId: report.programId,
      programName: report.program?.name,
      assetType: report.assetType,
      assetName: report.assetName,
      assetUrl: report.assetUrl,
      assetDomain: report.assetDomain,
      assetTechnology: report.assetTechnology,
      title: report.title,
      vulnerabilityType: report.vulnerabilityType,
      cweId: report.cweId,
      cvssScore: report.cvssScore ? Number(report.cvssScore) : undefined,
      cvssSeverity: report.cvssSeverity,
      customSeverity: report.customSeverity,
      impactDescription: report.impactDescription,
      attackScenario: report.attackScenario,
      stepsToReproduce: report.stepsToReproduce,
      pocDescription: report.pocDescription,
      screenshotUrls: report.screenshotsUrls,
      videoUrl: report.videoUrl,
      suggestedFix: report.suggestedFix,
      references: report.referencesUrl,
      status: report.status,
      triagePriority: report.triagePriority,
      assignedToUserId: report.assignedToUserId,
      assignedToUsername: report.assignedTo?.username,
      createdAt: report.createdAt,
      triagedAt: report.triagedAt,
      resolvedAt: report.resolvedAt,
      closedAt: report.closedAt,
      viewCount: report.viewCount,
      commentCount: report.commentCount,
      attachmentCount: report.attachmentCount,
      disclosureStatus: report.disclosureStatus,
      plannedDisclosureDate: report.plannedDisclosureDate,
      isSensitive: report.isSensitive,
      sensitivityLevel: report.sensitivityLevel,
      containsYemeniData: report.containsYemeniData,
      yemeniDataTypes: report.yemeniDataTypes,
      duplicateOfReportId: report.duplicateOfReportId,
      duplicateCount: report.duplicateCount,
      validationScore: report.validationScore,
      isValidated: report.isValidated,
    };
    return dto;
  }
}
```

### `shared/mappers/index.ts`

```typescript
export * from './user.mapper';
export * from './report.mapper';
```

---

## 4️⃣ Permissions Service and Guards

### `shared/permissions/permission.service.ts`

```typescript
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../infrastructure/database/entities/user.entity';
import { UserRole } from '../../infrastructure/database/entities/user-role.entity';
import { SystemRole } from '../../infrastructure/database/entities/system-role.entity';
import { InstitutionMember } from '../../infrastructure/database/entities/institution-member.entity';
import { ProgramAccess } from '../../infrastructure/database/entities/program-access.entity';
import { VulnerabilityReport } from '../../infrastructure/database/entities/vulnerability-report.entity';
import { BountyProgram } from '../../infrastructure/database/entities/bounty-program.entity';
import { ROLES } from '../constants/roles.const';

@Injectable()
export class PermissionService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
    @InjectRepository(UserRole)
    private userRoleRepo: Repository<UserRole>,
    @InjectRepository(SystemRole)
    private systemRoleRepo: Repository<SystemRole>,
    @InjectRepository(InstitutionMember)
    private memberRepo: Repository<InstitutionMember>,
    @InjectRepository(ProgramAccess)
    private programAccessRepo: Repository<ProgramAccess>,
    @InjectRepository(VulnerabilityReport)
    private reportRepo: Repository<VulnerabilityReport>,
    @InjectRepository(BountyProgram)
    private programRepo: Repository<BountyProgram>,
  ) {}

  /**
   * Check if user has any of the given roles globally.
   */
  private async hasRoles(userId: string, roleCodes: string[]): Promise<boolean> {
    const count = await this.userRoleRepo
      .createQueryBuilder('ur')
      .innerJoin('ur.role', 'role')
      .where('ur.user_id = :userId', { userId })
      .andWhere('ur.isActive = true')
      .andWhere('role.roleCode IN (:...roleCodes)', { roleCodes })
      .getCount();
    return count > 0;
  }

  /**
   * Check if user is platform admin.
   */
  async isAdmin(userId: string): Promise<boolean> {
    return this.hasRoles(userId, [ROLES.PLATFORM_ADMIN]);
  }

  /**
   * Check if user is compliance officer or auditor.
   */
  async isComplianceOfficer(userId: string): Promise<boolean> {
    return this.hasRoles(userId, [
      ROLES.COMPLIANCE_OFFICER,
      ROLES.YEMENI_AUDITOR,
      ROLES.YEMENI_COMPLIANCE_MANAGER,
    ]);
  }

  /**
   * Check if user can manage (update/delete) a bounty program.
   */
  async canManageProgram(userId: string, programId: string): Promise<boolean> {
    if (await this.isAdmin(userId)) return true;

    const program = await this.programRepo.findOne({
      where: { id: programId },
      select: ['institutionId'],
    });
    if (!program) throw new NotFoundException('Program not found');

    const membership = await this.memberRepo.findOne({
      where: {
        userId,
        institutionId: program.institutionId,
        membershipStatus: 'ACTIVE',
      },
    });
    return membership?.canManagePrograms ?? false;
  }

  /**
   * Check if user can view a specific vulnerability report.
   */
  async canViewReport(userId: string, reportId: string): Promise<boolean> {
    if (await this.isAdmin(userId)) return true;

    const report = await this.reportRepo.findOne({
      where: { id: reportId },
      relations: ['reporter', 'institution', 'program'],
    });
    if (!report) throw new NotFoundException('Report not found');

    // Reporter can view
    if (report.reporterId === userId) return true;

    // Assigned user can view
    if (report.assignedToUserId === userId) return true;

    // Institution member with view permission
    const membership = await this.memberRepo.findOne({
      where: {
        userId,
        institutionId: report.institutionId,
        membershipStatus: 'ACTIVE',
      },
    });
    if (membership?.canViewReports) return true;

    // Program access (if private program)
    if (report.programId) {
      const access = await this.programAccessRepo.findOne({
        where: {
          programId: report.programId,
          userId,
          isActive: true,
        },
      });
      if (access) return true;
    }

    return false;
  }

  /**
   * Check if user can triage a report (change status, assign).
   */
  async canTriageReport(userId: string, reportId: string): Promise<boolean> {
    if (await this.isAdmin(userId)) return true;

    const report = await this.reportRepo.findOne({
      where: { id: reportId },
      select: ['institutionId'],
    });
    if (!report) throw new NotFoundException('Report not found');

    const membership = await this.memberRepo.findOne({
      where: {
        userId,
        institutionId: report.institutionId,
        membershipStatus: 'ACTIVE',
      },
    });
    return membership?.canTriageReports ?? false;
  }

  /**
   * Check if user can approve/pay bounties for an institution.
   */
  async canPayBounties(userId: string, institutionId: string): Promise<boolean> {
    if (await this.isAdmin(userId)) return true;

    const membership = await this.memberRepo.findOne({
      where: {
        userId,
        institutionId,
        membershipStatus: 'ACTIVE',
      },
    });
    return membership?.canPayBounties ?? false;
  }

  /**
   * Check if user can manage institution members (add/remove/update roles).
   */
  async canManageMembers(userId: string, institutionId: string): Promise<boolean> {
    if (await this.isAdmin(userId)) return true;

    const membership = await this.memberRepo.findOne({
      where: {
        userId,
        institutionId,
        membershipStatus: 'ACTIVE',
      },
    });
    return membership?.canManageMembers ?? false;
  }

  /**
   * Check if user has a specific permission globally (via roles).
   */
  async hasPermission(userId: string, permissionCode: string): Promise<boolean> {
    const count = await this.userRoleRepo
      .createQueryBuilder('ur')
      .innerJoin('ur.role', 'role')
      .innerJoin('role.rolePermissions', 'rp')
      .innerJoin('rp.permission', 'perm')
      .where('ur.user_id = :userId', { userId })
      .andWhere('ur.isActive = true')
      .andWhere('perm.permissionCode = :permissionCode', { permissionCode })
      .getCount();
    return count > 0;
  }
}
```

### `shared/permissions/guards/view-report.guard.ts`

```typescript
import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { PermissionService } from '../permission.service';

@Injectable()
export class ViewReportGuard implements CanActivate {
  constructor(private permissionService: PermissionService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    if (!user) throw new ForbiddenException('Not authenticated');

    const reportId = request.params.reportId || request.params.id;
    if (!reportId) throw new ForbiddenException('Report ID missing');

    const hasAccess = await this.permissionService.canViewReport(user.id, reportId);
    if (!hasAccess) {
      throw new ForbiddenException('You do not have permission to view this report');
    }
    return true;
  }
}
```

### `shared/permissions/guards/manage-program.guard.ts`

```typescript
import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { PermissionService } from '../permission.service';

@Injectable()
export class ManageProgramGuard implements CanActivate {
  constructor(private permissionService: PermissionService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    if (!user) throw new ForbiddenException('Not authenticated');

    const programId = request.params.programId || request.params.id;
    if (!programId) throw new ForbiddenException('Program ID missing');

    const canManage = await this.permissionService.canManageProgram(user.id, programId);
    if (!canManage) {
      throw new ForbiddenException('You do not have permission to manage this program');
    }
    return true;
  }
}
```

### `shared/permissions/index.ts`

```typescript
export * from './permission.service';
export * from './guards/view-report.guard';
export * from './guards/manage-program.guard';
```

---

## 5️⃣ Custom Decorators

### `shared/decorators/current-user.decorator.ts`

```typescript
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user; // populated by JwtAuthGuard
  },
);
```

### `shared/decorators/require-permission.decorator.ts`

```typescript
import { SetMetadata } from '@nestjs/common';
import { PermissionCode } from '../constants';

export const REQUIRED_PERMISSIONS = 'required_permissions';
export const RequirePermission = (...permissions: PermissionCode[]) =>
  SetMetadata(REQUIRED_PERMISSIONS, permissions);
```

### `shared/decorators/index.ts`

```typescript
export * from './current-user.decorator';
export * from './require-permission.decorator';
```

---

## 6️⃣ Interceptors

### `shared/interceptors/transform.interceptor.ts`

```typescript
import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiResponseDto } from '../../../application/dtos/response/common/api-response.dto';

@Injectable()
export class TransformInterceptor<T>
  implements NestInterceptor<T, ApiResponseDto<T>>
{
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<ApiResponseDto<T>> {
    const ctx = context.switchToHttp();
    const request = ctx.getRequest();
    const path = request.url;

    return next.handle().pipe(
      map((data) => ({
        success: true,
        data,
        timestamp: new Date().toISOString(),
        path,
      })),
    );
  }
}
```

**Note:** You need to create `ApiResponseDto` in `application/dtos/response/common/api-response.dto.ts`:

```typescript
export class ApiResponseDto<T> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: string[];
  timestamp: string;
  path?: string;
}
```

---

## ✅ How to Use

1. **Register the shared module** (or make providers global).  
   Create a `SharedModule` that imports TypeORM features for the entities used in the permission service and provides the mappers, permission service, etc.

   Example `shared.module.ts`:

   ```typescript
   @Module({
     imports: [
       TypeOrmModule.forFeature([
         User,
         UserRole,
         SystemRole,
         InstitutionMember,
         ProgramAccess,
         VulnerabilityReport,
         BountyProgram,
       ]),
     ],
     providers: [
       UserMapper,
       ReportMapper,
       PermissionService,
       // ... other providers
     ],
     exports: [
       UserMapper,
       ReportMapper,
       PermissionService,
       // ... guards are usually not exported as providers
     ],
   })
   export class SharedModule {}
   ```

2. **Use mappers in services** by injecting them.

3. **Use guards in controllers**:

   ```typescript
   @Controller('reports')
   @UseGuards(JwtAuthGuard, ViewReportGuard)
   export class ReportController {
     @Get(':reportId')
     async getReport(@Param('reportId') reportId: string, @CurrentUser() user) {
       // guard already checked permission
       return this.reportService.getReport(reportId);
     }
   }
   ```

4. **Use the transform interceptor globally** in `main.ts`:

   ```typescript
   app.useGlobalInterceptors(new TransformInterceptor());
   ```

5. **Use pure utilities** anywhere by importing from `@shared/utils`.

---

All code is now aligned with your TypeORM entities. You can copy each file into your project and adjust import paths if necessary.