import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  YemenInstitutionType,
  YemenGovernorate,
  YemenClassificationLevel,
  YemenPaymentMethod,
  InstitutionStatus,
} from 'src/common/enums/enums';
import { InstitutionMemberResponseDto } from '../../institution-membe/dto/institution-member-response.dto';

export class InstitutionResponseDto {
  @ApiProperty({ description: 'Institution ID' })
  id: string;

  @ApiProperty({ description: 'Institution name' })
  name: string;

  @ApiPropertyOptional({ description: 'Institution name in Arabic' })
  nameAr?: string;

  @ApiPropertyOptional({ description: 'Legal name' })
  legalName?: string;

  @ApiPropertyOptional({ description: 'Description' })
  description?: string;

  @ApiPropertyOptional({ description: 'Description in Arabic' })
  descriptionAr?: string;

  @ApiPropertyOptional({
    description: 'Contact email (decrypted for authorized users)',
  })
  contactEmail?: string;

  @ApiPropertyOptional({ description: 'Security email' })
  securityEmail?: string;

  @ApiPropertyOptional({ description: 'Website URL' })
  websiteUrl?: string;

  @ApiProperty({ enum: YemenInstitutionType })
  institutionType: YemenInstitutionType;

  @ApiProperty({ enum: YemenGovernorate })
  governorate: YemenGovernorate;

  @ApiProperty({ enum: YemenClassificationLevel })
  classification: YemenClassificationLevel;

  @ApiProperty()
  ncaRegistered: boolean;

  @ApiPropertyOptional()
  ncaCertificateNumber?: string;

  @ApiProperty()
  cbLicensed: boolean;

  @ApiPropertyOptional()
  cbLicenseNumber?: string;

  @ApiProperty()
  hasBountyProgram: boolean;

  @ApiProperty()
  minBountyAmount: number;

  @ApiProperty()
  maxBountyAmount: number;

  @ApiProperty()
  bountyCurrency: string;

  @ApiProperty({ enum: YemenPaymentMethod, isArray: true })
  paymentMethods: YemenPaymentMethod[];

  @ApiPropertyOptional()
  paymentTerms?: string;

  @ApiProperty()
  averagePaymentDays: number;

  @ApiProperty()
  securityMaturityLevel: string;

  @ApiProperty({ enum: InstitutionStatus })
  status: InstitutionStatus;

  @ApiPropertyOptional()
  verifiedBy?: string;

  @ApiPropertyOptional()
  verifiedAt?: Date;

  @ApiPropertyOptional()
  createdBy?: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  // @ApiPropertyOptional({ type: [InstitutionMemberResponseDto], description: 'Institution members (if requested)' })
  // members?: InstitutionMemberResponseDto[];
}
