import {
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  BaseEntity,
  DeleteDateColumn,
} from 'typeorm';

/**
 * Abstract base entity that provides common fields for all tables.
 * Includes UUID primary key, creation/update timestamps, and soft delete.
 */
export abstract class BaseEntityExtended extends BaseEntity {
  /** Unique UUID primary key. */
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** Timestamp when the record was created. */
  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  /** Timestamp when the record was last updated. */
  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  /** Soft delete timestamp (null if not deleted). */
  @DeleteDateColumn({ default: null, type: 'timestamptz', nullable: true })
  deletedAt: Date | null;
}
