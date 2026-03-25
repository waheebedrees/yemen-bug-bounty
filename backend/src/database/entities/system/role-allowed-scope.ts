/**
 * Junction table linking roles to allowed scope types.
 * Replaces the simple‑array approach for better queryability and data integrity.
 *
 * Security: This table enforces that a role cannot allow the same scope type twice
 * (unique constraint) and cascades deletes when the role is removed.
 */

import { ScopeType } from 'src/common/enums';
import { BaseEntityExtended, SystemRole } from 'src/database/entities';
import { Entity, Column, ManyToOne, JoinColumn, Index, Unique } from 'typeorm';

@Entity('role_allowed_scopes')
@Unique(['roleId', 'scopeType']) // A role can allow a scope type only once
@Index(['roleId'])
export class RoleAllowedScope extends BaseEntityExtended {
  @Column({ name: 'role_id', type: 'uuid' })
  roleId: string;

  @Column({ name: 'scope_type', enum: ScopeType })
  scopeType: ScopeType;

  // Relations
  @ManyToOne(() => SystemRole, (role) => role.allowedScopes, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'role_id' })
  role: SystemRole;
}
