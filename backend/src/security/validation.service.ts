export class ValidationService {
  private readonly xssPatterns = [
    /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
    /javascript:/gi,
    /on\w+\s*=/gi,
    /data:/gi,
  ];

  private readonly sqlInjectionPatterns = [
    /(\%27)|(\')|(\-\-)|(\%23)|(#)/gi,
    /((\%3D)|(=))[^\n]*((\%27)|(\')|(\-\-)|(\%3B)|(;))/gi,
    /exec(\s|\+)+(s|x)p\w+/gi,
    /union(\s|\+)+select/gi,
  ];

  sanitizeInput(input: string): string {
    let sanitized = input;

    // Remove XSS patterns
    this.xssPatterns.forEach((pattern) => {
      sanitized = sanitized.replace(pattern, '');
    });

    // HTML entity encoding
    sanitized = sanitized
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;');

    // Trim and limit length
    sanitized = sanitized.trim().substring(0, 10000);

    return sanitized;
  }

  validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email) && email.length <= 254;
  }

  validatePassword(password: string): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (password.length < 12)
      errors.push('Password must be at least 12 characters');
    if (!/[A-Z]/.test(password))
      errors.push('Password must contain uppercase letters');
    if (!/[a-z]/.test(password))
      errors.push('Password must contain lowercase letters');
    if (!/[0-9]/.test(password)) errors.push('Password must contain numbers');
    if (!/[^A-Za-z0-9]/.test(password))
      errors.push('Password must contain special characters');

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  detectSqlInjection(input: string): boolean {
    return this.sqlInjectionPatterns.some((pattern) => pattern.test(input));
  }
}
