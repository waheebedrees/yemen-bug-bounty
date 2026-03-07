import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsUUID,
  IsEnum,
  IsOptional,
  IsBoolean,
  IsInt,
  Min,
  Max,
  IsString,
  IsDateString,
} from 'class-validator';

export class AddMemberDto {
  @ApiProperty({ description: 'User ID to add' })
  @IsUUID()
  userId: string;

  @ApiPropertyOptional({
    description: 'Membership type',
    enum: ['owner', 'admin', 'security_team', 'reviewer', 'member', 'viewer'],
    default: 'member',
  })
  @IsOptional()
  @IsEnum(['owner', 'admin', 'security_team', 'reviewer', 'member', 'viewer'])
  membershipType?: string;

  @ApiPropertyOptional({ description: 'Title / position' })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({ description: 'Department' })
  @IsOptional()
  @IsString()
  department?: string;

  @ApiPropertyOptional({
    description: 'Security clearance level',
    minimum: 1,
    maximum: 5,
    default: 1,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  securityClearanceLevel?: number;

  @ApiPropertyOptional({ description: 'Clearance expiration' })
  @IsOptional()
  @IsDateString()
  clearanceExpiresAt?: Date;

  @ApiPropertyOptional({ description: 'Can manage programs', default: false })
  @IsOptional()
  @IsBoolean()
  canManagePrograms?: boolean;

  @ApiPropertyOptional({ description: 'Can manage members', default: false })
  @IsOptional()
  @IsBoolean()
  canManageMembers?: boolean;

  @ApiPropertyOptional({ description: 'Can view reports', default: true })
  @IsOptional()
  @IsBoolean()
  canViewReports?: boolean;

  @ApiPropertyOptional({ description: 'Can triage reports', default: false })
  @IsOptional()
  @IsBoolean()
  canTriageReports?: boolean;

  @ApiPropertyOptional({ description: 'Can pay bounties', default: false })
  @IsOptional()
  @IsBoolean()
  canPayBounties?: boolean;

  @ApiPropertyOptional({ description: 'Can manage settings', default: false })
  @IsOptional()
  @IsBoolean()
  canManageSettings?: boolean;
}
