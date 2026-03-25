// src/modules/notification/mappers/notification.mapper.ts
import { Injectable } from '@nestjs/common';
import { BaseMapper } from '../../../common/mappers/base.mapper';
import {
  NotificationMessageEntity,
  NotificationTemplateEntity,
} from '../../../database/entities';
import {
  NotificationMessage,
  NotificationTemplate,
  // NotificationListItem
} from '../../../common/interfaces/responses';

@Injectable()
export class NotificationMapper extends BaseMapper<
  NotificationMessageEntity,
  NotificationMessage
> {
  async toDto(
    notification: NotificationMessageEntity,
  ): Promise<NotificationMessage> {
    return {
      id: notification.id,
      userId: notification.userId,
      channel: notification.channel,
      status: notification.status,
      recipient: notification.recipient,
      htmlContent: notification.htmlContent,
      subject: notification.subject,
      content: notification.content,
      sentAt: notification.sentAt?.toISOString(),
      deliveredAt: notification.deliveredAt?.toISOString(),
      openedAt: notification.openedAt?.toISOString(),
      data: notification.data,
      providerMessageId: notification.providerMessageId,
      retryCount: notification.retryCount,
      error: notification.error,
      metadata: notification.metadata,
      createdAt: notification.createdAt.toISOString(),
    };
  }

  // async toListItem(notification: NotificationMessageEntity): Promise<NotificationListItem> {
  //   return {
  //     id: notification.id,
  //     title: notification.subject || 'Notification',
  //     preview: notification.content?.substring(0, 100),
  //     channel: notification.channel,
  //     status: notification.status,
  //     isRead: notification.status === 'OPENED',
  //     createdAt: notification.createdAt.toISOString(),
  //   };
  // }

  toTemplateDto(template: NotificationTemplateEntity): NotificationTemplate {
    return {
      id: template.id,
      templateKey: template.templateKey,
      templateName: template.templateName,
      templateNameArabic: template.templateNameArabic,
      description: template.description,
      descriptionArabic: template.descriptionArabic,
      subjectTemplate: template.subjectTemplate,
      subjectTemplateArabic: template.subjectTemplateArabic,
      bodyTemplate: template.bodyTemplate,
      bodyTemplateArabic: template.bodyTemplateArabic,
      bodyHtmlTemplate: template.bodyHtmlTemplate,
      bodyHtmlTemplateArabic: template.bodyHtmlTemplateArabic,
      channels: template.channels,
      category: template.category,
      isActive: template.isActive,
      version: template.version,
      createdAt: template.createdAt.toISOString(),
      updatedAt: template.updatedAt.toISOString(),
    };
  }
}
