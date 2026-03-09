

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User, YemeniUniversity } from 'src/database/entities';
import { VerificationMethod, AcademicVerificationStatus } from '../../common/enums/enum';
@Entity('academic_verifications')
export class AcademicVerification {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'uuid', nullable: true })
  universityId?: string;

  @ManyToOne(() => YemeniUniversity, { nullable: true })
  @JoinColumn({ name: 'universityId' })
  university?: YemeniUniversity;

  @Column({ nullable: true })
  universityName?: string; // if not in our list

  @Column({ nullable: true })
  studentId?: string; // hashed

  @Column({ nullable: true })
  academicProgram?: string;

  @Column({ nullable: true, type: 'int' })
  enrollmentYear?: number;

  @Column({ nullable: true, type: 'int' })
  expectedGraduationYear?: number;

  @Column({ enum: AcademicVerificationStatus, default: AcademicVerificationStatus.PENDING })
  status: AcademicVerificationStatus;

  @Column({ enum: VerificationMethod, nullable: true })
  verificationMethod?: VerificationMethod;

  @Column({ type: 'jsonb', nullable: true })
  documents?: string[]; // file IDs

  @Column({ nullable: true })
  notes?: string;

  @Column({ nullable: true })
  verifiedBy?: string; // user ID of compliance officer

  @Column({ nullable: true, type: 'timestamptz' })
  verifiedAt?: Date;

  @Column({ nullable: true, type: 'timestamptz' })
  expiresAt?: Date; // if verification expires

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}