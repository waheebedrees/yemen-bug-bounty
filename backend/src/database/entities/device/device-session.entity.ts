// device-session.entity.ts
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';
import { Device } from './device.entity';

/**
 * This entity tracks which sessions a device has established with other devices
 * The actual session records are stored client-side for security
 */
@Entity('device_sessions')
@Index(['device', 'otherDeviceId'], { unique: true })
@Index(['otherDeviceId', 'device'])
export class DeviceSession {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Device, { onDelete: 'CASCADE' })
  device: Device;

  @Column()
  deviceId: string;

  @Column()
  otherDeviceId: string;

  @Column({ nullable: true })
  otherUserId: string;

  /**
   * Session state stored on server is minimal for metadata
   * Actual session keys are client-side only
   */
  @Column({ type: 'jsonb', default: {} })
  metadata: {
    establishedAt: Date;
    lastUsedAt: Date;
    messageCount: number;
    isActive: boolean;
  };

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
