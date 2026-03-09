import {
  Entity,
  Column,
  PrimaryColumn,
} from 'typeorm';

/**
 * Level configuration (XP required per level).
 */
@Entity('level_configs')
export class LevelConfig {
  /** Level number. */
  @PrimaryColumn()
  level: number;

  /** XP required to reach this level. */
  @Column({ default: 0 })
  requiredXp: number;

  /** Title awarded at this level (English). */
  @Column({ nullable: true, length: 100 })
  title: string;

  /** Title awarded at this level (Arabic). */
  @Column({ nullable: true, length: 100 })
  titleArabic: string;
}
