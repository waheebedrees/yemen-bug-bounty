import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan, MoreThan, Between, In } from 'typeorm';
import { InjectQueue } from '@nestjs/bull';
import type { Queue } from 'bull';
import { Job as BullJob } from 'bull';
import { v4 as uuidv4 } from 'uuid';

// import {
//   IBackgroundJobService,
//   EnqueueJobRequest,
//   ListJobsParams,
//   CancelJobRequest,
//   ,
// } from './interfaces'; // adjust path
// import { ApiResponse } from './dto';
import { Job } from 'src/database/entities';
import { IBackgroundJobService } from 'src/common/interfaces/interfaces';
import { ApiResponse, JobInfo } from 'src/common/interfaces/responses';
import {
  EnqueueJobRequest,
  CancelJobRequest,
  ListJobsParams,
} from 'src/common/dto/dto';
import { JobStatus } from 'src/common/enums';

@Injectable()
export class JobService implements IBackgroundJobService {
  private readonly logger = new Logger(JobService.name);

  constructor(
    @InjectRepository(Job)
    private readonly jobRepository: Repository<Job>,
    @InjectQueue('background-jobs')
    private readonly jobQueue: Queue,
  ) {}

  /**
   * Enqueue a new background job.
   */
  async enqueueJob(data: EnqueueJobRequest): Promise<ApiResponse<JobInfo>> {
    const jobId = uuidv4();

    // Create job record in database
    const jobRecord = this.jobRepository.create({
      id: jobId,
      jobType: data.jobType,
      payload: data.payload,
      priority: data.priority ?? 0,
      scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : null, // use null if not provided
      maxRetries: data.maxRetries ?? 3,
      createdByUserId: data.createdBy,
      status: JobStatus.PENDING,
    });
    await this.jobRepository.save(jobRecord);

    // Add to Bull queue
    const bullJob = await this.jobQueue.add(
      data.jobType,
      {
        jobId,
        ...data.payload,
      },
      {
        jobId,
        priority: data.priority,
        delay: data.scheduledAt
          ? new Date(data.scheduledAt).getTime() - Date.now()
          : 0,
        attempts: data.maxRetries ?? 3,
      },
    );

    this.logger.log(`Enqueued job ${jobId} of type ${data.jobType}`);
    return ApiResponse.success(this.mapToJobInfo(jobRecord));
  }

  /**
   * Get job details and status.
   */
  async getJob(jobId: string): Promise<ApiResponse<JobInfo>> {
    const job = await this.jobRepository.findOne({ where: { id: jobId } });
    if (!job) {
      return ApiResponse.error('NOT_FOUND', 'Job not found');
    }
    return ApiResponse.success(this.mapToJobInfo(job));
  }

  /**
   * List jobs with filters.
   */
  async listJobs(
    params: ListJobsParams,
  ): Promise<ApiResponse<{ jobs: JobInfo[]; total: number }>> {
    const {
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      jobTypes,
      status,
      createdBy,
      fromDate,
      toDate,
    } = params;

    const query = this.jobRepository.createQueryBuilder('job');

    if (jobTypes?.length) {
      query.andWhere('job.jobType IN (:...jobTypes)', { jobTypes });
    }
    if (status?.length) {
      query.andWhere('job.status IN (:...status)', { status });
    }
    if (createdBy) {
      query.andWhere('job.createdBy = :createdBy', { createdBy });
    }
    if (fromDate) {
      query.andWhere('job.createdAt >= :fromDate', { fromDate });
    }
    if (toDate) {
      query.andWhere('job.createdAt <= :toDate', { toDate });
    }

    const [jobs, total] = await query
      .orderBy(`job.${sortBy}`, sortOrder.toUpperCase() as any)
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return ApiResponse.success({
      jobs: jobs.map((j) => this.mapToJobInfo(j)),
      total,
    });
  }

  /**
   * Cancel a pending or running job.
   */
  async cancelJob(
    jobId: string,
    data: CancelJobRequest,
  ): Promise<ApiResponse<JobInfo>> {
    const job = await this.jobRepository.findOne({ where: { id: jobId } });
    if (!job) {
      return ApiResponse.error('NOT_FOUND', 'Job not found');
    }

    if (
      ![JobStatus.PENDING, JobStatus.QUEUED, JobStatus.RUNNING].includes(
        job.status,
      )
    ) {
      return ApiResponse.error(
        'INVALID_STATE',
        'Job cannot be cancelled in its current state',
      );
    }

    // Remove from Bull queue if pending
    const bullJob = await this.jobQueue.getJob(jobId);
    if (bullJob) {
      await bullJob.remove();
    }

    // Update database
    job.status = JobStatus.CANCELLED;
    job.cancelledAt = new Date();
    job.error = data.reason ?? null;
    await this.jobRepository.save(job);

    this.logger.log(`Cancelled job ${jobId}: ${data.reason}`);
    return ApiResponse.success(this.mapToJobInfo(job));
  }

