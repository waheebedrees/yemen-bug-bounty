import { Process, Processor } from '@nestjs/bull';
import type { Job } from 'bull';
import { Logger } from '@nestjs/common';
import { JobService } from './job.service';
import { AuditService } from '../audit/audit.service'; // adjust path
import { JobType } from 'src/common/enums';
import { OtpServices } from '../notification/service/otp.service';

@Processor('background-jobs')
export class JobProcessor {
  private readonly logger = new Logger(JobProcessor.name);

  constructor(
    private readonly jobService: JobService,
    private readonly auditService: AuditService, // inject services for specific job types
    private readonly otpService: OtpServices, // <-- inject OTP sender
  ) {}

  @Process(JobType.REINDEX_AUDIT)
  async handleReindexAudit(job: Job) {
    const { jobId, startBlock } = job.data;
    this.logger.log(`Processing reindex-audit job ${jobId}`);

    try {
      await this.jobService.markJobStarted(jobId);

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

  @Process(JobType.SEND_OTP)
  async handleSendOtp(job: Job) {
    const { jobId, contact, code, method } = job.data;
    this.logger.log(
      `Processing send-otp job ${jobId} to ${contact} via ${method}`,
    );

    try {
      await this.jobService.markJobStarted(jobId);
      if (method === 'sms') {
        await this.otpService.sendOtpToMobile(contact, code);
      } else if (method === 'email') {
        await this.otpService.sendOtpToEmail(contact, code);
      } else {
        throw new Error(`Unknown OTP method: ${method}`);
      }

      await this.jobService.markJobCompleted(jobId, { sent: true });
      this.logger.log(`Completed send-otp job ${jobId}`);
    } catch (error) {
      this.logger.error(
        `Failed send-otp job ${jobId}: ${error.message}`,
        error.stack,
      );
      await this.jobService.markJobFailed(jobId, error.message);
    }
  }
}
