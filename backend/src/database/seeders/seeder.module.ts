import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import {
  SystemRole,
  RolePermission,
  User,
  Permission,
  YemeniBank,
  YemeniUniversity,
  YemeniHoliday,
} from 'src/database/entities';
import { SeederService } from './seeder.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      SystemRole,
      Permission,
      RolePermission,
      User,
      YemeniUniversity,
      YemeniBank,
      YemeniHoliday,
    ]),
  ],
  providers: [SeederService],
  exports: [SeederService],
})
export class SeederModule {}
