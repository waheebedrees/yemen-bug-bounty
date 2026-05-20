// device.entity.ts
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';
import { User } from '../user/user.entity';
import { DeviceKey } from './device-key.entity';
import { DeviceSession } from './device-session.entity';
import { DeviceStatus, DeviceType } from 'src/common/enums';

@Entity('devices')
@Index(['user', 'deviceId'], { unique: true })
@Index(['user', 'isActive'])
export class Device {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  user: User;

  @Column()
  userId: string;

  /**
   * Unique device identifier generated client-side
   * Format: fingerprint based on browser/device characteristics
   */
  @Column()
  deviceId: string;

  @Column()
  deviceName: string;

  @Column({
    type: 'enum',
    enum: DeviceType,
  })
  deviceType: DeviceType;

  @Column({type:"varchar",  nullable: true })
  deviceModel: string;

  @Column({type:"varchar",  nullable: true })
  osName: string;

  @Column({type:"varchar",  nullable: true })
  osVersion: string;

  @Column({type:"varchar", nullable: true })
  browserName: string;

  @Column({type:"varchar",  nullable: true })
  browserVersion: string;

  /**
   * Signal Protocol registration ID (unique per device)
   */
  @Column({ type: 'int' })
  registrationId: number;

  @Column({
    type: 'enum',
    enum: DeviceStatus,
    default: DeviceStatus.ACTIVE,
  })
  status: DeviceStatus;

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: false })
  isCurrentDevice: boolean;

  @Column({ type: 'timestamp', nullable: true })
  lastSeenAt: Date | null;

  @Column({type:"varchar", nullable: true })
  lastSeenIp: string | null;

  @Column({type:"varchar", nullable: true })
  lastSeenUserAgent: string | null;

  @Column({ type: 'jsonb', default: {} })
  pushSubscription: {
    endpoint?: string;
    keys?: {
      p256dh: string;
      auth: string;
    };
  };

  @Column({ type: 'jsonb', default: {} })
  metadata: {
    trusted?: boolean;
    approvedAt?: Date;
    approvedBy?: string;
    revokeReason?: string;
    revokeAt?: Date;
  };

  @OneToMany(() => DeviceKey, (key) => key.device, { cascade: true })
  keys: DeviceKey[];

  @OneToMany(() => DeviceSession, (session) => session.device)
  sessions: DeviceSession[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
