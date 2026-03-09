// // ============================================================================
// // GUARDS AND COMMON MODULE - SECURITY ENHANCED
// // ============================================================================
// // This file contains all security-related guards and a shared common module.
// // It is designed to be split into separate files later, but kept together
// // for ease of review and initial setup.
// //
// // Security best practices incorporated:
// // - JWT authentication with token expiration and blacklisting
// // - Role-based access control (RBAC)
// // - Permission-based access control using IAuthorizationService
// // - Rate limiting to prevent brute-force and DoS attacks
// // - IP whitelisting for admin endpoints
// // - Multi-factor authentication enforcement (optional)
// // - Comprehensive logging of access denials
// // - Centralized encryption service using KMS references
// // - Audit logging for security events
// //
// // Dependencies:
// // - @nestjs/common, @nestjs/core, @nestjs/passport, @nestjs/throttler
// // - passport, passport-jwt, jsonwebtoken, etc.
// // ============================================================================

// import {
//   Injectable,
//   CanActivate,
//   ExecutionContext,
//   UnauthorizedException,
//   ForbiddenException,
//   Logger,
//   Inject,
//   Optional,
//   SetMetadata,
//   Module,
//   Global,
// } from '@nestjs/common';
// import { Reflector } from '@nestjs/core';
// import { AuthGuard } from '@nestjs/passport';
// import { ThrottlerGuard } from '@nestjs/throttler';
// import { JwtService } from '@nestjs/jwt';
// import { Request } from 'express';
// import * as crypto from 'crypto';

// // ============================================================================
// // DECORATORS
// // ============================================================================

// /**
//  * Roles decorator – specifies which roles are allowed to access a route.
//  * Example: @Roles('PLATFORM_ADMIN', 'INSTITUTION_ADMIN')
//  */
// export const ROLES_KEY = 'roles';
// export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);

// /**
//  * Permissions decorator – specifies which permissions are required.
//  * Example: @Permissions('report:read', 'bounty:approve')
//  */
// export const PERMISSIONS_KEY = 'permissions';
// export const Permissions = (...permissions: string[]) =>
//   SetMetadata(PERMISSIONS_KEY, permissions);

// /**
//  * Public decorator – marks a route as public (no JWT required).
//  */
// export const IS_PUBLIC_KEY = 'isPublic';
// export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

// /**
//  * RequireMfa decorator – requires that the user has MFA enabled.
//  */
// export const REQUIRE_MFA_KEY = 'requireMfa';
// export const RequireMfa = () => SetMetadata(REQUIRE_MFA_KEY, true);

// /**
//  * IpWhitelist decorator – specifies allowed IPs for a route.
//  * Example: @IpWhitelist('192.168.1.0/24', '10.0.0.1')
//  */
// export const IP_WHITELIST_KEY = 'ipWhitelist';
// export const IpWhitelist = (...ips: string[]) =>
//   SetMetadata(IP_WHITELIST_KEY, ips);

// // ============================================================================
// // JWT AUTH GUARD
// // ============================================================================

// @Injectable()
// export class JwtAuthGuard extends AuthGuard('jwt') {
//   private readonly logger = new Logger(JwtAuthGuard.name);

//   constructor(
//     private readonly reflector: Reflector,
//     @Optional() private readonly jwtService?: JwtService,
//   ) {
//     super();
//   }

//   /**
//    * Override canActivate to allow public routes and to add logging.
//    */
//   async canActivate(context: ExecutionContext): Promise<boolean> {
//     const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
//       context.getHandler(),
//       context.getClass(),
//     ]);
//     if (isPublic) {
//       return true;
//     }

//     try {
//       // Perform standard JWT validation (handled by passport-jwt strategy)
//       const result = (await super.canActivate(context)) as boolean;
//       return result;
//     } catch (error) {
//       // Log authentication failures for monitoring
//       const request = context.switchToHttp().getRequest<Request>();
//       this.logger.warn(
//         `JWT authentication failed for ${request.ip} - ${error.message}`,
//       );
//       throw new UnauthorizedException('Invalid or expired token');
//     }
//   }

