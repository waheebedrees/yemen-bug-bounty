import { LoggerService, LogLevel, Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class APILogger implements LoggerService {
  private logFile = path.join(__dirname, '../../logs/app.log');
  private levels: LogLevel[] = ['log', 'error', 'warn', 'debug', 'verbose'];

  private writeToFile(message: string) {
    fs.promises.appendFile(this.logFile, message + '\n').catch(console.error);
  }

  private formatMessage(level: string, message: any) {
    const timestamp = new Date().toISOString();
    return `[${timestamp}] [${level.toUpperCase()}] ${message}`;
  }

  log(message: any) {
    const msg = this.formatMessage('log', message);
    console.log(msg);
    this.writeToFile(msg);
  }

  error(message: any, trace?: string) {
    const msg = this.formatMessage(
      'error',
      message + (trace ? `\n${trace}` : ''),
    );
    console.error(msg);
    this.writeToFile(msg);
  }

  warn(message: any) {
    const msg = this.formatMessage('warn', message);
    console.warn(msg);
    this.writeToFile(msg);
  }

  debug(message: any) {
    const msg = this.formatMessage('debug', message);
    console.debug(msg);
    this.writeToFile(msg);
  }

  verbose(message: any) {
    const msg = this.formatMessage('verbose', message);
    console.log(msg);
    this.writeToFile(msg);
  }
}
