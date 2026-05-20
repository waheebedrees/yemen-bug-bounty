// user-settings.entity.ts
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  OneToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from './user.entity';

@Entity('user_settings')
export class UserSettings {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn()
  user: User;

  @Column()
  userId: string;

  @Column({ type: 'jsonb', default: {} })
  notificationSettings: {
    email: {
      reports: boolean;
      messages: boolean;
      bounties: boolean;
      system: boolean;
      marketing: boolean;
    };
    push: {
      reports: boolean;
      messages: boolean;
      bounties: boolean;
      system: boolean;
    };
    sms: {
      verification: boolean;
      security: boolean;
      twoFactor: boolean;
    };
    quietHours: {
      enabled: boolean;
      start: string;
      end: string;
      timezone: string;
    };
  };

  @Column({ type: 'jsonb', default: {} })
  privacySettings: {
    profileVisibility: 'public' | 'private' | 'contacts';
    showOnlineStatus: boolean;
    showLastSeen: boolean;
    showReadReceipts: boolean;
    allowMessagesFrom: 'everyone' | 'contacts' | 'none';
    allowGroupInvites: 'everyone' | 'contacts' | 'none';
  };

  @Column({ type: 'jsonb', default: {} })
  securitySettings: {
    sessionTimeout: number;
    rememberMeDuration: number;
    require2faForLogin: boolean;
    require2faForPayment: boolean;
    loginAlerts: boolean;
    deviceApproval: boolean;
  };

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
