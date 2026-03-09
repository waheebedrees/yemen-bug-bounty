import { Module, Global } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JobService } from './job.service';
import { Job } from 'src/database/entities';
import { JobProcessor } from './job.processor';

@Global() // makes JobService available everywhere
@Module({
  imports: [
    TypeOrmModule.forFeature([Job]),
    BullModule.registerQueue({
      name: 'background-jobs',
      redis: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379'),
        password: process.env.REDIS_PASSWORD,
      },
      defaultJobOptions: {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 1000,
        },
        removeOnComplete: false, // keep for history
        removeOnFail: false,
      },
    }),
  ],
  providers: [JobService, JobProcessor],
  exports: [JobService],
})
export class JobModule {}