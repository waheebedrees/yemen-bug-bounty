// src/security/audit.service.ts
import { createWriteStream, promises as fs } from 'fs';
import { join } from 'path';

export interface AuditEvent {
  timestamp: number;
  level: 'INFO' | 'WARN' | 'ERROR' | 'SECURITY';
  userId?: string;
  ipAddress: string;
  userAgent: string;
  action: string;
  resource?: string;
  details: Record<string, any>;
}

export class AuditService {
  private logStream: NodeJS.WritableStream;
  private logPath: string;
  private maxLogSize = 10 * 1024 * 1024; // 10MB per file
  private maxLogFiles = 10;

  constructor(logDirectory: string = 'logs') {
    this.logPath = join(logDirectory, 'security.log');
    this.ensureLogDirectory(logDirectory);
    this.logStream = createWriteStream(this.logPath, { flags: 'a' });
    this.rotateLogs();
  }

  private async ensureLogDirectory(dir: string) {
    try {
      await fs.access(dir);
    } catch {
      await fs.mkdir(dir, { recursive: true });
    }
  }

  private async rotateLogs() {
    try {
      const stats = await fs.stat(this.logPath);
      if (stats.size > this.maxLogSize) {
        this.logStream.end();

        // Rotate existing logs
        for (let i = this.maxLogFiles - 1; i > 0; i--) {
          const oldFile = `${this.logPath}.${i}`;
          const newFile = `${this.logPath}.${i + 1}`;

          try {
            await fs.rename(oldFile, newFile);
          } catch {
            // File doesn't exist, continue
          }
        }

        // Move current log
        await fs.rename(this.logPath, `${this.logPath}.1`);

        // Create new log stream
        this.logStream = createWriteStream(this.logPath, { flags: 'a' });
      }
    } catch (error) {
      // Log file doesn't exist yet
    }
  }

  log(event: AuditEvent): void {
    const logEntry = JSON.stringify({
      ...event,
      timestamp: new Date(event.timestamp).toISOString(),
    });

    this.logStream.write(logEntry + '\n');

    // Also log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.log(`[${event.level}] ${event.action}:`, event.details);
    }

    // Trigger log rotation check every 100 entries
    if (Math.random() < 0.01) {
      this.rotateLogs();
    }
  }

  // Common security events
  logAuthentication(
    userId: string,
    ip: string,
    userAgent: string,
    success: boolean,
  ) {
    this.log({
      timestamp: Date.now(),
      level: success ? 'INFO' : 'WARN',
      userId,
      ipAddress: ip,
      userAgent,
      action: 'AUTHENTICATION',
      details: { success },
    });
  }

  logAuthorization(
    userId: string,
    action: string,
    resource: string,
    allowed: boolean,
  ) {
    this.log({
      timestamp: Date.now(),
      level: allowed ? 'INFO' : 'WARN',
      userId,
      ipAddress: 'system',
      userAgent: 'system',
      action: 'AUTHORIZATION',
      resource,
      details: { action, allowed },
    });
  }

  logSecurityEvent(
    level: 'WARN' | 'ERROR' | 'SECURITY',
    action: string,
    details: Record<string, any>,
  ) {
    this.log({
      timestamp: Date.now(),
      level,
      ipAddress: details.ip || 'unknown',
      userAgent: details.userAgent || 'unknown',
      action,
      details,
    });
  }

  async queryLogs(
    startTime?: number,
    endTime?: number,
    level?: string,
    userId?: string,
  ): Promise<AuditEvent[]> {
    const logs: AuditEvent[] = [];

    try {
      const logContent = await fs.readFile(this.logPath, 'utf-8');
      const lines = logContent.split('\n').filter((line) => line.trim());

      for (const line of lines) {
        try {
          const event = JSON.parse(line) as AuditEvent;

          // Apply filters
          if (startTime && event.timestamp < startTime) continue;
          if (endTime && event.timestamp > endTime) continue;
          if (level && event.level !== level) continue;
          if (userId && event.userId !== userId) continue;

          logs.push(event);
        } catch {
          // Skip invalid JSON lines
        }
      }
    } catch {
      // Log file doesn't exist
    }

    return logs;
  }
}
