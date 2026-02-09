import {
  IsString,
  IsEnum,
  IsUrl,
  Length,
  IsEmail,
  IsArray,
  IsObject,
  IsOptional,
  IsBoolean,
  ValidateNested,
  IsIP,
  MinLength,
  MaxLength,
  ArrayMinSize,
  ArrayMaxSize,
  Matches,
  ValidateIf,
  IsNotEmpty,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @IsEmail({}, { message: 'please proivde valid emial' })
  email: string;

  @IsString()
  @MaxLength(100)
  @MinLength(4)
  password: string;

  @ApiProperty({ required: false, default: false })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  rememberMe?: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  csrfToken?: string;
}

export class RegisterDto {
  @ApiProperty({
    example: 'user@example.com',
    description: 'User email address',
  })
  @IsEmail({}, { message: 'Please provide a valid email address' })
  @Transform(({ value }) => value.toLowerCase().trim())
  email: string;

  @ApiProperty({
    example: 'john_doe',
    description: 'Username (optional)',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MinLength(3, { message: 'Username must be at least 3 characters long' })
  @MaxLength(50, { message: 'Username cannot exceed 50 characters' })
  @Matches(/^[a-zA-Z0-9_.-]+$/, {
    message:
      'Username can only contain letters, numbers, dots, dashes, and underscores',
  })
  @Transform(({ value }) => value?.toLowerCase().trim())
  username?: string;

  @ApiProperty({
    example: 'SecurePassword123!',
    description: 'User password',
  })
  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters long' })
  @MaxLength(100, { message: 'Password cannot exceed 100 characters' })
  @Matches(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
    {
      message:
        'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character',
    },
  )
  password: string;
  @ApiProperty({ required: false, default: false })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value === 'true' || value === true)
  rememberMe?: boolean;
  // @ApiProperty({
  //   example: 'SecurePassword123!',
  //   description: 'Password confirmation',
  // })
  // @IsString()
  // @ValidateIf((o) => o.password)
  // @IsNotEmpty({ message: 'Please confirm your password' })
  // confirmPassword: string;

  @ApiProperty({
    example: 'John',
    description: 'First name (optional)',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(50, { message: 'First name cannot exceed 50 characters' })
  firstName?: string;

  @ApiProperty({
    example: 'Doe',
    description: 'Last name (optional)',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(50, { message: 'Last name cannot exceed 50 characters' })
  lastName?: string;
}

export class RefreshTokenDto {
  @ApiProperty({
    required: false,
    description: 'Refresh token (if not using cookies)',
  })
  @IsOptional()
  @IsString()
  refreshToken?: string;
}
