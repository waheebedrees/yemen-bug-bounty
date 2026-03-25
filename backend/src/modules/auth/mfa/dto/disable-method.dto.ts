import { IsString } from 'class-validator';

export class DisableMethodDto {
  @IsString()
  password: string;
}
