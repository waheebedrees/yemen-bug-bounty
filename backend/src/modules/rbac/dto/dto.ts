import {
  IsString,
  IsBoolean,
  IsOptional,
  IsNumber,
  Min,
  Max,
  IsArray,
  IsUUID,
  IsDateString,
} from 'class-validator';
import { PermissionRiskLevel, ScopeType } from 'src/database/entities';

// src/modules/rbac/dto/assign-user-permission.dto.ts

export class AssignUserPermissionDto {
  @IsUUID()
  userId: string;

  @IsUUID()
  permissionId: string;

  @IsOptional()
  @IsUUID()
  grantedByUserId?: string;

  @IsOptional()
  @IsString()
  grantReason?: string;

  @IsOptional()
  scopeType?:ScopeType 

  @IsOptional()
  @IsUUID()
  scopeId?: string;

  @IsBoolean()
  @IsOptional()
  isAllow?: boolean; // default true

  @IsBoolean()
  @IsOptional()
  isDeny?: boolean; // default false, mutually exclusive with isAllow

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(1000)
  precedenceLevel?: number;

  @IsOptional()
  @IsDateString()
  expiresAt?: Date;

  @IsOptional()
  @IsBoolean()
  requiresApproval?: boolean;

  @IsOptional()
  @IsBoolean()
  yemeniApprovalRequired?: boolean;
}

export class AssignPermissionsToRoleDto {
  @IsArray()
  @IsUUID('4', { each: true })
  permissionIds: string[];

  @IsOptional()
  @IsString()
  scopeType?: 'GLOBAL' | 'INSTITUTION' | 'PROGRAM';

  @IsOptional()
  @IsUUID()
  scopeId?: string;

  @IsOptional()
  @IsUUID()
  grantedByUserId?: string;

  @IsOptional()
  @IsString()
  grantReason?: string;

  @IsOptional()
  @IsDateString()
  expiresAt?: Date;
}
export class AssignRoleDto {
  @IsUUID()
  userId: string;

  @IsUUID()
  roleId: string;

  @IsOptional()
  @IsUUID()
  assignedByUserId?: string | null;

  @IsOptional()
  @IsString()
  assignmentReason?: string;

  @IsOptional()
  // @IsString()
  scopeType?: ScopeType;

  @IsOptional()
  @IsUUID()
  scopeId?: string| null;

  @IsOptional()
  @IsDateString()
  expiresAt?: Date;

  @IsOptional()
  @IsBoolean()
  requiresApproval?: boolean;

  @IsOptional()
  @IsBoolean()
  yemeniApprovalRequired?: boolean;
}
export class CreatePermissionDto {
  @IsString()
  permissionCode: string;

  @IsString()
  permissionName: string;

  @IsOptional()
  @IsString()
  permissionNameArabic?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  descriptionArabic?: string;

  @IsString()
  permissionCategory: string;

  @IsOptional()
  @IsString()
  riskLevel?: PermissionRiskLevel;

  @IsOptional()
  @IsBoolean()
  requiresYemeniApproval?: boolean;

  @IsOptional()
  @IsString()
  yemeniRegulationReference?: string;
}

export class UpdatePermissionDto extends CreatePermissionDto {
  @IsOptional()
  isActive?: boolean;
}
export class CreateRoleDto {
  @IsString()
  roleCode: string;

  @IsString()
  roleName: string;

  @IsOptional()
  @IsString()
  roleNameArabic?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  descriptionArabic?: string;

  @IsOptional()
  @IsBoolean()
  isSystemRole?: boolean;

  @IsOptional()
  @IsBoolean()
  isDefaultRole?: boolean;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1000)
  precedenceLevel?: number;

  @IsOptional()
  @IsBoolean()
  requiresYemeniVerification?: boolean;

  @IsOptional()
  @IsString()
  verificationLevelRequired?: string;
}

export class UpdateRoleDto extends CreateRoleDto {
  @IsOptional()
  isActive?: boolean;
}
