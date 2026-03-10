import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';

import { FileScanProcessor } from './file-scan.processor';
import { FileEntity } from 'src/database/entities';
import { JobModule } from 'src/shared/job/job.module';
import { FileController } from './file.controller';
import { FileService } from './file.service';
@Module({
  imports: [
    TypeOrmModule.forFeature([FileEntity]),
    BullModule.registerQueue({
      name: 'background-jobs',
    }),
    forwardRef(() => JobModule), // <-- wrap with forwardRef
  ],
  controllers: [FileController],
  providers: [FileService, FileScanProcessor],
  exports: [FileService],
})
export class FileModule {}
