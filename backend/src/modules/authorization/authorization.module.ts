import { Module, Global } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthorizationService } from './authorization.service';
import { UserModule } from '../user/user.module';
import {
  RolePermission,
  Permission,
  SystemRole,
  UserPermission,
  UserRole,
  User,
  VulnerabilityReport,
  BountyProgram,
  ProgramAccess,
  InstitutionMemberEntity,
} from 'src/database/entities';
import { AuditModule } from 'src/shared/audit/audit.module';

@Global()
@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      SystemRole,
      Permission,
      RolePermission,
      UserRole,
      UserPermission,
      InstitutionMemberEntity,
      ProgramAccess,
      VulnerabilityReport,
      BountyProgram,
    ]),
    AuditModule,
    UserModule,
  ],
  providers: [AuthorizationService],
  exports: [AuthorizationService],
})
export class AuthorizationModule {}
