import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { AcademicVerificationStatus, NationalIdType } from '../../common/enums/enum';
import { User } from 'src/database/entities';

@Entity('national_id_verifications')
export class NationalIdVerification {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ enum: NationalIdType, default: NationalIdType.YEMENI_NATIONAL_ID })
  idType: NationalIdType;

  @Column()
  idNumber: string; // hashed

  @Column({ nullable: true })
  fullName?: string; // as on ID

  @Column({ nullable: true, type: 'date' })
  dateOfBirth?: Date;

  @Column({ nullable: true })
  gender?: string;

  @Column({ nullable: true })
  placeOfBirth?: string;

  @Column({ enum: AcademicVerificationStatus, default: AcademicVerificationStatus.PENDING })
  status: AcademicVerificationStatus;

  @Column({ type: 'jsonb', nullable: true })
  documents?: string[]; // file IDs

  @Column({ nullable: true })
  notes?: string;

  @Column({ nullable: true })
  verifiedBy?: string;

  @Column({ nullable: true, type: 'timestamptz' })
  verifiedAt?: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}