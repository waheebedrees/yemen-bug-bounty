import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  InstitutionMemberEntity,
  PaymentMethod,
  PhoneVerification,
  RolePermission,
  SystemRole,
  User,
  UserNotificationSettings,
  UserRole,
} from 'src/database/entities';
import { UserService } from './user.service';
import { RbacModule } from '../rbac';
import { FileModule } from 'src/shared/file/file.module';
import { AuditModule } from 'src/shared/audit/audit.module';
import { NotificationModule } from 'src/shared/notification/notification.module';
import { JobModule } from 'src/shared/job/job.module';
@Module({
  imports: [
    RbacModule,
    FileModule,
    AuditModule,
    JobModule,
    TypeOrmModule.forFeature([
      User,
      UserRole,
      PhoneVerification,
      UserNotificationSettings,
      PaymentMethod,
      RolePermission,
      SystemRole,
      InstitutionMemberEntity,
    ]),
  ],

  providers: [UserService],
  exports: [TypeOrmModule, UserService],
})
export class UserModule {}
