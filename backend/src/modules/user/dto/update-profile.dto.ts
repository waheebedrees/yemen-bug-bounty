// src/modules/user/dto/update-profile.dto.ts
import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  MinLength,
  IsPhoneNumber,
} from 'class-validator';

export class UpdateProfileDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  username?: string;

  @ApiPropertyOptional()
  @IsPhoneNumber()
  @IsOptional()
  phoneNumber?: string;

  // Optionally allow password change with current password verification
  @ApiPropertyOptional()
  @IsString()
  @MinLength(8)
  @IsOptional()
  newPassword?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  currentPassword?: string; // required if newPassword is provided
}
