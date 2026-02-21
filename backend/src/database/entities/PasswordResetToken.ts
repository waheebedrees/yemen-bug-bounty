import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('password_reset_tokens')
export class PasswordResetToken {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column()
  tokenHash: string;
  
  @Column({ unique: true })
  lookupKey: string;

  @Column()
  expiresAt: Date;

  @Column({ default: false })
  used: boolean;
}
