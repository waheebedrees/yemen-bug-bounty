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
 * Yemeni public holidays and their impact on business/banking operations.
 */
@Entity('yemeni_holidays')
// @Index(['holidayDate'])
// @Index(['gregorianYear'])
export class YemeniHoliday extends BaseEntityExtended {
  /** Holiday name in English. */
  @Column({ length: 255 })
  holidayName: string;

  /** Holiday name in Arabic. */
  @Column({ length: 255 })
  holidayNameArabic: string;

  /** Date of the holiday. */
  @Column({ type: 'date' })
  holidayDate: Date;

  /** Hijri date (if applicable). */
  @Column({ nullable: true, length: 50 })
  hijriDate: string;

  /** Gregorian year of the holiday. */
  @Column()
  gregorianYear: number;

  /** Type of holiday (e.g., RELIGIOUS, NATIONAL). */
  @Column({ length: 50 })
  holidayType: string;

  /** Subtype (e.g., EID_FITR, EID_ADHA). */
  @Column({ nullable: true, length: 50 })
  holidaySubtype: string;

  /** Duration in days (1 for single-day holidays). */
  @Column({ default: 1 })
  durationDays: number;

  /** Whether the holiday recurs annually. */
  @Column({ default: true })
  isRecurring: boolean;

  /** Whether banking operations are affected. */
  @Column({ default: true })
  affectsBanking: boolean;

  /** Whether government offices are closed. */
  @Column({ default: true })
  affectsGovernment: boolean;

  /** Whether general business operations are affected. */
  @Column({ default: true })
  affectsBusiness: boolean;

  /** List of governorates where the holiday applies (empty = nationwide). */
  @Column('simple-array', { nullable: true })
  governorates: string[];

  /** List of cities where the holiday applies (empty = all). */
  @Column('simple-array', { nullable: true })
  cities: string[];

  /** Expected delay in business days caused by this holiday. */
  @Column({ default: 2 })
  expectedDelayDays: number;

  /** Alternative working days (e.g., if holiday falls on weekend). */
  @Column('simple-array', { nullable: true })
  alternativeWorkingDays: string[];
}
