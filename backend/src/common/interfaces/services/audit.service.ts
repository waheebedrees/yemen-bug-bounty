import { Injectable, Logger, ForbiddenException, Controller, Get, Post, Query, Body } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, Between, LessThanOrEqual, MoreThanOrEqual } from 'typeorm';
import { createHash } from 'crypto';
import { Request } from 'express';

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';

@Entity('audit_logs')
@Index(['timestamp'])
@Index(['userId'])
@Index(['entityType', 'entityId'])
@Index(['action'])
export class AuditLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @CreateDateColumn({ type: 'timestamptz' })
  timestamp: Date;

  @Column({ nullable: true })
  userId?: string | null;

  @Column({ nullable: true })
  username?: string  | null;

  @Column()
  action: string;

  @Column()
  entityType: string;

  @Column({ nullable: true })
  entityId?: string | null;

  @Column({ type: 'jsonb', nullable: true })
  oldValues?: any  | null;

  @Column({ type: 'jsonb', nullable: true })
  newValues?: any  | null;

  @Column({ nullable: true })
  ipAddress?: string | null;

  @Column({ nullable: true })
  userAgent?: string | null;

  // Tamper‑proof chain fields
  @Column({ type: 'bigint', unique: true })
  blockNumber: number | null;

  @Column({ length: 64 })
  logHash: string; // SHA‑256 of this entry + previous hash

  @Column({ length: 64, nullable: true })
  previousLogHash?: string  | null; // null for the first entry
}
import {
  ListAuditLogsParams,
  ExportAuditLogsRequest,
  PaginationParams,
} from '../../dto/dto'; // adjust path

import { AuditLogEntry, AuditChainVerificationResult , AuditChainTip, ExportJob} from '../../interfaces/responses';
import { IAuditService } from '../../interfaces/interfaces';

import { ApiResponse } from '../..//interfaces/responses';
import { AuditEntityType, JobType } from '../../enums/enum';
import { JobService } from 'src/modules/job-module/job.service';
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
  private computeHash(
    entry: Omit<AuditLog, 'id' | 'timestamp' | 'logHash' | 'previousLogHash' | 'blockNumber'>,
    previousHash: string = '',
  ): string {
    // Sort keys for consistent JSON stringification
    const sortedOld = entry.oldValues ? this.sortObjectKeys(entry.oldValues) : null;
    const sortedNew = entry.newValues ? this.sortObjectKeys(entry.newValues) : null;

    const dataString = [
      entry.userId || '',
      entry.username || '',
      entry.action,
      entry.entityType,
      entry.entityId || '',
      JSON.stringify(sortedOld),
      JSON.stringify(sortedNew),
      entry.ipAddress || '',
      entry.userAgent || '',
    ].join('|');

    return createHash('sha256').update(dataString + previousHash).digest('hex');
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
  async log(
    entry: Omit<
      AuditLogEntry,
      'id' | 'timestamp' | 'logHash' | 'previousLogHash' | 'blockNumber'
    >,
  ): Promise<void> {
    // Use a transaction to ensure chain integrity
    await this.dataSource.transaction(async (manager) => {
      // Lock the latest row to prevent concurrent inserts breaking the chain
      const latest = await manager
        .createQueryBuilder(AuditLog, 'log')
        .setLock('pessimistic_write')
        .orderBy('log.blockNumber', 'DESC')
        .getOne();

      const blockNumber = latest ? latest.blockNumber|| 0 + 1 : 1;
      const previousHash = latest?.logHash || '';

      // Prepare the entity
      const audit = new AuditLog();
      audit.userId = entry.userId;
      audit.username = entry.username;
      audit.action = entry.action;
      audit.entityType = entry.entityType;
      audit.entityId = entry.entityId;
      audit.oldValues = entry.oldValues;
      audit.newValues = entry.newValues;
      audit.ipAddress = entry.ipAddress;
      audit.userAgent = entry.userAgent;
      audit.blockNumber = blockNumber;
      audit.previousLogHash = previousHash;

      // Compute hash (excludes id, timestamp which are set after insert)
      audit.logHash = this.computeHash(entry, previousHash);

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

    const  logResponse =  logs.map(log=>this.mapToResponse(log))

    return ApiResponse.success({ logs:logResponse, total });
  }


  mapToResponse(logs: AuditLog ): AuditLogEntry{

    return {
      action:logs.action,
      entityId: logs.entityId,
      entityType:logs.entityType,
      id:logs.id,
      timestamp:logs.timestamp.toDateString(),
      ipAddress:logs.ipAddress,
    }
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
  async exportLogs(data: ExportAuditLogsRequest): Promise<ApiResponse<ExportJob>> {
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
    const stats = raw.map((r) => ({ period: r.period, count: parseInt(r.count, 10) }));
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
          username: log.username,
          action: log.action,
          entityType: log.entityType,
          entityId: log.entityId,
          oldValues: log.oldValues,
          newValues: log.newValues,
          ipAddress: log.ipAddress,
          userAgent: log.userAgent,
        },
        previousHash,
      );

      if (log.logHash !== expectedHash || log.previousLogHash !== previousHash) {
        firstInvalidBlock = log.blockNumber || undefined ;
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
      return ApiResponse.success({ blockNumber: 0, hash: '', timestamp: new Date().toISOString() });
    }
    return ApiResponse.success({
      blockNumber: latest.blockNumber ,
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

    const logs = logsData.map(log=> this.mapToResponse(log))
    return ApiResponse.success(logs);
  }

  /**
   * Recompute and re‑index the hash chain (admin only).
   */

  /**
   * Recompute and re‑index the hash chain (admin only).
   * Enqueues a background job and returns immediately.
   */
  async reindexChain(startBlock?: number): Promise<ApiResponse<{ jobId: string }>> {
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
  async reindexChainInternal(startBlock?: number): Promise<{ blocksReindexed: number }> {
    this.logger.log(`Starting audit chain reindex from block ${startBlock ?? 1}`);

    // Use a transaction with pessimistic locking to rebuild the chain
    const result = await this.dataSource.transaction(async (manager) => {
      // Lock the entire table to prevent concurrent modifications
      await manager.query('LOCK TABLE audit_logs IN EXCLUSIVE MODE');

      // Fetch all logs in ascending order
      const query = manager.createQueryBuilder(AuditLog, 'log').orderBy('log.blockNumber', 'ASC');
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
            username: log.username,
            action: log.action,
            entityType: log.entityType,
            entityId: log.entityId,
            oldValues: log.oldValues,
            newValues: log.newValues,
            ipAddress: log.ipAddress,
            userAgent: log.userAgent,
          },
          previousHash,
        );

        if (log.logHash !== expectedHash || log.previousLogHash !== previousHash) {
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




@Controller('audit')
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get()
  // @RequirePermissions('audit:read')
  async listLogs(@Query() params: ListAuditLogsParams) {
    return this.auditService.listLogs(params);
  }

  @Get('chain/verify')
  // @RequirePermissions('audit:verify')
  async verifyChain(@Query('from') from?: number, @Query('to') to?: number) {
    return this.auditService.verifyChain(from, to);
  }

  @Get('chain/latest')
  async getLatestBlock() {
    return this.auditService.getLatestBlock();
  }

  @Post('reindex')
  // @RequirePermissions('audit:reindex')
  async reindexChain(@Body('startBlock') startBlock?: number) {
    return this.auditService.reindexChain(startBlock);
  }
}