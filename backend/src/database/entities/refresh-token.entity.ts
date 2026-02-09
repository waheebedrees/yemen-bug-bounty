// import {
//   Entity,
//   PrimaryGeneratedColumn,
//   Column,
//   CreateDateColumn,
//   ManyToOne,
//   JoinColumn,
//   Index,
// } from 'typeorm';
// import { User } from './user.entity';

// @Entity('refresh_tokens')
// @Index(['token', 'isRevoked'])
// @Index(['userId', 'isRevoked'])
// @Index(['expiresAt'])
// export class RefreshToken {
//   @PrimaryGeneratedColumn('uuid')
//   id: string;

//   @Column({ unique: true })
//   token: string; // Hashed token

//   @Column()
//   userId: string;

//   @ManyToOne(() => User, (user) => user.refreshTokens, {
//     onDelete: 'CASCADE',
//   })
//   @JoinColumn({ name: 'userId' })
//   user: User;

//   @Column({ type: 'timestamp' })
//   expiresAt: Date;

//   @Column({ type: 'jsonb', nullable: true })
//   deviceInfo: {
//     ip?: string;
//     userAgent?: string;
//     browser?: string;
//     os?: string;
//     device?: string;
//     location?: string;
//   };

//   @Column({ default: false })
//   isRevoked: boolean;

//   @Column({ nullable: true })
//   revokedAt: Date;

//   @Column({ nullable: true })
//   revokedReason: string;

//   @Column({ nullable: true })
//   replacedByTokenId: string;

//   @CreateDateColumn()
//   createdAt: Date;

//   // Helper methods
//   isExpired(): boolean {
//     return new Date() > this.expiresAt;
//   }

//   isValid(): boolean {
//     return !this.isRevoked && !this.isExpired();
//   }
// }