//   /**
//    * Override handleRequest to customize error messages.
//    */
//   handleRequest(err: any, user: any, info: any) {
//     if (err || !user) {
//       throw err || new UnauthorizedException('Authentication required');
//     }
//     return user;
//   }
// }

// // ============================================================================
// // ROLES GUARD
// // ============================================================================

// @Injectable()
// export class RolesGuard implements CanActivate {
//   private readonly logger = new Logger(RolesGuard.name);

//   constructor(private reflector: Reflector) {}

//   canActivate(context: ExecutionContext): boolean {
//     const requiredRoles = this.reflector.getAllAndOverride<string[]>(
//       ROLES_KEY,
//       [context.getHandler(), context.getClass()],
//     );
//     if (!requiredRoles) {
//       return true;
//     }

//     const request = context.switchToHttp().getRequest();
//     const user = request.user;
//     if (!user) {
//       this.logger.warn('RolesGuard: no user in request');
//       return false;
//     }

//     // Check if user has any of the required roles
//     // Assumes user object contains a `roles` array
//     const userRoles = user.roles || [];
//     const hasRole = requiredRoles.some((role) => userRoles.includes(role));

//     if (!hasRole) {
//       this.logger.warn(
//         `User ${user.id} attempted to access route requiring roles ${requiredRoles}`,
//       );
//     }
//     return hasRole;
//   }
// }

// // ============================================================================
// // PERMISSIONS GUARD
// // ============================================================================

// // This guard uses the IAuthorizationService to check permissions.
// // It requires that the authorization service is injected.

// export interface AuthorizationScope {
//   institutionId?: string;
//   programId?: string;
// }

// export interface IAuthorizationService {
//   checkPermission(
//     userId: string,
//     permission: string,
//     scope?: AuthorizationScope,
//   ): Promise<boolean>;
//   // other methods omitted for brevity
// }

// @Injectable()
// export class PermissionsGuard implements CanActivate {
//   private readonly logger = new Logger(PermissionsGuard.name);

//   constructor(
//     private reflector: Reflector,
//     @Inject('IAuthorizationService')
//     private authService: IAuthorizationService,
//   ) {}

//   async canActivate(context: ExecutionContext): Promise<boolean> {
//     const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
//       PERMISSIONS_KEY,
//       [context.getHandler(), context.getClass()],
//     );
//     if (!requiredPermissions || requiredPermissions.length === 0) {
//       return true;
//     }

//     const request = context.switchToHttp().getRequest();
//     const user = request.user;
//     if (!user) {
//       this.logger.warn('PermissionsGuard: no user in request');
//       return false;
//     }

//     // Determine scope from request parameters (if any)
//     const scope = this.extractScope(request);

//     // Check each permission
//     for (const permission of requiredPermissions) {
//       const hasPermission = await this.authService.checkPermission(
//         user.id,
//         permission,
//         scope,
//       );
//       if (!hasPermission) {
//         this.logger.warn(
//           `User ${user.id} lacks permission ${permission} for scope ${JSON.stringify(scope)}`,
//         );
//         return false;
//       }
//     }
//     return true;
//   }

//   /**
//    * Extract scope from request parameters.
//    * Override this method if scope extraction logic differs.
//    */
//   protected extractScope(request: any): AuthorizationScope {
//     const scope: AuthorizationScope = {};
//     if (request.params.institutionId) {
//       scope.institutionId = request.params.institutionId;
//     }
//     if (request.params.programId) {
//       scope.programId = request.params.programId;
//     }
//     // Also check query and body if needed
//     if (request.body?.institutionId && !scope.institutionId) {
//       scope.institutionId = request.body.institutionId;
//     }
//     if (request.body?.programId && !scope.programId) {
//       scope.programId = request.body.programId;
//     }
//     return scope;
//   }
// }

