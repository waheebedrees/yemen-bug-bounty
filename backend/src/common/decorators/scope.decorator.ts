// scope.decorator.ts
import { SetMetadata } from '@nestjs/common';
import { ScopeType } from '../enums';

export const SCOPE_TYPE = 'scope_type';
export const SCOPE_ID_PARAM = 'scope_id_param';

export const Scope = (scopeType: ScopeType, scopeIdParam?: string) =>
  SetMetadata(SCOPE_TYPE, { scopeType, scopeIdParam });
