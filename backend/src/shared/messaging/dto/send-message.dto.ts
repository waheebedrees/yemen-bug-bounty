

// send-message.dto.ts
import {
  IsString,
  IsUUID,
  IsOptional,
  IsObject,
  IsEnum,
  IsBoolean,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

class EncryptedPayloadDto {
  @ApiProperty({ enum: ['prekey', 'message', 'senderkey'] })
  @IsEnum(['prekey', 'message', 'senderkey'])
  type: 'prekey' | 'message' | 'senderkey';

  @ApiProperty()
  @IsString()
  body: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  iv?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  ephemeralKey?: string;
}


export class SendMessageDto {
  @ApiProperty({ description: 'Sender device ID' })
  @IsUUID()
  senderDeviceId: string;

  @ApiProperty({ required: false })
  @IsUUID()
  @IsOptional()
  conversationId?: string;

  @ApiProperty({ required: false })
  @IsUUID()
  @IsOptional()
  groupId: string;

  @ApiProperty({ required: false })
  @IsUUID()
  @IsOptional()
  recipientId: string;

  @ApiProperty({ required: false })
  @IsUUID()
  @IsOptional()
  recipientDeviceId?: string;

  @ApiProperty()
  @ValidateNested()
  @Type(() => EncryptedPayloadDto)
  encryptedPayload: EncryptedPayloadDto;

  @ApiProperty({ required: false })
  @IsUUID()
  @IsOptional()
  clientMessageId?: string;

  @ApiProperty({ required: false })
  @IsObject()
  @IsOptional()
  metadata?: Record<string, any>;
}
