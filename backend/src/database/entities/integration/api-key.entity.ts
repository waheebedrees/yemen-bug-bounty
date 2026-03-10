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
import { Institution } from '../institution/institution.entity';

/**
 * API keys for programmatic access.
 */
@Entity('api_keys')
@Index(['institutionId'])
@Index(['createdByUserId'])
@Index(['prefix'], { unique: true })
export class ApiKey extends BaseEntityExtended {
  @Column({ type: 'uuid' })
  // @Index()
  institutionId: string;

  @Column({ type: 'uuid', nullable: true })
  // @Index()
  createdByUserId: string;

  /** Key name (e.g., 'Production Key'). */
  @Column({ length: 255 })
  name: string;

  /** First 8 characters of the key (for identification). */
  @Column({ length: 8 })
  prefix: string;

  /** Hashed full key. */
  @Column({ length: 255 })
  keyHash: string;

  /** Expiration timestamp (null = never). */
  @Column({ type: 'timestamptz', nullable: true })
  expiresAt: Date;

  /** Last used timestamp. */
  @Column({ type: 'timestamptz', nullable: true })
  lastUsedAt: Date;

  /** Permissions granted to this key (list of permission codes). */
  @Column({ type: 'jsonb', nullable: true })
  permissions: string[];

  /** Whether the key is active. */
  @Column({ default: true })
  isActive: boolean;

  @ManyToOne(() => Institution)
  @JoinColumn({ name: 'institutionId' })
  institution: Institution;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'createdByUserId' })
  creator?: User;
}
