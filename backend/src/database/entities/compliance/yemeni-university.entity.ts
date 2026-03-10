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

/**
 * Reference table of Yemeni universities for academic verification.
 */
@Entity('yemeni_universities')
// @Index(['name'])
// @Index(['governorate'])
export class YemeniUniversity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** University name in English. */
  @Column({ length: 255 })
  name: string;

  /** University name in Arabic. */
  @Column({ length: 200 })
  nameArabic: string;

  /** Governorate where the university is located. */
  @Column({ length: 100 })
  governorate: string;

  /** City where the university is located. */
  @Column({ length: 100 })
  city: string;

  /** Type of university (e.g., PUBLIC, PRIVATE). */
  @Column({ default: 'PUBLIC', length: 50 })
  universityType: string;

  /** Accreditation status (e.g., ACCREDITED, PROVISIONAL). */
  @Column({ default: 'ACCREDITED', length: 50 })
  accreditationStatus: string;

  /** Whether the university has a dedicated security department. */
  @Column({ default: false })
  hasSecurityDepartment: boolean;

  /** Whether the university runs its own bug bounty program. */
  @Column({ default: false })
  hasBugBountyProgram: boolean;

  /** Email address for security contact at the university. */
  @Column({ nullable: true, length: 255 })
  securityContactEmail: string;

  /** Official email domain used by the university (e.g., @university.edu.ye). */
  @Column({ nullable: true, length: 255 })
  officialEmailDomain: string;

  /** University website URL. */
  @Column({ nullable: true, length: 255 })
  website: string;

  /** University phone number. */
  @Column({ nullable: true, length: 50 })
  phone: string;

  /** Whether this university record is active. */
  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
