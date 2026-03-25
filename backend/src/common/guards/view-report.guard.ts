// import {
//   Injectable,
//   CanActivate,
//   ExecutionContext,
//   ForbiddenException,
// } from '@nestjs/common';
// import { AuthorizationService } from 'src/modules/authorization/authorization.service';

// @Injectable()
// export class ViewReportGuard implements CanActivate {
//   constructor(private authz: AuthorizationService) {}

//   async canActivate(context: ExecutionContext): Promise<boolean> {
//     const request = context.switchToHttp().getRequest();
//     const user = request.user;
//     if (!user) throw new ForbiddenException('Not authenticated');

//     const reportId = request.params.reportId || request.params.id;
//     if (!reportId) throw new ForbiddenException('Report ID missing');

//     const hasAccess = await this.authz.canViewProgramReports(user.id, reportId);
//     if (!hasAccess) {
//       throw new ForbiddenException(
//         'You do not have permission to view this report',
//       );
//     }
//     return true;
//   }
// }