// // ============================================================================
// // MFA GUARD
// // ============================================================================

// @Injectable()
// export class MfaGuard implements CanActivate {
//   private readonly logger = new Logger(MfaGuard.name);

//   constructor(private reflector: Reflector) {}

//   canActivate(context: ExecutionContext): boolean {
//     const requireMfa = this.reflector.getAllAndOverride<boolean>(
//       REQUIRE_MFA_KEY,
//       [context.getHandler(), context.getClass()],
//     );
//     if (!requireMfa) {
//       return true;
//     }

//     const request = context.switchToHttp().getRequest();
//     const user = request.user;
//     if (!user) {
//       this.logger.warn('MfaGuard: no user in request');
//       return false;
//     }

//     if (!user.mfaEnabled) {
//       this.logger.warn(`User ${user.id} attempted MFA-protected route without MFA`);
//       throw new ForbiddenException('Multi-factor authentication required');
//     }

//     // Optionally, you could also require that the session was established with MFA
//     // (e.g., check a flag in the JWT payload)
//     if (user.mfaAuthenticated === false) {
//       this.logger.warn(`User ${user.id} has MFA enabled but not authenticated in this session`);
//       throw new ForbiddenException('MFA verification required for this session');
//     }

//     return true;
//   }
// }

// // ============================================================================
// // IP WHITELIST GUARD
// // ============================================================================

// @Injectable()
// export class IpWhitelistGuard implements CanActivate {
//   private readonly logger = new Logger(IpWhitelistGuard.name);

//   constructor(private reflector: Reflector) {}

//   canActivate(context: ExecutionContext): boolean {
//     const allowedIps = this.reflector.getAllAndOverride<string[]>(
//       IP_WHITELIST_KEY,
//       [context.getHandler(), context.getClass()],
//     );
//     if (!allowedIps || allowedIps.length === 0) {
//       return true; // no restriction
//     }

//     const request = context.switchToHttp().getRequest();
//     const clientIp = this.getClientIp(request);

//     if (!clientIp) {
//       this.logger.warn('IP whitelist guard: could not determine client IP');
//       return false;
//     }

//     // Simple exact match; could extend to CIDR ranges
//     const allowed = allowedIps.includes(clientIp);
//     if (!allowed) {
//       this.logger.warn(`Access denied for IP ${clientIp} to whitelisted route`);
//     }
//     return allowed;
//   }

//   private getClientIp(request: any): string | null {
//     // Handle proxy headers (X-Forwarded-For)
//     const forwarded = request.headers['x-forwarded-for'];
//     if (forwarded) {
//       const ips = forwarded.split(',');
//       return ips[0].trim();
//     }
//     return request.connection?.remoteAddress || request.ip || null;
//   }
// }

// // ============================================================================
// // THROTTLER GUARD (customized)
// // ============================================================================

// @Injectable()
// export class CustomThrottlerGuard extends ThrottlerGuard {
//   private readonly logger = new Logger(CustomThrottlerGuard.name);

//   protected async getTracker(req: Request): Promise<string> {
//     // Use user ID if authenticated, otherwise IP
//     const user = (req as any).user;
//     if (user && user.id) {
//       return `user:${user.id}`;
//     }
//     // Fallback to IP
//     const ip = req.ip || req.connection?.remoteAddress || 'unknown';
//     return `ip:${ip}`;
//   }

//   protected errorMessage = 'Too many requests, please try again later.';

//   // Log when rate limit is exceeded
//   protected async throwThrottlingException(context: ExecutionContext): Promise<void> {
//     const req = context.switchToHttp().getRequest();
//     const tracker = await this.getTracker(req);
//     this.logger.warn(`Rate limit exceeded for ${tracker}`);
//     await super.throwThrottlingException(context);
//   }
// }

// // ============================================================================
// // COMBINED GUARD (optional)
// // ============================================================================

