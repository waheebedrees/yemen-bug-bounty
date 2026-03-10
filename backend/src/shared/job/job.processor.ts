import { Process, Processor } from '@nestjs/bull';
import type { Job } from 'bull';
import { Logger } from '@nestjs/common';
import { JobService } from './job.service';
import { AuditService } from '../audit/audit.service'; // adjust path
import { JobType } from 'src/common/enums';

@Processor('background-jobs')
export class JobProcessor {
  private readonly logger = new Logger(JobProcessor.name);

  constructor(
    private readonly jobService: JobService,
    private readonly auditService: AuditService, // inject services for specific job types
  ) {}

  @Process(JobType.REINDEX_AUDIT)
  async handleReindexAudit(job: Job) {
    const { jobId, startBlock } = job.data;
    this.logger.log(`Processing reindex-audit job ${jobId}`);

    try {
      await this.jobService.markJobStarted(jobId);

      // Call the actual reindex method (which should be implemented in AuditService)
      const result = await this.auditService.reindexChainInternal(startBlock);

      await this.jobService.markJobCompleted(jobId, result);
      this.logger.log(`Completed reindex-audit job ${jobId}`);
    } catch (error) {
      this.logger.error(
        `Failed reindex-audit job ${jobId}: ${error.message}`,
        error.stack,
      );
      await this.jobService.markJobFailed(jobId, error.message);
      throw error; // Bull will handle retries based on attempts
    }
  }

  // Add other job type processors here (e.g., EXPORT_REPORTS, BULK_UPDATE)
}
