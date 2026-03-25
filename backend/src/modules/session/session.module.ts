import { SessionService } from './session.service';

import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CryptoModule } from 'src/security/crypto/crypto.module';
import { SessionActivity, User, UserSession } from 'src/database/entities';

@Module({
  imports: [
    CryptoModule,
    ConfigModule,
    TypeOrmModule.forFeature([User, UserSession, SessionActivity, UserSession]),
  ],
  controllers: [],
  providers: [SessionService],
  exports: [SessionService, TypeOrmModule],
})
export class SessionModule {}