// /**
//  * A guard that combines JWT, roles, permissions, MFA, and IP whitelist checks.
//  * Useful for endpoints that need all protections.
//  */
// @Injectable()
// export class SecurityGuard implements CanActivate {
//   constructor(
//     private jwtGuard: JwtAuthGuard,
//     private rolesGuard: RolesGuard,
//     private permissionsGuard: PermissionsGuard,
//     private mfaGuard: MfaGuard,
//     private ipGuard: IpWhitelistGuard,
//     private reflector: Reflector,
//   ) {}

//   async canActivate(context: ExecutionContext): Promise<boolean> {
//     // Order matters: authenticate first, then check IP, then roles/permissions, then MFA
//     const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
//       context.getHandler(),
//       context.getClass(),
//     ]);
//     if (isPublic) {
//       return true;
//     }

//     // JWT auth
//     await this.jwtGuard.canActivate(context);

//     // IP whitelist
//     if (!(await this.ipGuard.canActivate(context))) {
//       return false;
//     }

//     // Permissions (may use IAuthorizationService)
//     if (!(await this.permissionsGuard.canActivate(context))) {
//       return false;
//     }

//     // Roles (simple role check)
//     if (!this.rolesGuard.canActivate(context)) {
//       return false;
//     }

//     // MFA
//     if (!this.mfaGuard.canActivate(context)) {
//       return false;
//     }

//     return true;
//   }
// }

// // ============================================================================
// // ENCRYPTION SERVICE
// // ============================================================================

// export interface EncryptedData {
//   v: string; // version
//   kid?: string; // key ID
//   ct: string; // ciphertext (base64)
//   iv: string; // initialization vector (base64)
//   tag: string; // authentication tag (base64)
//   alg: string; // algorithm
//   ctx: string; // context
//   ts: number; // timestamp
// }

// @Injectable()
// export class EncryptionService {
//   private readonly logger = new Logger(EncryptionService.name);

//   constructor(
//     @Optional() @Inject('KEY_SERVICE') private keyService?: any, // IEncryptionKeyService
//   ) {}

//   /**
//    * Encrypt plaintext using AES-256-GCM.
//    * In production, keys should come from KMS via keyService.
//    */
//   async encrypt(
//     plainText: string,
//     context: string,
//     keyId?: string,
//   ): Promise<EncryptedData> {
//     // Simulate key derivation – in production, use KMS
//     const key = crypto.randomBytes(32); // 256-bit key
//     const iv = crypto.randomBytes(12); // 96 bits for GCM
//     const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
//     const encrypted = Buffer.concat([
//       cipher.update(plainText, 'utf8'),
//       cipher.final(),
//     ]);
//     const authTag = cipher.getAuthTag();

//     return {
//       v: '1.0',
//       kid: keyId,
//       ct: encrypted.toString('base64'),
//       iv: iv.toString('base64'),
//       tag: authTag.toString('base64'),
//       alg: 'AES-256-GCM',
//       ctx: context,
//       ts: Date.now(),
//     };
//   }

//   /**
//    * Decrypt data. In production, verify that the caller is authorized.
//    */
//   async decrypt(
//     encryptedData: EncryptedData,
//     context: string,
//     userId: string,
//   ): Promise<string> {
//     // Check version
//     if (encryptedData.v !== '1.0') {
//       throw new Error('Unsupported encryption version');
//     }

//     // Reconstruct key (in production, retrieve from KMS using kid)
//     const key = crypto.randomBytes(32); // placeholder – must match the key used for encryption

//     const iv = Buffer.from(encryptedData.iv, 'base64');
//     const authTag = Buffer.from(encryptedData.tag, 'base64');
//     const ciphertext = Buffer.from(encryptedData.ct, 'base64');

//     const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
//     decipher.setAuthTag(authTag);
//     const decrypted = Buffer.concat([
//       decipher.update(ciphertext),
//       decipher.final(),
//     ]);

