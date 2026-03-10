import { InstitutionMemberEntity } from 'src/database/entities';
/**
 * Maps permission codes to InstitutionMember boolean fields.
 */
export const INSTITUTION_PERMISSION_MAP: Record<
  string,
  keyof InstitutionMemberEntity
> = {
  'institution:manage-programs': 'canManagePrograms',
  'institution:manage-members': 'canManageMembers',
  'institution:view-reports': 'canViewReports',
  'institution:triage-reports': 'canTriageReports',
  'institution:pay-bounties': 'canPayBounties',
  'institution:manage-settings': 'canManageSettings',
};
