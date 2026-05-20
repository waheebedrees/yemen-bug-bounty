
// message-query.dto.ts
import { IsUUID, IsOptional, IsInt, Min, Max, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class MessageQueryDto {
  @ApiProperty({ required: false })
  @IsUUID()
  @IsOptional()
  conversationId?: string;

  @ApiProperty({ required: false })
  @IsUUID()
  @IsOptional()
  groupId?: string;

  @ApiProperty({ required: false, default: 50 })
  @IsInt()
  @Min(1)
  @Max(200)
  @Type(() => Number)
  @IsOptional()
  limit?: number = 50;

  @ApiProperty({ required: false, default: 0 })
  @IsInt()
  @Min(0)
  @Type(() => Number)
  @IsOptional()
  offset?: number = 0;

  @ApiProperty({ required: false })
  @IsDateString()
  @IsOptional()
  since?: string;

  @ApiProperty({ required: false })
  @IsUUID()
  @IsOptional()
  before?: string;
}
