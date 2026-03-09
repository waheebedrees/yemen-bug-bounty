// import { Entity, Column, JoinColumn, ManyToOne } from 'typeorm';

// import { BaseEntityExtended } from './base.entity';
// import { BountyProgram } from './bountyProgram.entity';
// import { User } from './user.entity';

// @Entity('program_access')
// export class ProgramAccess extends BaseEntityExtended {
//   @Column()
//   programId: string;

//   @Column({ type: 'uuid', nullable: true })
//   userId: string;

//   @Column({ type: 'uuid', nullable: true })
//   groupId: string;
//   @Column({ default: true })
//   isActive: boolean
  
//   @Column({
//     type: 'varchar',
//     length: 20,
//     default: 'view',
//     enum: ['view', 'submit', 'review', 'manage'],
//   })
//   accessType: string;

//   @Column({ type: 'timestamptz', default: () => 'NOW()' })
//   grantedAt: Date;

//   @Column({ type: 'uuid', nullable: true })
//   grantedBy: string;

//   @Column({ type: 'timestamptz', nullable: true })
//   expiresAt: Date;

//   // Relationships
//   @ManyToOne(() => BountyProgram, (program) => program.accessControls, {
//     onDelete: 'CASCADE',
//   })
//   @JoinColumn({ name: 'programId' })
//   program: BountyProgram;

//   @ManyToOne(() => User, { nullable: true, onDelete: 'CASCADE' })
//   @JoinColumn({ name: 'userId' })
//   user: User;

//   @ManyToOne(() => User, { nullable: true })
//   @JoinColumn({ name: 'grantedBy' })
//   granter: User;
// }
