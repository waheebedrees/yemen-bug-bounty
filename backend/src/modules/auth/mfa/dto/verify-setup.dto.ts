import { IsString } from 'class-validator';

export class VerifySetupDto {
  @IsString()
  setupId: string;

  @IsString()
  code: string;
}
