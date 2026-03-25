// import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
// import { Reflector } from '@nestjs/core';
// import { PERMISSIONS_KEY } from '../decorators/permissions.decorator';
// import { MATCH_KEY } from '../decorators/match.decorator';
// import { RbacScope } from 'src/common/interfaces/rbac-scope.interface';
// import { ScopeType } from 'src/common/enums';
// import { AuthorizationService } from 'src/modules/rbac/services/authorization/authorization.service';

// @Injectable()
// export class PermissionsGuard implements CanActivate {
//   constructor(
//     private reflector: Reflector,
//     private authService: AuthorizationService,
//   ) {}

//   async canActivate(context: ExecutionContext): Promise<boolean> {
//     const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
//       PERMISSIONS_KEY,
//       [context.getHandler(), context.getClass()],
//     );
//     if (!requiredPermissions || requiredPermissions.length === 0) return true;

//     const request = context.switchToHttp().getRequest();
//     const user = request.user;
//     if (!user) return false;

//     const scope = this.extractScope(request);
//     const match =
//       this.reflector.get<string>(MATCH_KEY, context.getHandler()) || 'AND';

//     return this.authService.canActivate(
//       user.id,
//       [],
//       requiredPermissions,
//       scope,
//       match as any,
//     );
//   }

//   private extractScope(request: any): RbacScope {
//     // Same logic as Scope decorator; can be reused
//     const institutionId =
//       request.params.institutionId || request.query.institutionId;
//     if (institutionId)
//       return { type: ScopeType.INSTITUTION, id: institutionId };
//     const programId = request.params.programId || request.query.programId;
//     if (programId) return { type: ScopeType.PROGRAM, id: programId };
//     return { type: ScopeType.GLOBAL };
//   }
// }
