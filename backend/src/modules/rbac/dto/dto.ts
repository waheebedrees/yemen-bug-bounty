import {
  IsString,
  IsOptional,
  IsBoolean,
  IsNumber,
  Min,
  Max,
  IsArray,
  ArrayUnique,
  IsEnum,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { PermissionRiskLevel, ScopeType } from 'src/common/enums';
import { PartialType } from '@nestjs/mapped-types';

export class CreateSystemRoleDto {
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  @Matches(/^[A-Za-z0-9_]+$/, {
    message: 'roleCode can only contain letters, numbers, and underscores',
  })
  roleCode: string;

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  roleName: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  roleNameArabic?: string | null;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  description?: string | null;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  descriptionArabic?: string | null;

  @IsBoolean()
  @IsOptional()
  isSystemRole?: boolean;

  @IsBoolean()
  @IsOptional()
  isDefaultRole?: boolean;

  @IsNumber()
  @Min(1)
  @Max(1000)
  @IsOptional()
  precedenceLevel?: number;

  @IsBoolean()
  @IsOptional()
  requiresYemeniVerification?: boolean;

  @IsString()
  @IsOptional()
  @Matches(/^(NONE|BASIC|ADVANCED)$/, {
    message: 'verificationLevelRequired must be NONE, BASIC, or ADVANCED',
  })
  verificationLevelRequired?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsArray()
  @ArrayUnique()
  @IsEnum(ScopeType, { each: true })
  @IsOptional()
  allowedScopeTypes?: ScopeType[];
}

export class UpdateSystemRoleDto extends PartialType(CreateSystemRoleDto) {}

export class CreatePermissionDto {
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  @Matches(/^[A-Za-z0-9_:.-]+$/, {
    message:
      'permissionCode can only contain letters, numbers, underscores, colons, dots, and hyphens',
  })
  permissionCode: string;

  @IsString()
  @MinLength(2)
  @MaxLength(100)
  permissionName: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  permissionNameArabic?: string | null;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  description?: string | null;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  descriptionArabic?: string | null;

  @IsString()
  @MinLength(2)
  @MaxLength(50)
  permissionCategory: string;

  @IsEnum(PermissionRiskLevel)
  riskLevel: PermissionRiskLevel;

  @IsBoolean()
  @IsOptional()
  requiresYemeniApproval?: boolean;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  yemeniRegulationReference?: string | null;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

export class UpdatePermissionDto extends PartialType(CreatePermissionDto) {}

import { IsUUID, IsDate, Validate } from 'class-validator';
import { Type } from 'class-transformer';
import { ScopeIdValidator } from 'src/common/validators/scope-id.validator';

export class GrantRolePermissionDto {
  @IsUUID()
  roleId: string;

  @IsUUID()
  permissionId: string;

  @IsEnum(ScopeType)
  @IsOptional()
  scopeType?: ScopeType;

  @Validate(ScopeIdValidator)
  scopeId?: string;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  expiresAt?: Date | null;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  grantReason?: string | null;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

export class RolePermissionFilterDto {
  @IsUUID()
  @IsOptional()
  roleId?: string;

  @IsUUID()
  @IsOptional()
  permissionId?: string;

  @IsEnum(ScopeType)
  @IsOptional()
  scopeType?: ScopeType;

  @IsUUID()
  @IsOptional()
  scopeId?: string;

  @IsBoolean()
  @IsOptional()
  includeExpired?: boolean;

  @IsBoolean()
  @IsOptional()
  includeInactive?: boolean;

  @IsBoolean()
  @IsOptional()
  includeDeleted?: boolean;
}

export class AssignUserRoleDto {
  @IsUUID()
  userId: string;

  @IsUUID()
  roleId: string;

  @IsEnum(ScopeType)
  @IsOptional()
  scopeType?: ScopeType;

  @Validate(ScopeIdValidator)
  scopeId?: string;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  expiresAt?: Date | null;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  assignmentReason?: string | null;

  @IsBoolean()
  @IsOptional()
  requiresApproval?: boolean;

  @IsBoolean()
  @IsOptional()
  yemeniApprovalRequired?: boolean;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

export class ApproveUserRoleDto {
  @IsUUID()
  approvedByUserId: string;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  approvalNotes?: string | null;
}

export class YemeniApproveUserRoleDto {
  @IsUUID()
  yemeniApprovedByUserId: string;
}

export class UserRoleFilterDto {
  @IsUUID()
  @IsOptional()
  userId?: string;

  @IsUUID()
  @IsOptional()
  roleId?: string;

  @IsEnum(ScopeType)
  @IsOptional()
  scopeType?: ScopeType;

  @IsUUID()
  @IsOptional()
  scopeId?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsBoolean()
  @IsOptional()
  requiresApproval?: boolean;

  @IsUUID()
  @IsOptional()
  approvedByUserId?: string | null;

  @IsBoolean()
  @IsOptional()
  yemeniApprovalRequired?: boolean;

  @IsBoolean()
  @IsOptional()
  includeExpired?: boolean;

  @IsBoolean()
  @IsOptional()
  includeInactive?: boolean;

  @IsBoolean()
  @IsOptional()
  includeDeleted?: boolean;
}

export class GrantUserPermissionDto {
  @IsUUID()
  userId: string;

  @IsUUID()
  permissionId: string;

  @IsEnum(ScopeType)
  @IsOptional()
  scopeType?: ScopeType;

  @Validate(ScopeIdValidator)
  scopeId?: string;

  @IsBoolean()
  @IsOptional()
  isAllow?: boolean;

  @IsNumber()
  @Min(1)
  @Max(1000)
  @IsOptional()
  precedence?: number;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  expiresAt?: Date | null;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  grantReason?: string | null;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

export class UserPermissionFilterDto {
  @IsUUID()
  @IsOptional()
  userId?: string;

  @IsUUID()
  @IsOptional()
  permissionId?: string;

  @IsEnum(ScopeType)
  @IsOptional()
  scopeType?: ScopeType;

  @IsUUID()
  @IsOptional()
  scopeId?: string;

  @IsBoolean()
  @IsOptional()
  isAllow?: boolean;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @IsBoolean()
  @IsOptional()
  includeExpired?: boolean;

  @IsBoolean()
  @IsOptional()
  includeDeleted?: boolean;
}

export class AuthorizationContextDto {
  @IsUUID()
  userId: string;

  @IsEnum(ScopeType)
  scopeType: ScopeType;

  @Validate(ScopeIdValidator)
  scopeId: string;

  @IsDate()
  @Type(() => Date)
  @IsOptional()
  timestamp?: Date;
}
