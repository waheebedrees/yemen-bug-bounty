import { IsEnum, IsOptional, IsString } from 'class-validator';
import { MfaType } from 'src/common/enums';

export class StartSetupDto {
  @IsEnum(MfaType)
  type: MfaType;

  @IsOptional()
  @IsString()
  contact?: string;
}
