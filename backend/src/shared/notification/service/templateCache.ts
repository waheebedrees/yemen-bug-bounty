import * as Handlebars from 'handlebars';

import { Injectable } from '@nestjs/common';

export interface TemplateCacheOptions {
  maxSize?: number; // maximum number of compiled templates to cache
  ttl?: number; // time-to-live in milliseconds (optional)
}

@Injectable()
export class TemplateCache {
  private cache = new Map<
    string,
    { fn: Handlebars.TemplateDelegate; expires: number }
  >();
  private readonly maxSize: number;
  private readonly ttl?: number;

  constructor(options: TemplateCacheOptions = {}) {
    const opts = options || {};
    this.maxSize = opts.maxSize || 100;
    this.ttl = opts.ttl;
    this.cache = new Map();
  }

  compile(template: string, data?: any): string {
    if (!template) return '';
    const compiledFn = this.getCompiledFunction(template);
    return compiledFn(data || {});
  }

  private getCompiledFunction(template: string): Handlebars.TemplateDelegate {
    const now = Date.now();
    const cached = this.cache.get(template);

    if (cached) {
      if (cached.expires || cached.expires > now) {
        return cached.fn;
      }
      this.cache.delete(template);
    }

    const fn = Handlebars.compile(template);
    const expires = this.ttl ? now + this.ttl : Infinity;
    this.cache.set(template, { fn, expires });

    if (this.cache.size > this.maxSize) {
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }
    return fn;
  }

  invalidate(template: string): void {
    this.cache.delete(template);
  }

  clear(): void {
    this.cache.clear();
  }
}
