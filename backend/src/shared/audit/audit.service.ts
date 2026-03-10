import { Injectable, Logger } from '@nestjs/common';
import { JobService } from '../job/job.service';
import { Between, DataSource, Repository } from 'typeorm';
import { IAuditService } from 'src/common/interfaces/interfaces';
import { AuditLog } from 'src/database/entities';
import { InjectRepository } from '@nestjs/typeorm';
import { createHash } from 'crypto';
import {
  ExportAuditLogsRequest,
  ListAuditLogsParams,
  PaginationParams,
} from 'src/common/dto/dto';
import {
  ApiResponse,
  AuditChainTip,
  AuditChainVerificationResult,
  AuditHashData,
  AuditLogEntry,
  CreateAuditLogDto,
  ExportJob,
} from 'src/common/interfaces/responses';
import { AuditEntityType, JobType } from 'src/common/enums';

@Injectable()
export class AuditService implements IAuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(
    @InjectRepository(AuditLog)
    private readonly auditRepository: Repository<AuditLog>,
    private readonly dataSource: DataSource,
    private readonly jobService: JobService,
  ) {}

  /**
   * Internal method to compute the hash of an audit entry.
   */
  private computeHash(data: AuditHashData, previousHash: string = ''): string {
    const sortedOld = data.oldValues
      ? this.sortObjectKeys(data.oldValues)
      : null;
    const sortedNew = data.newValues
      ? this.sortObjectKeys(data.newValues)
      : null;

    const dataString = [
      data.userId || '',
      data.action,
      data.entityType,
      data.entityId,
      JSON.stringify(sortedOld),
      JSON.stringify(sortedNew),
      data.userAgent || '',
    ].join('|');

    return createHash('sha256')
      .update(dataString + previousHash)
      .digest('hex');
  }
  private sortObjectKeys(obj: any): any {
    if (obj === null || typeof obj !== 'object') return obj;
    if (Array.isArray(obj)) return obj.map(this.sortObjectKeys);
    return Object.keys(obj)
      .sort()
      .reduce((acc, key) => {
        acc[key] = this.sortObjectKeys(obj[key]);
        return acc;
      }, {} as any);
  }

  /**
   * Log an audit event. This method is for internal use only.
   */

  async log(dto: CreateAuditLogDto): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      const latest = await manager
        .createQueryBuilder(AuditLog, 'log')
        .setLock('pessimistic_write')
        .orderBy('log.blockNumber', 'DESC')
        .getOne();

      const blockNumber = (latest?.blockNumber || 0) + 1;
      const previousHash = latest?.logHash || '';

      const audit = new AuditLog();
      audit.userId = dto.userId || null;
      audit.action = dto.action;
      audit.actionType = dto.action; // or a separate field if provided
      audit.entityType = dto.entityType;
      audit.entityId = dto.entityId;
      audit.oldValues = dto.oldValues || null;
      audit.newValues = dto.newValues || null;
      audit.userIp = dto.ipAddress || null;
      audit.userAgent = dto.userAgent || null;
      audit.blockNumber = blockNumber;
      audit.previousLogHash = previousHash;

      // Set optional fields to null if not provided
      audit.sessionId = null;
      audit.resourcePath = null;
      audit.httpMethod = null;
      audit.requestId = null;
      audit.responseStatus = null;
      audit.responseTimeMs = null;
      audit.securityLevel = 'LOW';
      audit.requiresYemeniAudit = false;
      audit.yemeniAuditReference = null;
      audit.createdAtNanos = 0; // or use high‑res time
      audit.logDate = new Date();

      // Compute hash (ensure computeHash uses only the fields you include)
      audit.logHash = this.computeHash(
        {
          userId: audit.userId,
          action: audit.action,
          entityType: audit.entityType,
          entityId: audit.entityId,
          oldValues: audit.oldValues,
          newValues: audit.newValues,
          userAgent: audit.userAgent,
        },
        previousHash,
      );

      await manager.save(audit);
    });
  }
  /**
   * List audit logs with filters.
   */
  async listLogs(
    params: ListAuditLogsParams,
  ): Promise<ApiResponse<{ logs: AuditLogEntry[]; total: number }>> {
    const {
      page = 1,
      limit = 20,
      sortBy = 'timestamp',
      sortOrder = 'desc',
      userId,
      actions,
      entityTypes,
      entityId,
      fromDate,
      toDate,
      search,
    } = params;

    const query = this.auditRepository.createQueryBuilder('log');

    if (userId) {
      query.andWhere('log.userId = :userId', { userId });
    }
    if (actions?.length) {
      query.andWhere('log.action IN (:...actions)', { actions });
    }
    if (entityTypes?.length) {
      query.andWhere('log.entityType IN (:...entityTypes)', { entityTypes });
    }
    if (entityId) {
      query.andWhere('log.entityId = :entityId', { entityId });
    }
    if (fromDate) {
      query.andWhere('log.timestamp >= :fromDate', { fromDate });
    }
    if (toDate) {
      query.andWhere('log.timestamp <= :toDate', { toDate });
    }
    if (search) {
      // Search in oldValues/newValues as JSON? Simpler: search in username, action, etc.
      query.andWhere(
        '(log.username ILIKE :search OR log.action ILIKE :search OR log.entityType ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    const [logs, total] = await query
      .orderBy(`log.${sortBy}`, sortOrder.toUpperCase() as any)
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    const logResponse = logs.map((log) => this.mapToResponse(log));

    return ApiResponse.success({ logs: logResponse, total });
  }

  mapToResponse(logs: AuditLog): AuditLogEntry {
    return {
      action: logs.action,
      entityId: logs.entityId,
      entityType: logs.entityType,
      id: logs.id,
      timestamp: logs.timestamp.toDateString(),
      ipAddress: logs.userIp,
    };
  }
  /**
   * Get a specific audit log entry by its ID.
   */
  async getLog(id: string): Promise<ApiResponse<AuditLogEntry>> {
    const log = await this.auditRepository.findOne({ where: { id } });
    if (!log) {
      return ApiResponse.error('NOT_FOUND', 'Audit log not found');
    }

    return ApiResponse.success(this.mapToResponse(log));
  }

  /**
   * Export audit logs to a file (returns an export job – implementation depends on your export service).
   */
  async exportLogs(
    data: ExportAuditLogsRequest,
  ): Promise<ApiResponse<ExportJob>> {
    // This would typically create a background job and return job info.
    // For brevity, we assume an ExportService is injected and used.
    // Example:
    // const job = await this.exportService.createJob('audit', data);
    // return ApiResponse.success(job);
    throw new Error('Method not implemented.');
  }

  /**
   * Get audit statistics (activity summary).
   */
  async getStats(params?: {
    fromDate?: string;
    toDate?: string;
    interval?: 'hour' | 'day' | 'week' | 'month';
  }): Promise<ApiResponse<any>> {
    const { fromDate, toDate, interval = 'day' } = params || {};

    const query = this.auditRepository
      .createQueryBuilder('log')
      .select(`DATE_TRUNC(:interval, log.timestamp)`, 'period')
      .addSelect('COUNT(*)', 'count')
      .groupBy('period')
      .orderBy('period', 'ASC');

    if (fromDate) {
      query.andWhere('log.timestamp >= :fromDate', { fromDate });
    }
    if (toDate) {
      query.andWhere('log.timestamp <= :toDate', { toDate });
    }

    const raw = await query.setParameter('interval', interval).getRawMany();
    const stats = raw.map((r) => ({
      period: r.period,
      count: parseInt(r.count, 10),
    }));
    return ApiResponse.success(stats);
  }

  /**
   * Get audit history for a specific entity.
   */
  async getEntityHistory(
    entityType: AuditEntityType,
    entityId: string,
    params: PaginationParams,
  ): Promise<ApiResponse<{ logs: AuditLogEntry[]; total: number }>> {
    return this.listLogs({
      ...params,
      entityTypes: [entityType],
      entityId,
    });
  }

  /**
   * Verify the integrity of the audit log hash chain over a range of blocks.
   */
  async verifyChain(
    fromBlock?: number,
    toBlock?: number,
  ): Promise<ApiResponse<AuditChainVerificationResult>> {
    const query = this.auditRepository
      .createQueryBuilder('log')
      .orderBy('log.blockNumber', 'ASC');

    if (fromBlock) {
      query.andWhere('log.blockNumber >= :fromBlock', { fromBlock });
    }
    if (toBlock) {
      query.andWhere('log.blockNumber <= :toBlock', { toBlock });
    }

    const logs = await query.getMany();
    if (logs.length === 0) {
      return ApiResponse.success({ valid: true, blocksChecked: 0 });
    }

    let previousHash = '';
    let firstInvalidBlock: number | undefined;

    for (let i = 0; i < logs.length; i++) {
      const log = logs[i];
      const expectedHash = this.computeHash(
        {
          userId: log.userId,
          action: log.action,
          entityType: log.entityType,
          entityId: log.entityId,
          oldValues: log.oldValues,
          newValues: log.newValues,

          userAgent: log.userAgent,
        },
        previousHash,
      );

      if (
        log.logHash !== expectedHash ||
        log.previousLogHash !== previousHash
      ) {
        firstInvalidBlock = log.blockNumber || undefined;
        break;
      }
      previousHash = log.logHash;
    }

    const valid = firstInvalidBlock === undefined;
    return ApiResponse.success({
      valid,
      firstInvalidBlock,
      blocksChecked: logs.length,
    });
  }

  /**
   * Get the latest block (tip) of the audit log chain.
   */
  async getLatestBlock(): Promise<ApiResponse<AuditChainTip>> {
    const latest = await this.auditRepository.findOne({
      order: { blockNumber: 'DESC' },
    });
    if (!latest) {
      return ApiResponse.success({
        blockNumber: 0,
        hash: '',
        timestamp: new Date().toISOString(),
      });
    }
    return ApiResponse.success({
      blockNumber: latest.blockNumber,
      hash: latest.logHash,
      timestamp: latest.timestamp.toISOString(),
    });
  }

  /**
   * Retrieve a contiguous segment of the audit log chain.
   */
  async getChainSegment(
    fromBlock: number,
    toBlock: number,
  ): Promise<ApiResponse<AuditLogEntry[]>> {
    const logsData = await this.auditRepository.find({
      where: {
        blockNumber: Between(fromBlock, toBlock),
      },
      order: { blockNumber: 'ASC' },
    });

    const logs = logsData.map((log) => this.mapToResponse(log));
    return ApiResponse.success(logs);
  }

  /**
   * Recompute and re‑index the hash chain (admin only).
   */

  /**
   * Recompute and re‑index the hash chain (admin only).
   * Enqueues a background job and returns immediately.
   */
  async reindexChain(
    startBlock?: number,
  ): Promise<ApiResponse<{ jobId: string }>> {
    const job = await this.jobService.enqueueJob({
      jobType: JobType.REINDEX_AUDIT,
      payload: { startBlock },
      createdBy: 'system', // or current user ID
      maxRetries: 1, // reindex is dangerous; only try once
    });

    if (!job.success) {
      return ApiResponse.error('JOB_FAILED', 'Failed to enqueue reindex job');
    }
    if (!job.data) {
      return ApiResponse.error('JOB_FAILED', 'Failed to enqueue reindex job');
    }

    return ApiResponse.success({ jobId: job.data.id });
  }

  /**
   * Internal method that performs the actual reindexing.
   * This should be called only by the job processor.
   */
  async reindexChainInternal(
    startBlock?: number,
  ): Promise<{ blocksReindexed: number }> {
    this.logger.log(
      `Starting audit chain reindex from block ${startBlock ?? 1}`,
    );

    // Use a transaction with pessimistic locking to rebuild the chain
    const result = await this.dataSource.transaction(async (manager) => {
      // Lock the entire table to prevent concurrent modifications
      await manager.query('LOCK TABLE audit_logs IN EXCLUSIVE MODE');

      // Fetch all logs in ascending order
      const query = manager
        .createQueryBuilder(AuditLog, 'log')
        .orderBy('log.blockNumber', 'ASC');
      if (startBlock) {
        query.andWhere('log.blockNumber >= :startBlock', { startBlock });
      }
      const logs = await query.getMany();

      if (logs.length === 0) {
        return { blocksReindexed: 0 };
      }

      // Determine the previous hash from the block before startBlock (if any)
      let previousHash = '';
      if (startBlock && startBlock > 1) {
        const prevLog = await manager
          .createQueryBuilder(AuditLog, 'log')
          .where('log.blockNumber = :block', { block: startBlock - 1 })
          .getOne();
        if (prevLog) {
          previousHash = prevLog.logHash;
        }
      }

      // Recompute hashes for each log
      for (const log of logs) {
        const expectedHash = this.computeHash(
          {
            userId: log.userId,
            action: log.action,
            entityType: log.entityType,
            entityId: log.entityId,
            oldValues: log.oldValues,
            newValues: log.newValues,
            // ipAddress: log.,
            userAgent: log.userAgent,
          },
          previousHash,
        );

        if (
          log.logHash !== expectedHash ||
          log.previousLogHash !== previousHash
        ) {
          log.logHash = expectedHash;
          log.previousLogHash = previousHash;
          await manager.save(log);
        }

        previousHash = log.logHash;
      }

      return { blocksReindexed: logs.length };
    });

    this.logger.log(`Reindexed ${result.blocksReindexed} blocks`);
    return result;
  }
}
