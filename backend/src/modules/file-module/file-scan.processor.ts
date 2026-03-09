import { Process, Processor } from '@nestjs/bull';
import type { Job } from 'bull';
import { Logger } from '@nestjs/common';
import { FileUploadService } from './file-upload.service';

@Processor('background-jobs')
export class FileScanProcessor {
  private readonly logger = new Logger(FileScanProcessor.name);

  constructor(private readonly fileService: FileUploadService) {}

  @Process('SCAN_FILE')
  async handleFileScan(job: Job) {
    const { fileId } = job.data;
    this.logger.log(`Scanning file ${fileId}`);

    try {
      const result = await this.fileService.scanFile(fileId);
      this.logger.log(`Scan completed for file ${fileId}: ${result.data?.scanStatus|| null}`);
    } catch (error) {
      this.logger.error(`Scan failed for file ${fileId}: ${error.message}`);
      throw error; // Bull will retry
    }
  }
}

