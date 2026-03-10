import { ScopeType } from 'src/common/enums';

export interface RbacScope {
  type: ScopeType;
  id?: string; // required if type is not 'global'
}
