import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class EncodingService {
  private readonly logger = new Logger(EncodingService.name);
  private readonly metrics = {
    encodeCount: 0,
    decodeCount: 0,
    errors: 0,
    lastError: null as Error | null,
  };

  /**
   * Encode buffer to string
   */
  encode(
    buffer: Buffer,
    encoding: 'hex' | 'base64' | 'base64url' | 'utf8' = 'hex',
  ): string {
    try {
      this.metrics.encodeCount++;

      switch (encoding) {
        case 'hex':
          return buffer.toString('hex');
        case 'base64':
          return buffer.toString('base64');
        case 'base64url':
          return buffer
            .toString('base64')
            .replace(/\+/g, '-')
            .replace(/\//g, '_')
            .replace(/=/g, '');
        case 'utf8':
          return buffer.toString('utf8');
        default:
          throw new Error(`Unsupported encoding: ${encoding}`);
      }
    } catch (error) {
      this.metrics.errors++;
      this.metrics.lastError = error as Error;
      this.logger.error('Encoding failed', error);
      throw error;
    }
  }

  /**
   * Decode string to buffer
   */
  decode(
    data: string,
    encoding: 'hex' | 'base64' | 'base64url' | 'utf8' = 'hex',
  ): Buffer {
    try {
      this.metrics.decodeCount++;

      switch (encoding) {
        case 'hex':
          return Buffer.from(data, 'hex');
        case 'base64':
          return Buffer.from(data, 'base64');
        case 'base64url':
          // Add padding if needed
          let base64 = data.replace(/-/g, '+').replace(/_/g, '/');
          while (base64.length % 4) {
            base64 += '=';
          }
          return Buffer.from(base64, 'base64');
        case 'utf8':
          return Buffer.from(data, 'utf8');
        default:
          throw new Error(`Unsupported encoding: ${encoding}`);
      }
    } catch (error) {
      this.metrics.errors++;
      this.metrics.lastError = error as Error;
      this.logger.error('Decoding failed', error);
      throw error;
    }
  }

  /**
   * Convert between encodings
   */
  convert(
    data: string,
    from: 'hex' | 'base64' | 'base64url' | 'utf8',
    to: 'hex' | 'base64' | 'base64url' | 'utf8',
  ): string {
    const buffer = this.decode(data, from);
    return this.encode(buffer, to);
  }

  /**
   * URL-safe base64 encode
   */
  base64UrlEncode(data: string | Buffer): string {
    const buffer = typeof data === 'string' ? Buffer.from(data, 'utf8') : data;
    return this.encode(buffer, 'base64url');
  }

  /**
   * URL-safe base64 decode
   */
  base64UrlDecode(data: string): string {
    const buffer = this.decode(data, 'base64url');
    return buffer.toString('utf8');
  }

  /**
   * Hex encode
   */
  hexEncode(data: string | Buffer): string {
    const buffer = typeof data === 'string' ? Buffer.from(data, 'utf8') : data;
    return this.encode(buffer, 'hex');
  }

  /**
   * Hex decode
   */
  hexDecode(data: string): string {
    const buffer = this.decode(data, 'hex');
    return buffer.toString('utf8');
  }

  /**
   * Base64 encode
   */
  base64Encode(data: string | Buffer): string {
    const buffer = typeof data === 'string' ? Buffer.from(data, 'utf8') : data;
    return this.encode(buffer, 'base64');
  }

  /**
   * Base64 decode
   */
  base64Decode(data: string): string {
    const buffer = this.decode(data, 'base64');
    return buffer.toString('utf8');
  }

  /**
   * Check if string is valid encoding
   */
  isValidEncoding(
    data: string,
    encoding: 'hex' | 'base64' | 'base64url',
  ): boolean {
    try {
      this.decode(data, encoding);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get string length in bytes
   */
  getByteLength(data: string, encoding: 'utf8' | 'ascii' = 'utf8'): number {
    return Buffer.byteLength(data, encoding);
  }

  /**
   * Create buffer from string with specified encoding
   */
  createBuffer(data: string, encoding: BufferEncoding = 'utf8'): Buffer {
    return Buffer.from(data, encoding);
  }

  /**
   * Generate random string with specified encoding
   */
  generateRandom(
    length: number,
    encoding: 'hex' | 'base64' | 'base64url' = 'hex',
  ): string {
    const crypto = require('crypto');
    const buffer = crypto.randomBytes(length);
    return this.encode(buffer, encoding);
  }

  /**
   * Get metrics
   */
  getMetrics(): any {
    return {
      ...this.metrics,
      supportedEncodings: ['hex', 'base64', 'base64url', 'utf8'],
    };
  }

  /**
   * Health check
   */
  async healthCheck(): Promise<{
    status: 'healthy' | 'degraded' | 'unhealthy';
    details: Record<string, any>;
  }> {
    try {
      // Test encoding/decoding roundtrip
      const testData = 'encoding-test-' + Date.now();

      const encodings: Array<'hex' | 'base64' | 'base64url'> = [
        'hex',
        'base64',
        'base64url',
      ];
      let allPassed = true;

      for (const encoding of encodings) {
        const buffer = this.createBuffer(testData, 'utf8');
        const encoded = this.encode(buffer, encoding);
        const decodedBuffer = this.decode(encoded, encoding);
        const decoded = decodedBuffer.toString('utf8');

        if (decoded !== testData) {
          allPassed = false;
          break;
        }
      }

      return {
        status: allPassed ? 'healthy' : 'unhealthy',
        details: {
          encodingTests: allPassed ? 'passed' : 'failed',
          metrics: this.metrics,
          timestamp: new Date().toISOString(),
        },
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        details: {
          error: error instanceof Error ? error.message : 'Unknown error',
          timestamp: new Date().toISOString(),
        },
      };
    }
  }
}
