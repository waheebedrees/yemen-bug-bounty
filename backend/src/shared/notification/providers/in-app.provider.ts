import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { SendInAppRequest } from 'src/common/dto/dto';
import { NotificationChannel, NotificationStatus } from 'src/common/enums';
import { NotificationMessageEntity } from 'src/database/entities';
import { Repository } from 'typeorm';

@Injectable()
export class InAppProvider {
  constructor(
    @InjectRepository(NotificationMessageEntity)
    private readonly messageRepo: Repository<NotificationMessageEntity>,
  ) {}

  async sendInApp(
    options: SendInAppRequest,
  ): Promise<{ success: boolean; messageId: string }> {
    const message = this.messageRepo.create({
      userId: options.userId,
      channel: NotificationChannel.IN_APP,
      subject: options.title,
      content: options.body,
      data: options.data,
      metadata: {
        icon: options.icon,
        actionUrl: options.actionUrl,
        expiresAt: options.expiresAt,
      },
      status: NotificationStatus.SENT, // delivered immediately
      sentAt: new Date(),
    });
    await this.messageRepo.save(message);
    // Optionally emit via WebSocket for real‑time delivery
    return { success: true, messageId: message.id };
  }
}
