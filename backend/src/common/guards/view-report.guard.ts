import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { AuthorizationService } from '../interfaces/services/authorization.service';

@Injectable()
export class ViewReportGuard implements CanActivate {
  constructor(private permissionService: AuthorizationService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    if (!user) throw new ForbiddenException('Not authenticated');

    const reportId = request.params.reportId || request.params.id;
    if (!reportId) throw new ForbiddenException('Report ID missing');

    const hasAccess = await this.permissionService.canViewProgramReports(
      user.id,
      reportId,
    );
    if (!hasAccess) {
      throw new ForbiddenException(
        'You do not have permission to view this report',
      );
    }
    return true;
  }
}
