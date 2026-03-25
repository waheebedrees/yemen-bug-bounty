// src/auth/dto/user.response.dto.ts
import { Exclude, Expose, Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class UserResponseDto {
  @ApiProperty({ description: 'User ID' })
  @Expose()
  id: string;

  @ApiProperty({ description: 'User email' })
  @Expose()
  email: string;

  @ApiProperty({ description: 'First name', nullable: true })
  @Expose()
  firstName: string | null;

  @ApiProperty({ description: 'Last name', nullable: true })
  @Expose()
  lastName: string | null;

  @ApiProperty({ description: 'Is user active?' })
  @Expose()
  isActive: boolean;

  @ApiProperty({ description: 'Is email verified?' })
  @Expose()
  isEmailVerified: boolean;

  @ApiProperty({ description: 'Last login timestamp', nullable: true })
  @Expose()
  lastLoginAt: Date | null;

  @ApiProperty({ description: 'Account created timestamp' })
  @Expose()
  createdAt: Date;

  @ApiProperty({ description: 'Account updated timestamp' })
  @Expose()
  updatedAt: Date;

  @ApiProperty({ description: 'Full name' })
  @Transform(({ obj }) => `${obj.firstName || ''} ${obj.lastName || ''}`.trim())
  @Expose()
  fullName: string;
  @Exclude()
  passwordHash: string;

  @Exclude()
  failedLoginAttempts: number;

  @Exclude()
  lockedUntil: Date | null;

  @Exclude()
  lastPasswordChangeAt: Date | null;

  @Exclude()
  sessions: any[];

  constructor(partial: Partial<UserResponseDto>) {
    Object.assign(this, partial);
  }
}
