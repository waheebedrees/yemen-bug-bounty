import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { JobModule } from '../job-module/job.module';
import { FileScanProcessor } from './file-scan.processor';
import { FileUploadController } from './file-upload.controller';
import { FileUploadService } from './file-upload.service';
import { FileEntity } from 'src/database/entities';
@Module({
  imports: [
    TypeOrmModule.forFeature([FileEntity]),
    BullModule.registerQueue({
      name: 'background-jobs',
    }),
    JobModule, // if needed for enqueueJob
  ],
  controllers: [FileUploadController],
  providers: [FileUploadService, FileScanProcessor],
  exports: [FileUploadService],
})
export class FileModule {}