// device-key.entity.ts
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

export enum KeyType {
  IDENTITY = 'identity',
  SIGNED_PREKEY = 'signed_prekey',
  ONE_TIME_PREKEY = 'one_time_prekey',
}

@Entity('device_keys')
@Index(['device', 'keyType', 'keyId'], { unique: true })
@Index(['keyType', 'used', 'createdAt'])
export class DeviceKey {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Device, { onDelete: 'CASCADE' })
  device: Device;

  @Column()
  deviceId: string;

  @Column({
    type: 'enum',
    enum: KeyType,
  })
  keyType: KeyType;

  @Column({ type: 'int' })
  keyId: number;

  /**
   * Public key (base64 encoded)
   */
  @Column({ type: 'text' })
  publicKey: string;

  /**
   * For signed prekey: signature from identity key (base64)
   */
  @Column({ type: 'text', nullable: true })
  signature: string | null;

  @Column({ default: false })
  used: boolean;

  @Column({ type: 'timestamp', nullable: true })
  usedAt: Date | null;

  @Column({ type: 'timestamp', nullable: true })
  expiresAt: Date | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
