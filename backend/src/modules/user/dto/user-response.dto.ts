// src/modules/user/dto/user-response.dto.ts
import { Exclude, Expose } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { AccountStatus, SecurityLevel } from '../../../common/enums/enums';

@Exclude()
export class UserResponseDto {
  @Expose()
  @ApiProperty()
  id: string;

  @Expose()
  @ApiProperty()
  email: string;

  @Expose()
  @ApiProperty()
  username: string;

  @Expose()
  @ApiProperty()
  isActive: boolean;

  @Expose()
  @ApiProperty()
  emailVerified: boolean;

  @Expose()
  @ApiProperty({ enum: AccountStatus })
  accountStatus: AccountStatus;

  @Expose()
  @ApiProperty({ enum: SecurityLevel })
  securityLevel: SecurityLevel;

  @Expose()
  @ApiProperty()
  lastLoginAt: Date;

  @Expose()
  @ApiProperty()
  createdAt: Date;

  @Expose()
  @ApiProperty()
  updatedAt: Date;

  @Expose()
  @ApiProperty()
  mfaEnabled: boolean;

  @Expose()
  @ApiProperty()
  mfaType?: string;

  @Expose()
  @ApiProperty()
  reputationScore: number;

  @Expose()
  @ApiProperty()
  totalBountyEarned: number;

  @Expose()
  @ApiProperty()
  reportsSubmitted: number;

  @Expose()
  @ApiProperty()
  reportsAccepted: number;
}
