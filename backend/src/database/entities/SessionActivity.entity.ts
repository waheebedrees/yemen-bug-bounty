// import { Entity, Index, Column, JoinColumn, ManyToOne } from 'typeorm';

// import { BaseEntityExtended } from './base.entity';
// import { UserSession } from './UserSession.entity';

// @Entity('session_activities')
// @Index('idx_session_activities_user_time', ['userId', 'occurredAt'])
// @Index('idx_session_activities_session', ['sessionId', 'occurredAt'])
// @Index('idx_session_activities_action', ['action'])
// @Index('idx_session_activities_ip', ['ipAddress', 'occurredAt'])
// export class SessionActivity extends BaseEntityExtended {
//   @Column()
//   sessionId: string;

//   @Column()
//   userId: string;

//   @Column({ type: 'varchar', length: 100 })
//   action: string;

//   @Column({ type: 'varchar', length: 500, nullable: true })
//   endpoint: string;

//   @Column({ type: 'varchar', length: 10, nullable: true })
//   httpMethod: string;

//   @Column({ type: 'uuid', nullable: true })
//   resourceId: string;

//   @Column({ type: 'jsonb', nullable: true })
//   requestMetadata: Record<string, any>;

//   @Column({ type: 'int', nullable: true })
//   responseStatus: number;

//   @Column({ type: 'int', nullable: true })
//   responseTimeMs: number;

//   @Column({ type: 'inet', nullable: true })
//   ipAddress: string;

//   @Column({ type: 'text', nullable: true })
//   userAgent: string;

//   @Column({ type: 'timestamptz', default: () => 'NOW()' })
//   occurredAt: Date;

//   @ManyToOne(() => UserSession, (session) => session.activities, {
//     onDelete: 'CASCADE',
//   })
//   @JoinColumn({ name: 'sessionId' })
//   session: UserSession;
// }
