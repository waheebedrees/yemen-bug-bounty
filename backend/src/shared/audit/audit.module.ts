import { Module, forwardRef } from '@nestjs/common';
import { AuditService } from './audit.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditLog } from 'src/database/entities';
import { JobModule } from '../job/job.module';
import { BullModule } from '@nestjs/bull';

@Module({
  imports: [
    TypeOrmModule.forFeature([AuditLog]),
    BullModule.registerQueue({ name: 'background-jobs' }),
    forwardRef(() => JobModule),
  ],
  providers: [AuditService],
  exports: [AuditService],
})
export class AuditModule {}
