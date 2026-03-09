// src/common/interfaces/rbac-scope.interface.ts

import { ScopeType } from "src/database/entities";


export interface RbacScope {
  type: ScopeType
  id?: string; // required if type is not 'global'
}
