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
import { ScopeType } from 'src/common/enums';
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
