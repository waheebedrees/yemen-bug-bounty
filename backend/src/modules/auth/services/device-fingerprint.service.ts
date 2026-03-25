import { Injectable } from '@nestjs/common';
import * as geoip from 'geoip-lite';
import { Request } from 'express';
import { UAParser } from 'ua-parser-js';
import * as crypto from 'crypto';

@Injectable()
export class DeviceFingerprintService {
  private parser = new UAParser();

  getDeviceInfo(request: Request): any {
    const userAgent = request.headers['user-agent'] || '';
    this.parser.setUA(userAgent);
    const uaResult = this.parser.getResult();

    // Get IP address
    const ipAddress =
      request.ip ||
      request.headers['x-forwarded-for'] ||
      request.connection.remoteAddress;

    // Get geolocation from IP
    const geo = geoip.lookup(ipAddress as string);

    // Get additional headers
    const acceptLanguage = request.headers['accept-language'];
    const screenResolution = request.headers['x-screen-resolution'];
    const timezone = request.headers['x-timezone'];

    return {
      userAgent,
      browser: uaResult.browser.name || 'Unknown',
      browserVersion: uaResult.browser.version || 'Unknown',
      os: uaResult.os.name || 'Unknown',
      osVersion: uaResult.os.version || 'Unknown',
      device: uaResult.device.model || 'Unknown',
      deviceType: uaResult.device.type || 'desktop',
      ipAddress: ipAddress as string,
      location: geo
        ? {
            country: geo.country,
            city: geo.city,
            region: geo.region,
          }
        : null,
      screenResolution: screenResolution || 'Unknown',
      language: acceptLanguage ? acceptLanguage.split(',')[0] : 'Unknown',
      timezone: timezone || 'Unknown',
      timestamp: new Date().toISOString(),
    };
  }

  private generateDeviceId(userAgent: string): string {
    return crypto
      .createHash('sha256')
      .update(userAgent + Date.now().toString())
      .digest('hex')
      .substring(0, 32);
  }

  private getDeviceType(deviceInfo: any): string {
    if (deviceInfo.device.type === 'mobile') return 'mobile';
    if (deviceInfo.device.type === 'tablet') return 'tablet';
    if (deviceInfo.device.type === 'smarttv') return 'smarttv';
    if (deviceInfo.device.type === 'wearable') return 'wearable';
    if (deviceInfo.device.type === 'embedded') return 'embedded';
    return 'desktop';
  }

  generateFingerprint(request: Request): string {
    const deviceInfo = this.getDeviceInfo(request);
    const components = [
      deviceInfo.userAgent,
      deviceInfo.browser,
      deviceInfo.os,
      deviceInfo.deviceType,
      deviceInfo.language,
      deviceInfo.timezone,
    ];

    // Create a simple hash of the components
    return this.hashString(components.join('|'));
  }

  private async checkNetworkThreats(
    ipAddress: string,
  ): Promise<{ vpnDetected: boolean; proxyDetected: boolean }> {
    // Implement VPN/Proxy detection
    // This is a simplified version - use a service like ipinfo.io, maxmind, or similar

    // For now, return false for both
    return {
      vpnDetected: false,
      proxyDetected: false,
    };
  }
  private hashString(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(36);
  }
}
