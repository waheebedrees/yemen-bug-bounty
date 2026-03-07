import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsEnum,
  IsOptional,
  IsUrl,
  IsBoolean,
  IsNumber,
  Min,
  Max,
  IsArray,
  ArrayUnique,
  IsEmail,
  ValidateIf,
} from 'class-validator';
import {
  YemenInstitutionType,
  YemenGovernorate,
  YemenClassificationLevel,
  YemenPaymentMethod,
} from 'src/common/enums/enums';

export class CreateInstitutionDto {
  @ApiProperty({
    description: 'Institution name',
    example: 'Ministry of Health',
  })
  @IsString()
  name: string;

  @ApiPropertyOptional({
    description: 'Institution name in Arabic',
    example: 'وزارة الصحة',
  })
  @IsOptional()
  @IsString()
  nameAr?: string;

  @ApiPropertyOptional({
    description: 'Legal name',
    example: 'Ministry of Health and Population',
  })
  @IsOptional()
  @IsString()
  legalName?: string;

  @ApiPropertyOptional({ description: 'Description' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: 'Description in Arabic' })
  @IsOptional()
  @IsString()
  descriptionAr?: string;

  @ApiPropertyOptional({ description: 'Contact email (encrypted)' })
  @IsOptional()
  @IsEmail()
  contactEmail?: string;

  @ApiPropertyOptional({
    description: 'Security email',
    example: 'security@health.gov.ye',
  })
  @IsOptional()
  @IsEmail()
  securityEmail?: string;

  @ApiPropertyOptional({ description: 'Website URL' })
  @IsOptional()
  @IsUrl()
  websiteUrl?: string;

  @ApiProperty({ description: 'Institution type', enum: YemenInstitutionType })
  @IsEnum(YemenInstitutionType)
  institutionType: YemenInstitutionType;

  @ApiProperty({ description: 'Yemen governorate', enum: YemenGovernorate })
  @IsEnum(YemenGovernorate)
  governorate: YemenGovernorate;

  @ApiPropertyOptional({
    description: 'Classification level',
    enum: YemenClassificationLevel,
    default: YemenClassificationLevel.CONFIDENTIAL,
  })
  @IsOptional()
  @IsEnum(YemenClassificationLevel)
  classification?: YemenClassificationLevel;

  @ApiPropertyOptional({ description: 'NCA registered', default: false })
  @IsOptional()
  @IsBoolean()
  ncaRegistered?: boolean;

  @ApiPropertyOptional({ description: 'NCA certificate number' })
  @IsOptional()
  @IsString()
  ncaCertificateNumber?: string;

  @ApiPropertyOptional({ description: 'Central Bank licensed', default: false })
  @IsOptional()
  @IsBoolean()
  cbLicensed?: boolean;

  @ApiPropertyOptional({ description: 'Central Bank license number' })
  @IsOptional()
  @IsString()
  cbLicenseNumber?: string;

  @ApiPropertyOptional({ description: 'Has bounty program', default: false })
  @IsOptional()
  @IsBoolean()
  hasBountyProgram?: boolean;

  @ApiPropertyOptional({
    description: 'Minimum bounty amount',
    minimum: 0,
    default: 50,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  minBountyAmount?: number;

  @ApiPropertyOptional({
    description: 'Maximum bounty amount',
    minimum: 0,
    default: 10000,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  maxBountyAmount?: number;

  @ApiPropertyOptional({
    description: 'Bounty currency',
    default: 'USD',
    example: 'USD',
  })
  @IsOptional()
  @IsString()
  @ValidateIf((o) => o.bountyCurrency)
  bountyCurrency?: string;

  @ApiPropertyOptional({
    description: 'Payment methods',
    enum: YemenPaymentMethod,
    isArray: true,
    default: [YemenPaymentMethod.BANK_TRANSFER_YER],
  })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsEnum(YemenPaymentMethod, { each: true })
  paymentMethods?: YemenPaymentMethod[];

  @ApiPropertyOptional({ description: 'Payment terms' })
  @IsOptional()
  @IsString()
  paymentTerms?: string;

  @ApiPropertyOptional({
    description: 'Average payment days',
    minimum: 1,
    maximum: 365,
    default: 30,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(365)
  averagePaymentDays?: number;

  @ApiPropertyOptional({
    description: 'Security maturity level',
    enum: ['basic', 'intermediate', 'advanced', 'expert'],
    default: 'basic',
  })
  @IsOptional()
  @IsString()
  securityMaturityLevel?: string;
}
