import { SetMetadata } from '@nestjs/common';
import { PermissionCode } from '../constants';

export const REQUIRED_PERMISSIONS = 'required_permissions';
export const RequirePermission = (...permissions: PermissionCode[]) =>
  SetMetadata(REQUIRED_PERMISSIONS, permissions);
