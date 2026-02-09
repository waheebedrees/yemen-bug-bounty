interface RateLimitRecord {
  count: number;
  firstRequest: number;
  lastRequest: number;
}
export class RateLimiterService {
  private limits = new Map<string, RateLimitRecord>();
  private cleanupInterval: NodeJS.Timeout;

  constructor(
    private readonly windowMs: number = 15 * 60 * 1000, // 15 minutes
    private readonly maxRequests: number = 100,
    private readonly cleanupFrequency: number = 60 * 1000, // Cleanup every minute
  ) {
    this.startCleanup();
  }

  private startCleanup() {
    this.cleanupInterval = setInterval(() => {
      const now = Date.now();
      for (const [key, record] of this.limits.entries()) {
        if (now - record.lastRequest > this.windowMs) {
          this.limits.delete(key);
        }
      }
    }, this.cleanupFrequency);
  }

  destroy() {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }
  }
}
