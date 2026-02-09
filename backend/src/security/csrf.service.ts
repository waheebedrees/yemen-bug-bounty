import { randomBytes, timingSafeEqual } from 'crypto';

export class CsrfService {
  private tokenStore = new Map<string, { token: string; expires: number }>();

  generateToken(sessionId: string): string {
    const token = randomBytes(32).toString('hex');
    const expires = Date.now() + 15 * 60 * 1000; // 15 minutes

    this.tokenStore.set(sessionId, { token, expires });
    return token;
  }

  verifyToken(sessionId: string, token: string): boolean {
    const stored = this.tokenStore.get(sessionId);

    if (!stored) return false;
    if (Date.now() > stored.expires) {
      this.tokenStore.delete(sessionId);
      return false;
    }
    // Timing-safe comparison
    const storedBuffer = Buffer.from(stored.token, 'hex');
    const providedBuffer = Buffer.from(token, 'hex');

    if (storedBuffer.length !== providedBuffer.length) return false;

    const isValid = timingSafeEqual(storedBuffer, providedBuffer);

    if (isValid) {
      // Remove token after use (double-submit protection)
      this.tokenStore.delete(sessionId);
    }

    return isValid;
  }

  // Middleware for CSRF protection
  csrfMiddleware(): (req: any, res: any, next: () => void) => void {
    return (req, res, next) => {
      if (req.method === 'GET') {
        // Generate and set CSRF token for forms
        const token = this.generateToken(req.session.id);
        res.setHeader('X-CSRF-Token', token);
      } else if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(req.method)) {
        // Verify CSRF token
        const token = req.headers['x-csrf-token'] || req.body._csrf;

        if (!token || !this.verifyToken(req.session.id, token)) {
          res.status(403).json({ error: 'CSRF token validation failed' });
          return;
        }
      }
      next();
    };
  }
}
