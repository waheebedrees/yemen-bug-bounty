import {
  Entity,
  Column,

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

/**
 * Version information for the database schema.
 */
@Entity('schema_versions')
export class SchemaVersion  extends BaseEntityExtended {
  /** Version string (e.g., '1.0.0'). */
  @PrimaryColumn({ length: 50 })
  version: string;

  /** Description (English). */
  @Column({ type: 'text', nullable: true })
  description: string;

  /** Description (Arabic). */
  @Column({ type: 'text', nullable: true })
  descriptionArabic: string;

  /** Release date. */
  @Column({ type: 'date' })
  releaseDate: Date;

  /** Whether this version is active. */
  @Column({ default: true })
  isActive: boolean;

  /** Deprecation timestamp. */
  @Column({ type: 'timestamptz', nullable: true })
  deprecatedAt: Date;

  /** Deprecation reason. */
  @Column({ type: 'text', nullable: true })
  deprecationReason: string;

}