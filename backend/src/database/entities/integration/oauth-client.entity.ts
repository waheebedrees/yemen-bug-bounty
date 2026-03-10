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
 * OAuth 2.0 clients for third‑party integrations.
 */
@Entity('oauth_clients')
// @Index(['institutionId'])
// @Index(['createdByUserId'])
// @Index(['clientId'], { unique: true })
export class OAuthClient extends BaseEntityExtended {
  @Column({ type: 'uuid' })
  @Index()
  institutionId: string;

  @Column({ type: 'uuid', nullable: true })
  @Index()
  createdByUserId: string;

  /** OAuth client ID. */
  @Column({ unique: true, length: 100 })
  clientId: string;

  /** Hashed client secret. */
  @Column({ length: 255 })
  clientSecret: string;

  /** Client name. */
  @Column({ length: 255 })
  name: string;

  /** Allowed redirect URIs. */
  @Column('simple-array')
  redirectUris: string[];

  /** Allowed grant types (e.g., 'authorization_code', 'client_credentials'). */
  @Column('simple-array')
  allowedGrants: string[];

  /** URL to client logo. */
  @Column({ nullable: true, length: 500 })
  logoUrl: string;

  /** Description. */
  @Column({ type: 'text', nullable: true })
  description: string;

  /** Whether the client is active. */
  @Column({ default: true })
  isActive: boolean;

  @ManyToOne(() => Institution)
  @JoinColumn({ name: 'institutionId' })
  institution: Institution;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'createdByUserId' })
  creator?: User;
}
