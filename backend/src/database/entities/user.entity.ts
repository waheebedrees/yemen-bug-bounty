// import {
//   Entity,
//   PrimaryGeneratedColumn,
//   Column,
//   CreateDateColumn,
//   UpdateDateColumn,
//   DeleteDateColumn,
//   OneToMany,
//   BeforeInsert,
//   BeforeUpdate,
//   Index,
// } from 'typeorm';

// import { Exclude } from 'class-transformer';
// import { RefreshToken } from './refresh-token.entity';
// import { UserSession } from './user-session.entity';
// import * as bcrypt from 'bcrypt';
// import { ApiProperty } from '@nestjs/swagger';

// @Entity('users')
// export class User {
//   @PrimaryGeneratedColumn('uuid')
//   id: string;

//   @Column({ unique: true })
//   @Index()
//   email: string;

//   @Column({ nullable: true })
//   username: string;

//   @Column()
//   @Exclude()
//   password: string;

//   @Column({ nullable: true })
//   firstName: string;

//   @Column({ nullable: true })
//   lastName: string;

//   @Column({ default: true })
//   isActive: boolean;

//   @Column({ default: false })
//   isVerified: boolean;

//   @Column({ type: 'boolean', default: false })
//   isTwoFactorEnabled: boolean;

//   @Column({ nullable: true })
//   @Exclude()
//   twoFactorSecret: string;

//   @Column({ type: 'jsonb', default: [] })
//   roles: string[];

//   @Column({ type: 'jsonb', default: [] })
//   permissions: string[];

//   @Column({ nullable: true })
//   lastLoginAt: Date;

//   @Column({ nullable: true })
//   passwordChangedAt: Date;

//   @Column({ nullable: true })
//   lastPasswordResetAt: Date;

//   @Column({ nullable: true })
//   emailVerifiedAt: Date;

//   @Column({ nullable: true })
//   phoneNumber: string;

//   @Column({ nullable: true })
//   avatarUrl: string;

//   @Column({ type: 'jsonb', nullable: true })
//   metadata: Record<string, any>;

//   @OneToMany(() => RefreshToken, (refreshToken) => refreshToken.user)
//   refreshTokens: RefreshToken[];

//   @OneToMany(() => UserSession, (session) => session.user)
//   sessions: UserSession[];

//   @CreateDateColumn()
//   createdAt: Date;

//   @UpdateDateColumn()
//   updatedAt: Date;

//   @DeleteDateColumn()
//   deletedAt: Date;
//   @ApiProperty({ description: 'Failed login attempts' })
//   @Column({ default: 0 })
//   failedLoginAttempts: number;

//   @ApiProperty({ description: 'Account locked until' })
//   @Column({ type: 'timestamp', nullable: true })
//   lockedUntil: Date

//   @BeforeInsert()
//   @BeforeUpdate()
//   emailToLowerCase() {
//     this.email = this.email.toLowerCase();
//     if (this.username) {
//       this.username = this.username.toLowerCase();
//     }
//   }

//   @BeforeInsert()
//   @BeforeUpdate()
//   setFullName() {
//     if (this.firstName && this.lastName) {
//       this.metadata = {
//         ...this.metadata,
//         fullName: `${this.firstName} ${this.lastName}`,
//       };
//     }
//   }

//   // Helper methods
//   hasRole(role: string): boolean {
//     return this.roles.includes(role);
//   }

//   hasPermission(permission: string): boolean {
//     return this.permissions.includes(permission);
//   }

//   hasAnyRole(roles: string[]): boolean {
//     return roles.some((role) => this.roles.includes(role));
//   }

//   hasAnyPermission(permissions: string[]): boolean {
//     return permissions.some((permission) => this.permissions.includes(permission));
//   }

//   get fullName(): string {
//     return `${this.firstName || ''} ${this.lastName || ''}`.trim();
//   }

//   async validatePassword(password: string): Promise<boolean> {
//     return bcrypt.compare(password, this.password);
//   }

// ;

//   resetFailedAttempts(): void {
//     this.failedLoginAttempts = 0;
//     // this.lockedUntil = Date;
//   }

//   isAccountLocked(): boolean {
//     if (!this.lockedUntil) return false;
//     return new Date() < this.lockedUntil;
//   }

//   incrementFailedAttempts(maxAttempts: number = 5): void {
//     this.failedLoginAttempts += 1;
//     if (this.failedLoginAttempts >= maxAttempts) {
//       this.lockedUntil = new Date(Date.now() + 15 * 60 * 1000); // Lock for 15 minutes
//     }
//   }

// }

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  BeforeInsert,
  BeforeUpdate,
} from 'typeorm';
import { Exclude, Expose } from 'class-transformer';
import * as bcrypt from 'bcrypt';
import { Session } from './user-session.entity';
import { ApiProperty } from '@nestjs/swagger';

@Entity('users')
export class User {
  @ApiProperty({ description: 'User ID' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'User email' })
  @Column({ unique: true, length: 255 })
  email: string;

  @Exclude()
  @Column({ length: 255 })
  passwordHash: string;

  @ApiProperty({ description: 'First name' })
  @Column({ length: 100, nullable: true })
  firstName: string;

  @ApiProperty({ description: 'Last name' })
  @Column({ length: 100, nullable: true })
  lastName: string;

  @ApiProperty({ description: 'Is user active?' })
  @Column({ default: true })
  isActive: boolean;

  @ApiProperty({ description: 'Is email verified?' })
  @Column({ default: false })
  isEmailVerified: boolean;

  @Exclude() // Add this decorator
  @ApiProperty({ description: 'Failed login attempts' })
  @Column({ default: 0 })
  failedLoginAttempts: number;

  @Exclude() // Add this decorator
  @ApiProperty({ description: 'Account locked until' })
  @Column({ type: 'timestamp', nullable: true })
  lockedUntil: Date | null;

  @ApiProperty({ description: 'Last login timestamp' })
  @Column({ type: 'timestamp', nullable: true })
  lastLoginAt: Date;

  @Exclude() // Add this decorator
  @ApiProperty({ description: 'Last password change' })
  @Column({ type: 'timestamp', nullable: true })
  lastPasswordChangeAt: Date;

  @Exclude() // Add this decorator
  @OneToMany(() => Session, (session) => session.user, {
    cascade: true,
  })
  sessions: Session[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @BeforeInsert()
  @BeforeUpdate()
  async hashPassword?(): Promise<void> {
    if (this.passwordHash && !this.passwordHash.startsWith('$2b$')) {
      const salt = await bcrypt.genSalt(10);
      this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
    }
  }

  async validatePassword(password: string): Promise<boolean> {
    return bcrypt.compare(password, this.passwordHash);
  }

  isAccountLocked(): boolean {
    if (!this.lockedUntil) return false;
    return new Date() < this.lockedUntil;
  }

  incrementFailedAttempts(maxAttempts: number = 5): void {
    this.failedLoginAttempts += 1;
    if (this.failedLoginAttempts >= maxAttempts) {
      this.lockedUntil = new Date(Date.now() + 15 * 60 * 1000); // Lock for 15 minutes
    }
  }

  resetFailedAttempts(): void {
    this.failedLoginAttempts = 0;
    this.lockedUntil = null;
  }

  // Helper method to get full name
  @Expose()
  get fullName(): string {
    return `${this.firstName || ''} ${this.lastName || ''}`.trim();
  }
}
