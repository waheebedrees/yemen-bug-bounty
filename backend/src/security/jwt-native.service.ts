import { createHmac, randomBytes, timingSafeEqual } from 'crypto';

interface JwtHeader {
  alg: 'HS256' | 'RS256';
  typ: 'JWT';
}

interface JwtPayload {
  sub: string; // Subject (user ID)
  email: string;
  roles: string[];
  iat: number; // Issued at
  exp: number; // Expiration
}

export class JwtService {
  private readonly secret: Buffer;
  private readonly algorithm = 'HS256';

  constructor() {
    this.secret = Buffer.from(process.env.JWT_SECRET || this.generateSecret());
  }

  private generateSecret(): string {
    return randomBytes(64).toString('hex');
  }

  private base64UrlEncode(str: string): string {
    return Buffer.from(str)
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=/g, '');
  }
  private base64UrlDecode(str: string): string {
    str = str.replace(/-/g, '+').replace(/_/g, '/');
    while (str.length % 4) {
      str += '=';
    }
    return Buffer.from(str, 'base64').toString();
  }

  sign(payload: Partial<JwtPayload>): string {
    const header: JwtHeader = { alg: 'HS256', typ: 'JWT' };

    const now = Math.floor(Date.now() / 1000);
    const completePayload: JwtPayload = {
      ...payload,
      iat: now,
      exp: now + 24 * 60 * 60, // 24 hours
    } as JwtPayload;

    const encodedHeader = this.base64UrlEncode(JSON.stringify(header));
    const encodedPayload = this.base64UrlEncode(
      JSON.stringify(completePayload),
    );
    const signingInput = `${encodedHeader}.${encodedPayload}`;

    const signature = createHmac('sha256', this.secret)
      .update(signingInput)
      .digest('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=/g, '');

    return `${signingInput}.${signature}`;
  }

  verify(token: string): JwtPayload | null {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const [encodedHeader, encodedPayload, signature] = parts;
    const signingInput = `${encodedHeader}.${encodedPayload}`;

    // Recreate signature to verify
    const expectedSignature = createHmac('sha256', this.secret)
      .update(signingInput)
      .digest('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=/g, '');

    if (
      !timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))
    ) {
      return null;
    }

    const payload = JSON.parse(
      this.base64UrlDecode(encodedPayload),
    ) as JwtPayload;

    // Check expiration
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    return payload;
  }
}
