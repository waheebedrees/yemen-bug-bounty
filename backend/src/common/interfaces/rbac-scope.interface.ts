// src/common/interfaces/rbac-scope.interface.ts
export interface RbacScope {
  type: 'global' | 'institution' | 'program'; // extend as needed
  id?: string; // required if type is not 'global'
}
