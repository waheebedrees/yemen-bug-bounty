import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class InstitutionMemberResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  institutionId: string;

  @ApiProperty()
  userId: string;

  @ApiProperty({ description: 'User username' })
  username: string;

  @ApiProperty({ description: 'User email' })
  email: string;

  @ApiProperty()
  membershipType: string;

  @ApiPropertyOptional()
  title?: string;

  @ApiPropertyOptional()
  department?: string;

  @ApiProperty()
  securityClearanceLevel: number;

  @ApiPropertyOptional()
  clearanceExpiresAt?: Date;

  @ApiProperty()
  canManagePrograms: boolean;

  @ApiProperty()
  canManageMembers: boolean;

  @ApiProperty()
  canViewReports: boolean;

  @ApiProperty()
  canTriageReports: boolean;

  @ApiProperty()
  canPayBounties: boolean;

  @ApiProperty()
  canManageSettings: boolean;

  @ApiProperty()
  membershipStatus: string;

  @ApiPropertyOptional()
  invitationSentAt?: Date;

  @ApiPropertyOptional()
  invitationAcceptedAt?: Date;

  @ApiProperty()
  joinedAt: Date;

  @ApiPropertyOptional()
  removedAt?: Date;
}
