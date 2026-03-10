// modules/auth/entities/user-token.entity.ts
import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntityExtended } from '../base.entity';
import { User } from './user.entity';
import { TokenType } from '../../../common/enums';

// Add to your existing enums file

@Entity('user_tokens')
@Index(['tokenHash']) // for fast token lookup
@Index(['userId', 'type']) // to find active tokens per user/type
@Index(['expiresAt']) // for cleanup jobs
export class UserToken extends BaseEntityExtended {
  @Column({ type: 'uuid' })
  userId: string;

  @Column({ enum: TokenType })
  type: TokenType;

  @Column({ length: 64 })
  tokenHash: string;

  @Column({ type: 'timestamptz' })
  expiresAt: Date;

  @Column({ default: false })
  used: boolean;

  @Column({ type: 'timestamptz', nullable: true })
  usedAt: Date;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;
}
