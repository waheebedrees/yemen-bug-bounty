// import {
//   Entity,
//   Column,
//   ManyToOne,
//   JoinColumn,
//   Index,
//   OneToMany,
// } from 'typeorm';
// import { User } from './user.entity';
// import { Exclude } from 'class-transformer';
// import { SessionActivity } from './SessionActivity.entity';
// import { BaseEntityExtended } from './base.entity';

// @Entity('user_sessions')
// @Index(['userId', 'isRevoked'])
// export class UserSession extends BaseEntityExtended {
//   @Column()
//   userId: string;

//   @Column()
//   @Index()
//   sessionTokenHash: string;

//   @Column({ nullable: true })
//   @Index()
//   lookupKey: string;

//   @Column({ nullable: true })
//   parentSessionId: string;

//   @Column({ default: false })
//   isRememberMe: boolean;

//   @Column({ default: false })
//   isRisky: boolean;

//   @Column({ type: 'varchar', length: 100, nullable: true })
//   revocationReason: string;

//   @Column({ type: 'int', default: 0 })
//   riskScore: number;

//   @Column('text', { array: true, nullable: true })
//   riskReasons: string[];

//   @Column({ default: false })
//   isRevoked: boolean;

//   @Column({ type: 'timestamp', nullable: true })
//   lastActiveAt: Date;

//   @Exclude()
//   @Column({ type: 'varchar', length: 255 })
//   csrfTokenHash: string;

//   @Column({ type: 'timestamp' })
//   expiresAt: Date;

//   @Column({ nullable: true })
//   terminatedAt: Date;

//   @Column({ nullable: true })
//   terminatedReason: string;

//   @Column({ type: 'jsonb', default: {} })
//   metadata: Record<string, any>;

//   @Column({ type: 'timestamp', nullable: true })
//   lastRotatedAt: Date;

//   @Column({ type: 'jsonb' })
//   deviceInfo: {
//     deviceType: string;
//     deviceId: string;
//     ip: string;
//     userAgent: string;
//     browser: string;
//     os: string;
//     device: string;
//     location?: string;
//     platform?: string;
//   };

//   // Helper methods
//   isExpired(): boolean {
//     return new Date() > this.expiresAt;
//   }

//   isValid(): boolean {
//     return !this.isRevoked && !this.isExpired();
//   }

//   updateLastActive(): void {
//     this.lastActiveAt = new Date();
//   }

//   shouldRotate(): boolean {
//     if (!this.lastRotatedAt) return false;
//     const rotationInterval = this.isRememberMe
//       ? 7 * 24 * 60 * 60 * 1000 // 7 days for remember me
//       : 24 * 60 * 60 * 1000; // 1 day for regular sessions
//     return Date.now() - this.lastRotatedAt.getTime() > rotationInterval;
//   }

//   @ManyToOne(() => UserSession)
//   @JoinColumn({ name: 'parent_session_id' })
//   parentSession: UserSession;

//   @OneToMany(() => SessionActivity, (activity) => activity.session)
//   activities: SessionActivity[];

//   @ManyToOne(() => User, (user) => user.sessions, {
//     onDelete: 'CASCADE',
//   })
//   @JoinColumn({ name: 'userId' })
//   user: User;
// }