  /**
   * Retry a failed job.
   */
  async retryJob(jobId: string): Promise<ApiResponse<JobInfo>> {
    const job = await this.jobRepository.findOne({ where: { id: jobId } });
    if (!job) {
      return ApiResponse.error('NOT_FOUND', 'Job not found');
    }

    if (job.status !== JobStatus.FAILED) {
      return ApiResponse.error(
        'INVALID_STATE',
        'Only failed jobs can be retried',
      );
    }

    // Reset status
    job.status = JobStatus.PENDING;
    job.error = null;
    job.failedAt = null;
    job.retryCount = 0;
    await this.jobRepository.save(job);

    // Re-add to queue
    await this.jobQueue.add(
      job.jobType,
      {
        jobId,
        ...job.payload,
      },
      {
        jobId,
        priority: job.priority,
        attempts: job.maxRetries,
      },
    );

    this.logger.log(`Retrying job ${jobId}`);
    return ApiResponse.success(this.mapToJobInfo(job));
  }

  /**
   * Delete a job (only if completed/failed/cancelled).
   */
  async deleteJob(jobId: string): Promise<ApiResponse<void>> {
    const job = await this.jobRepository.findOne({ where: { id: jobId } });
    if (!job) {
      return ApiResponse.error('NOT_FOUND', 'Job not found');
    }

    if (
      ![JobStatus.COMPLETED, JobStatus.FAILED, JobStatus.CANCELLED].includes(
        job.status,
      )
    ) {
      return ApiResponse.error(
        'INVALID_STATE',
        'Only completed, failed, or cancelled jobs can be deleted',
      );
    }

    // Remove from Bull (optional)
    const bullJob = await this.jobQueue.getJob(jobId);
    if (bullJob) {
      await bullJob.remove();
    }

    await this.jobRepository.remove(job);
    this.logger.log(`Deleted job ${jobId}`);
    return ApiResponse.success(undefined);
  }

  /**
   * Get job statistics.
   */
  async getJobStats(params?: {
    fromDate?: string;
    toDate?: string;
  }): Promise<ApiResponse<Record<string, any>>> {
    const { fromDate, toDate } = params || {};
    const query = this.jobRepository.createQueryBuilder('job');

    if (fromDate) {
      query.andWhere('job.createdAt >= :fromDate', { fromDate });
    }
    if (toDate) {
      query.andWhere('job.createdAt <= :toDate', { toDate });
    }

    const total = await query.getCount();
    const byStatus = await query
      .clone()
      .select('job.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('job.status')
      .getRawMany();

    const byType = await query
      .clone()
      .select('job.jobType', 'type')
      .addSelect('COUNT(*)', 'count')
      .groupBy('job.jobType')
      .getRawMany();

    // Average duration for completed jobs
    const avgDuration = await query
      .clone()
      .where('job.status = :status', { status: JobStatus.COMPLETED })
      .select(
        'AVG(EXTRACT(EPOCH FROM (job.completedAt - job.startedAt)))',
        'avg',
      )
      .getRawOne();

    return ApiResponse.success({
      total,
      byStatus: byStatus.reduce(
        (acc, cur) => ({ ...acc, [cur.status]: parseInt(cur.count, 10) }),
        {},
      ),
      byType: byType.reduce(
        (acc, cur) => ({ ...acc, [cur.type]: parseInt(cur.count, 10) }),
        {},
      ),
      averageDurationSeconds: avgDuration?.avg
        ? parseFloat(avgDuration.avg)
        : null,
    });
  }

  // Internal method called by processor to update job status
  async markJobStarted(jobId: string): Promise<void> {
    await this.jobRepository.update(jobId, {
      status: JobStatus.RUNNING,
      startedAt: new Date(),
    });
  }

  async markJobCompleted(jobId: string, result: any): Promise<void> {
    await this.jobRepository.update(jobId, {
      status: JobStatus.COMPLETED,
      completedAt: new Date(),
      result,
    });
  }

  async markJobFailed(jobId: string, error: string): Promise<void> {
    await this.jobRepository.update(jobId, {
      status: JobStatus.FAILED,
      failedAt: new Date(),
      error,
    });
  }

  async incrementRetry(jobId: string): Promise<void> {
    await this.jobRepository.increment({ id: jobId }, 'retryCount', 1);
  }

  private mapToJobInfo(job: Job): JobInfo {
    return {
      id: job.id,
      jobType: job.jobType,
      status: job.status,
      payload: job.payload,
      priority: job.priority,
      scheduledAt: job.scheduledAt?.toISOString(),
      startedAt: job.startedAt?.toISOString(),
      completedAt: job.completedAt?.toISOString(),
      failedAt: job.failedAt?.toISOString(),
      cancelledAt: job.cancelledAt?.toISOString(),
      retryCount: job.retryCount,
      maxRetries: job.maxRetries,
      error: job.error ?? undefined, // convert null to undefined
      result: job.result,
      createdBy: job.createdByUserId ?? undefined, // use the foreign key, not the relation
      createdAt: job.createdAt.toISOString(),
      updatedAt: job.updatedAt.toISOString(),
    };
  }
}
