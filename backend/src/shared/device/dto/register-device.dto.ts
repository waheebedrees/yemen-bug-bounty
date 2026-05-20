// register-device.dto.ts
import {
  IsString,
  IsUUID,
  IsEnum,
  IsInt,
  IsArray,
  ValidateNested,
  IsObject,
  IsOptional,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { DeviceStatus, DeviceType } from 'src/common/enums';

class SignedPreKeyDto {
  @ApiProperty()
  @IsInt()
  @Min(1)
  @Max(65535)
  id: number;

  @ApiProperty()
  @IsString()
  publicKey: string;

  @ApiProperty()
  @IsString()
  signature: string;
}

class OneTimePreKeyDto {
  @ApiProperty()
  @IsInt()
  @Min(1)
  @Max(16777215)
  id: number;

  @ApiProperty()
  @IsString()
  publicKey: string;
}

export class RegisterDeviceDto {
  @ApiProperty({ description: 'Unique device identifier (fingerprint)' })
  @IsString()
  deviceId: string;

  @ApiProperty()
  @IsString()
  deviceName: string;

  @ApiProperty({ enum: DeviceType })
  @IsEnum(DeviceType)
  deviceType: DeviceType;

  @ApiProperty({ description: 'Signal Protocol registration ID' })
  @IsInt()
  @Min(1)
  @Max(65535)
  registrationId: number;

  @ApiProperty({ description: 'Identity public key (base64)' })
  @IsString()
  identityPublicKey: string;

  @ApiProperty()
  @ValidateNested()
  @Type(() => SignedPreKeyDto)
  signedPreKey: SignedPreKeyDto;

  @ApiProperty({ type: [OneTimePreKeyDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OneTimePreKeyDto)
  oneTimePreKeys: OneTimePreKeyDto[];

  @ApiProperty({ required: false })
  @IsObject()
  @IsOptional()
  metadata?: Record<string, any>;
}

// // send-message.dto.ts
// import {
//   IsString,
//   IsUUID,
//   IsOptional,
//   IsObject,
//   IsEnum,
//   IsBoolean,
//   ValidateNested,
// } from 'class-validator';
// import { Type } from 'class-transformer';
// import { ApiProperty } from '@nestjs/swagger';

// class EncryptedPayloadDto {
//   @ApiProperty({ enum: ['prekey', 'message', 'senderkey'] })
//   @IsEnum(['prekey', 'message', 'senderkey'])
//   type: 'prekey' | 'message' | 'senderkey';

//   @ApiProperty()
//   @IsString()
//   body: string;

//   @ApiProperty({ required: false })
//   @IsString()
//   @IsOptional()
//   iv?: string;

//   @ApiProperty({ required: false })
//   @IsString()
//   @IsOptional()
//   ephemeralKey?: string;
// }

// export class SendMessageDto {
//   @ApiProperty({ description: 'Sender device ID' })
//   @IsUUID()
//   senderDeviceId: string;

//   @ApiProperty({ required: false })
//   @IsUUID()
//   @IsOptional()
//   conversationId?: string;

//   @ApiProperty({ required: false })
//   @IsUUID()
//   @IsOptional()
//   groupId?: string;

//   @ApiProperty({ required: false })
//   @IsUUID()
//   @IsOptional()
//   recipientId?: string;

//   @ApiProperty({ required: false })
//   @IsUUID()
//   @IsOptional()
//   recipientDeviceId?: string;

//   @ApiProperty()
//   @ValidateNested()
//   @Type(() => EncryptedPayloadDto)
//   encryptedPayload: EncryptedPayloadDto;

//   @ApiProperty({ required: false })
//   @IsUUID()
//   @IsOptional()
//   clientMessageId?: string;

//   @ApiProperty({ required: false })
//   @IsObject()
//   @IsOptional()
//   metadata?: Record<string, any>;
// }

// // create-group.dto.ts
// import {
//   IsString,
//   IsArray,
//   IsOptional,
//   IsUUID,
//   IsBoolean,
//   IsObject,
//   MaxLength,
// } from 'class-validator';
// import { ApiProperty } from '@nestjs/swagger';

// export class CreateGroupDto {
//   @ApiProperty()
//   @IsString()
//   @MaxLength(100)
//   name: string;

//   @ApiProperty({ required: false })
//   @IsString()
//   @IsOptional()
//   @MaxLength(500)
//   description?: string;

//   @ApiProperty({ required: false })
//   @IsString()
//   @IsOptional()
//   avatarUrl?: string;

//   @ApiProperty({ type: [String], required: false })
//   @IsArray()
//   @IsUUID(undefined, { each: true })
//   @IsOptional()
//   memberIds?: string[];

//   @ApiProperty({ required: false })
//   @IsObject()
//   @IsOptional()
//   settings?: {
//     allowGuests?: boolean;
//     requireApproval?: boolean;
//     messageRetentionDays?: number;
//     allowAnonymous?: boolean;
//     defaultRole?: 'member' | 'admin';
//   };

//   @ApiProperty({ required: false })
//   @IsString()
//   @IsOptional()
//   encryptedName?: string;
// }

// // message-query.dto.ts
// import { IsUUID, IsOptional, IsInt, Min, Max, IsDateString } from 'class-validator';
// import { Type } from 'class-transformer';
// import { ApiProperty } from '@nestjs/swagger';

// export class MessageQueryDto {
//   @ApiProperty({ required: false })
//   @IsUUID()
//   @IsOptional()
//   conversationId?: string;

//   @ApiProperty({ required: false })
//   @IsUUID()
//   @IsOptional()
//   groupId?: string;

//   @ApiProperty({ required: false, default: 50 })
//   @IsInt()
//   @Min(1)
//   @Max(200)
//   @Type(() => Number)
//   @IsOptional()
//   limit?: number = 50;

//   @ApiProperty({ required: false, default: 0 })
//   @IsInt()
//   @Min(0)
//   @Type(() => Number)
//   @IsOptional()
//   offset?: number = 0;

//   @ApiProperty({ required: false })
//   @IsDateString()
//   @IsOptional()
//   since?: string;

//   @ApiProperty({ required: false })
//   @IsUUID()
//   @IsOptional()
//   before?: string;
// }
