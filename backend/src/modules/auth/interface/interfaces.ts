export interface TokenPayload {
  sub: string; // User ID
  email: string;
  roles: string[];
  permissions: string[];
  jti?: string; // JWT ID
  iat?: number; // Issued at
  exp?: number; // Expires at
  iss?: string; // Issuer
  aud?: string; // Audience
}

export interface DeviceInfo {
  ip?: string;
  userAgent?: string;
  browser?: string;
  os?: string;
  device?: string;
  location?: string;
  platform?: string;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAt: Date;
  refreshTokenExpiresAt: Date;
}

export interface RefreshTokenPayload {
  sub: string;
  jti: string;
  type: 'refresh';
  iat: number;
  exp: number;
}
