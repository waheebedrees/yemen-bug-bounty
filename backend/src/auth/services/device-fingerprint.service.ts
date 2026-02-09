import { Injectable } from '@nestjs/common';
import * as geoip from 'geoip-lite';
import { Request } from 'express';
import { UAParser } from 'ua-parser-js';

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
