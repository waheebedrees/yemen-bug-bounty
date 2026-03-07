// // user-profile.entity.ts
// import { Entity, Column, OneToOne, JoinColumn , OneToMany} from 'typeorm';
// import { BaseEntityExtended } from './base.entity';
// import { Exclude } from 'class-transformer';
// import { UserSession } from './UserSession.entity';
// import { UserRole } from './UserRole.entity';
// @Entity('users')
// export class User extends BaseEntityExtended {
//   @Column({ unique: true, length: 255 })
//   email: string;

//   @Column({ length: 100, nullable: true })
//   username: string;

//   @Exclude()
//   @Column({ length: 255 })
//   passwordHash: string;

//   @Column({ type: 'int', default: 1 })
//   passwordVersion: number;

//   @Column({ type: 'timestamptz', default: () => 'NOW()' })
//   passwordChangedAt: Date;

//   @Column({ type: 'timestamptz' })
//   passwordExpiresAt: Date;

//   @Column({ default: true })
//   isActive: boolean;

//   // Relationships
//   @OneToOne(() => UserProfile, (profile) => profile.user, { cascade: true })
//   profile: UserProfile;

//   @OneToOne(() => UserSecurity, (security) => security.user, { cascade: true })
//   security: UserSecurity;

//   @OneToOne(() => UserStatistics, (stats) => stats.user, { cascade: true })
//   statistics: UserStatistics;

//   @OneToMany(() => UserSession, (session) => session.user)
//   sessions: UserSession[];

//   @OneToMany(() => UserRole, (userRole) => userRole.user)
//   roles: UserRole[];
// }


// @Entity('user_profiles')
// export class UserProfile extends BaseEntityExtended {
//   @Column()
//   userId: string;

//   @OneToOne(() => User, (user) => user.profile, { onDelete: 'CASCADE' })
//   @JoinColumn({ name: 'userId' })
//   user: User;

//   @Column({ length: 100, nullable: true })
//   firstName: string;

//   @Column({ length: 100, nullable: true })
//   lastName: string;

//   @Column({ length: 20, nullable: true })
//   phoneNumber: string;

//   @Column({ default: false })
//   emailVerified: boolean;

//   @Column({ default: false })
//   phoneVerified: boolean;

//   @Column({ type: 'timestamptz', nullable: true })
//   verifiedAt: Date;

//   @Column({ type: 'jsonb', nullable: true })
//   address: {
//     governorate?: string;
//     city?: string;
//     street?: string;
//   };
// }



// // user-security.entity.ts

// @Entity('user_security')
// export class UserSecurity extends BaseEntityExtended {
//   @Column()
//   userId: string;

//   @OneToOne(() => User, (user) => user.security, { onDelete: 'CASCADE' })
//   @JoinColumn({ name: 'userId' })
//   user: User;

//   @Column({ default: false })
//   mfaEnabled: boolean;

//   @Column({ type: 'varchar', length: 20, nullable: true })
//   mfaType: string | null;

//   @Exclude()
//   @Column({ type: 'text', nullable: true })
//   mfaSecret: string | null;

//   @Column('text', { array: true, nullable: true })
//   backupCodesHash: string[] | null;

//   @Column({ default: 0 })
//   failedLoginAttempts: number;

//   @Column({ type: 'timestamptz', nullable: true })
//   lockedUntil: Date | null;

//   @Column({ type: 'inet', nullable: true })
//   lastLoginIp: string;

//   @Column({ type: 'timestamptz', nullable: true })
//   lastLoginAt: Date;

//   @Column({ type: 'int', default: 0 })
//   riskScore: number;

//   @Column({
//     type: 'enum',
//     enum: ['pending_verification', 'active', 'suspended', 'banned'],
//     default: 'pending_verification',
//   })
//   accountStatus: string;
// }


// @Entity('user_statistics')
// export class UserStatistics extends BaseEntityExtended {
//   @Column()
//   userId: string;

//   @OneToOne(() => User, (user) => user.statistics, { onDelete: 'CASCADE' })
//   @JoinColumn({ name: 'userId' })
//   user: User;

//   @Column({ type: 'int', default: 1 })
//   securityClearanceLevel: number;

//   @Column({ type: 'int', default: 0 })
//   reputationScore: number;

//   @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
//   totalBountyEarned: number;

//   @Column({ type: 'int', default: 0 })
//   reportsSubmitted: number;

//   @Column({ type: 'int', default: 0 })
//   reportsAccepted: number;
// }