import { Module, Global } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { CryptoService } from './crypto.service';
import { EncryptionService } from './encryption.service';
import { HashingService } from './hashing.service';
import { EncodingService } from './encoding.service';
import { KeyManagementService } from './key-management.service';

// Configuration
import cryptoConfig from './crypto.config';
import { CryptoController } from './crypto.controller';

@Global()
@Module({
  imports: [ConfigModule.forFeature(cryptoConfig)],
  providers: [
    CryptoService,
    EncryptionService,
    HashingService,
    EncodingService,
    KeyManagementService,
  ],
  controllers: [CryptoController],
  exports: [
    CryptoService,
    EncryptionService,
    HashingService,
    EncodingService,
    KeyManagementService,
  ],
})
export class CryptoModule {}
