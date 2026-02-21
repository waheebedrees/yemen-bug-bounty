import {
  IsString,
  IsEnum,
  IsOptional,
  IsNotEmpty,
  Length,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

export class EnableMfaDto {
  @ApiProperty({
    enum: ['totp', 'sms', 'email', 'webauthn'],
    description: 'MFA type',
    default: 'totp',
  })
  @IsEnum(['totp', 'sms', 'email', 'webauthn'], {
    message: 'MFA type must be one of: totp, sms, email, webauthn',
  })
  @IsNotEmpty({ message: 'MFA type is required' })
  type: string;

  @ApiProperty({
    example: '966501234567',
    description: 'Phone number (required for SMS MFA)',
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'Phone number must be a string' })
  @Transform(({ value }) => value?.trim())
  phoneNumber?: string;

  @ApiProperty({
    example: '123456',
    description: 'MFA verification code',
  })
  @IsString({ message: 'Code must be a string' })
  @IsNotEmpty({ message: 'Code is required' })
  @Length(6, 6, { message: 'Code must be 6 digits' })
  @Transform(({ value }) => value?.trim())
  code: string;
}

export class VerifyMfaDto {
  @ApiProperty({
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    description: 'Temporary token from login',
  })
  @IsString({ message: 'Token must be a string' })
  @IsNotEmpty({ message: 'Token is required' })
  tempToken: string;

  @ApiProperty({
    example: '123456',
    description: 'MFA verification code',
  })
  @IsString({ message: 'Code must be a string' })
  @IsNotEmpty({ message: 'Code is required' })
  @Length(6, 6, { message: 'Code must be 6 digits' })
  @Transform(({ value }) => value?.trim())
  code: string;
}

export class DisableMfaDto {
  @ApiProperty({
    example: 'CurrentPassword123!',
    description: 'Current password for verification',
  })
  @IsString({ message: 'Password must be a string' })
  @IsNotEmpty({ message: 'Password is required' })
  password: string;
}
