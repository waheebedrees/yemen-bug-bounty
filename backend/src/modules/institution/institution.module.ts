import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Institution, InstitutionMemberEntity } from 'src/database/entities';
import { UserModule } from '../user/user.module';
import { FileModule } from 'src/shared/file/file.module';
import { AuditModule } from 'src/shared/audit/audit.module';
import { NotificationModule } from 'src/shared/notification/notification.module';
import { RbacModule } from '../rbac/rbac.module';
import { InstitutionService } from './institution.service';
import { InstitutionController } from './institution.controller';
import { CryptoModule } from 'src/security/crypto/crypto.module';
import { SessionModule } from '../session/session.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Institution, InstitutionMemberEntity]),
    UserModule,
    FileModule,
    AuditModule,
    NotificationModule,
    RbacModule,
    CryptoModule,
    SessionModule,
    // YemeniComplianceModule,
  ],
  providers: [InstitutionService],
  controllers: [InstitutionController],
  exports: [InstitutionService],
})
export class InstitutionModule {}
