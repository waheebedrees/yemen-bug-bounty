import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  JoinColumn,
  Index,
  Unique,
  Check,
  ValueTransformer,
  ColumnOptions,
  PrimaryColumn,
} from 'typeorm';
import { BaseEntityExtended } from '../base.entity';
import { User } from '../user/user.entity';

// ============================================================================
// SECURITY & CONFIGURATION TABLES
// ============================================================================
/**
 * System‑wide configuration settings (feature flags, limits, etc.).
 * Stores dynamic security configurations and feature flags.
 * Each configuration is versioned and can be tied to Yemeni regulations.
 */

@Entity('configurations')
// @Index(['configKey'], { unique: true })
// @Index(['category', 'isActive'])
export class Configuration extends BaseEntityExtended {
  /** 'security', 'system', 'compliance', etc*/
  @Column({ length: 100, default: 'system' })
  category: string;

  /** Unique configuration key. */
  @Column({ unique: true, length: 255 })
  configKey: string;

  /** Configuration value (JSONB for flexibility). */
  @Column({ type: 'jsonb' })
  configValue: any;

  /** Grouping category for the configuration (e.g., 'security', 'compliance'). */
  @Column({ default: 'security', length: 100 })
  configGroup: string;

  /** Human‑readable description of the configuration. */
  @Column({ type: 'text', nullable: true })
  description: string;

  /** Reference to a Yemeni regulation if applicable. */
  @Column({ nullable: true, length: 100 })
  yemeniRegulationReference: string;

  /** Whether this configuration requires approval from the Yemeni ministry. */
  @Column({ default: false })
  requiresMinistryApproval: boolean;

  /** Access level required to view/modify this configuration. */
  @Column({ default: 'system', length: 50 })
  accessLevel: string;

  /** Version number of this configuration. */
  @Column({ default: 1 })
  version: number;

  /** Previous value (used for auditing changes). */
  @Column({ type: 'jsonb', nullable: true })
  previousValue: any;

  /** Justification for the latest change. */
  @Column({ type: 'text', nullable: true })
  changeJustification: string;

  /** User who last changed this configuration. */
  @Column({ nullable: true, length: 255 })
  changedBy: string;

  /** Timestamp from which this configuration becomes effective. */
  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  effectiveFrom: Date;

  /** Timestamp until which this configuration is effective (null = indefinite). */
  @Column({ type: 'timestamptz', nullable: true })
  effectiveUntil: Date;

  /** Whether this configuration is currently active. */
  @Column({ default: true })
  isActive: boolean;

  @Column({ default: false })
  yemeniApproved: boolean;

  // System-specific fields
  @Column({ length: 20, default: 'PRODUCTION' })
  environment: string;

  @Column({ length: 20, default: 'STRING' })
  dataType: string;

  @Column({ default: false })
  isEncrypted: boolean;

  @Column({ default: false })
  isSensitive: boolean;

  @Column({ type: 'jsonb', nullable: true })
  validationRules: any;

  @Column({ type: 'uuid', nullable: true })
  updatedByUserId: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'updatedByUserId' })
  updatedBy?: User;
}
