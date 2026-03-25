// import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
// import { Reflector } from '@nestjs/core';
// import { AuthorizationService } from '../authorization.service';
// import { ROLES_KEY } from '../decorators/roles.decorator';
// import { PERMISSIONS_KEY } from '../decorators/permissions.decorator';
// import { MATCH_KEY } from '../decorators/match.decorator';
// import { RbacScope } from 'src/common/interfaces/rbac-scope.interface';
// import { ScopeType } from 'src/common/enums';

// @Injectable()
// export class CombinedGuard implements CanActivate {
//   constructor(
//     private reflector: Reflector,
//     private authz: AuthorizationService,
//   ) {}

//   async canActivate(context: ExecutionContext): Promise<boolean> {
//     const requiredRoles = this.reflector.getAllAndOverride<string[]>(
//       ROLES_KEY,
//       [context.getHandler(), context.getClass()],
//     );
//     const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
//       PERMISSIONS_KEY,
//       [context.getHandler(), context.getClass()],
//     );

//     if (
//       (!requiredRoles || requiredRoles.length === 0) &&
//       (!requiredPermissions || requiredPermissions.length === 0)
//     ) {
//       return true;
//     }

//     const request = context.switchToHttp().getRequest();
//     const user = request.user;
//     if (!user) return false;

//     const scope = this.extractScope(request);
//     const match =
//       this.reflector.get<string>(MATCH_KEY, context.getHandler()) || 'AND';

//     return this.authz.canActivate(
//       user.id,
//       requiredRoles,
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
