// import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
// import { ApiProperty } from '@nestjs/swagger';
// import { User } from './user.entity';
// import { BaseEntityExtended } from './base.entity';

// @Entity('user_consents')
// export class UserConsent extends BaseEntityExtended {
//   @ApiProperty({ description: 'User ID' })
//   @Column({ type: 'uuid' })
//   userId: string;

//   @ManyToOne(() => User, { onDelete: 'CASCADE' })
//   @JoinColumn({ name: 'userId' })
//   user: User;

//   @ApiProperty({ description: 'Consent type' })
//   @Column({ type: 'varchar', length: 100 })
//   consentType: string; // e.g., 'privacy_policy', 'marketing_emails'

//   @ApiProperty({ description: 'Consent version' })
//   @Column({ type: 'varchar', length: 20 })
//   consentVersion: string;

//   @ApiProperty({ description: 'Granted flag', default: true })
//   @Column({ type: 'boolean', default: true })
//   granted: boolean;

//   @ApiProperty({ description: 'Granted timestamp' })
//   @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
//   grantedAt: Date;

//   @ApiProperty({ description: 'IP address', required: false })
//   @Column({ type: 'inet', nullable: true })
//   ipAddress: string;

//   @ApiProperty({ description: 'User agent', required: false })
//   @Column({ type: 'text', nullable: true })
//   userAgent: string;

//   @ApiProperty({ description: 'Metadata', required: false })
//   @Column({ type: 'jsonb', nullable: true })
//   metadata: Record<string, any>;
// }
