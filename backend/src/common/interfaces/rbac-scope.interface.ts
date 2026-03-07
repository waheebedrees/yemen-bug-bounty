// src/common/interfaces/rbac-scope.interface.ts

export interface RbacScope {
  type: 'GLOBAL' | 'INSTITUTION' | 'PROGRAM'; // extend as needed
  id?: string; // required if type is not 'global'
}
