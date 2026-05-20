
// create-group.dto.ts
import {
  IsString,
  IsArray,
  IsOptional,
  IsUUID,
  IsBoolean,
  IsObject,
  MaxLength,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateGroupDto {
  @ApiProperty()
  @IsString()
  @MaxLength(100)
  name: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  @MaxLength(500)
  description?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  avatarUrl?: string;

  @ApiProperty({ type: [String], required: false })
  @IsArray()
  @IsUUID(undefined, { each: true })
  @IsOptional()
  memberIds?: string[];

  @ApiProperty({ required: false })
  @IsObject()
  @IsOptional()
  settings?: {
    allowGuests?: boolean;
    requireApproval?: boolean;
    messageRetentionDays?: number;
    allowAnonymous?: boolean;
    defaultRole?: 'member' | 'admin';
  };

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  encryptedName?: string;
}
