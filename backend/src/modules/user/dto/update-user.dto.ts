import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsBoolean } from 'class-validator';
import { CreateUserDto } from './create-user.dto';
import { AccountStatus, SecurityLevel } from '../../../common/enums/enums';

export class UpdateUserDto extends PartialType(CreateUserDto) {
  @ApiPropertyOptional({ enum: AccountStatus })
  @IsEnum(AccountStatus)
  @IsOptional()
  accountStatus?: AccountStatus;

  @ApiPropertyOptional({ enum: SecurityLevel })
  @IsEnum(SecurityLevel)
  @IsOptional()
  securityLevel?: SecurityLevel;

  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  emailVerified?: boolean;

  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  phoneVerified?: boolean;
}
