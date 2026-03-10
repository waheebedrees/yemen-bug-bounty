import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { AuthorizationService } from '../interfaces/services/authorization.service';

@Injectable()
export class ManageProgramGuard implements CanActivate {
  constructor(private permissionService: AuthorizationService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    if (!user) throw new ForbiddenException('Not authenticated');

    const programId = request.params.programId || request.params.id;
    if (!programId) throw new ForbiddenException('Program ID missing');

    const canManage = await this.permissionService.canManageProgram(
      user.id,
      programId,
    );
    if (!canManage) {
      throw new ForbiddenException(
        'You do not have permission to manage this program',
      );
    }
    return true;
  }
}
