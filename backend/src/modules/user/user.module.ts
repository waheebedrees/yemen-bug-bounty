// user.module.ts
import { forwardRef, Module } from '@nestjs/common';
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
import { FileModule } from 'src/shared/file/file.module';
import { AuditModule } from 'src/shared/audit/audit.module';
import { JobModule } from 'src/shared/job/job.module';
import { RbacModule } from '../rbac/rbac.module';
import { UserMapper } from './mappers/user.mapper';
import { UserController } from './user.controller';
import { SessionModule } from '../session/session.module';
import { NotificationModule } from 'src/shared/notification/notification.module';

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
    SessionModule,
    NotificationModule,
  ],
  providers: [UserService, UserMapper],
  controllers: [UserController],
  exports: [TypeOrmModule, UserService, UserMapper],
})
export class UserModule {}
