import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InstitutionMemberEntity, RolePermission, SystemRole, User, UserRole } from 'src/database/entities';
import { UserService } from './user.service';
import { RBACService } from './rbac.service';
import { CacheModule } from '@nestjs/cache-manager';

@Module({
  imports: [
    CacheModule.register({
      ttl: 300, // seconds
      max: 100, // maximum number of items in cache
    }),
    TypeOrmModule.forFeature([User, UserRole, RolePermission, SystemRole, InstitutionMemberEntity]),
  ],

  providers: [RBACService, UserService, CacheModule],
  exports: [TypeOrmModule, UserService, RBACService, CacheModule],
})
export class UserModule {}