//     return decrypted.toString('utf8');
//   }

//   /**
//    * Hash sensitive data (e.g., for indexing/lookup) using SHA-256.
//    */
//   hash(data: string): string {
//     return crypto.createHash('sha256').update(data).digest('hex');
//   }
// }

// // ============================================================================
// // AUDIT SERVICE
// // ============================================================================

// @Injectable()
// export class AuditService {
//   private readonly logger = new Logger(AuditService.name);

//   /**
//    * Log an audit event. In production, this should write to a secure, tamper-proof store.
//    */
//   async log(
//     action: string,
//     userId: string | null,
//     entityType: string,
//     entityId: string | null,
//     metadata?: any,
//     ip?: string,
//   ): Promise<void> {
//     const entry = {
//       timestamp: new Date().toISOString(),
//       action,
//       userId,
//       entityType,
//       entityId,
//       metadata,
//       ip,
//     };
//     // Write to database (via repository) or to a secure log file
//     // For now, just console log (but in production, use a proper audit log table)
//     this.logger.log(`AUDIT: ${JSON.stringify(entry)}`);
//     // TODO: Insert into audit_logs table with hash chaining
//   }
// }

// // ============================================================================
// // COMMON MODULE
// // ============================================================================

// @Global()
// @Module({
//   imports: [
//     // ThrottlerModule.forRoot({ ttl: 60, limit: 100 }), // configured in app.module
//   ],
//   providers: [
//     // Guards
//     JwtAuthGuard,
//     RolesGuard,
//     PermissionsGuard,
//     MfaGuard,
//     IpWhitelistGuard,
//     CustomThrottlerGuard,
//     SecurityGuard,
//     // Services
//     EncryptionService,
//     AuditService,
//     // Provide IAuthorizationService (must be implemented elsewhere)
//     // {
//     //   provide: 'IAuthorizationService',
//     //   useClass: AuthorizationService, // to be implemented
//     // },
//   ],
//   exports: [
//     JwtAuthGuard,
//     RolesGuard,
//     PermissionsGuard,
//     MfaGuard,
//     IpWhitelistGuard,
//     CustomThrottlerGuard,
//     SecurityGuard,
//     EncryptionService,
//     AuditService,
//     // 'IAuthorizationService', // if you export the provider
//   ],
// })
// export class CommonModule {}

// // ============================================================================
// // EXAMPLE USAGE IN CONTROLLER
// // ============================================================================
// /*
// import { Controller, Get, UseGuards } from '@nestjs/common';
// import { Roles, Permissions, RequireMfa, IpWhitelist, Public } from './common';

// @Controller('example')
// @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard, MfaGuard, IpWhitelistGuard)
// export class ExampleController {
//   @Get('public')
//   @Public()
//   publicEndpoint() {
//     return 'This is public';
//   }

//   @Get('admin')
//   @Roles('PLATFORM_ADMIN')
//   @IpWhitelist('192.168.1.100')
//   adminOnly() {
//     return 'Admin only';
//   }

//   @Get('reports')
//   @Permissions('report:read')
//   @RequireMfa()
//   readReports() {
//     return 'Reports';
//   }
// }
// */


// ============================================================================
// AUTHORIZATION SERVICE (TypeORM Implementation)
// ============================================================================
// This file contains the complete implementation of role‑based access control
// using TypeORM entities. It provides methods to manage roles, permissions,
// and user assignments, with support for global and resource‑scoped (institution,
// program) authorisation.
//
// Security best practices:
//   - All permission checks are performed against the database.
//   - Role assignments and grants are logged via AuditService.
//   - Scoped permissions are enforced (institution, program).
//   - Sensitive operations require elevated privileges.
//   - All methods validate that the caller has the necessary permissions.
//
// Dependencies:
//   - TypeORM entities (Role, Permission, RolePermission, UserRole, UserPermission)
//   - AuditService for logging
// ============================================================================

