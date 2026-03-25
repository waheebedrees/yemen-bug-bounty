import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  NotificationMessageEntity,
  NotificationTemplateEntity,
} from 'src/database/entities';
import { In, Repository } from 'typeorm';
import { JobService } from '../job/job.service';

import { INotificationService } from 'src/common/interfaces/interfaces';
import {
  SendEmailRequest,
  SendSmsRequest,
  SendPushRequest,
  SendInAppRequest,
  ListNotificationsParams,
  CreateNotificationTemplateRequest,
  UpdateNotificationTemplateRequest,
  SendWebhookRequest,
} from 'src/common/dto/dto';
import {
  JobType,
  NotificationChannel,
  NotificationStatus,
} from 'src/common/enums';
import {
  ApiResponse,
  NotificationMessage,
  NotificationTemplate,
} from 'src/common/interfaces/responses';

import { FirebasePushProvider } from './providers/push.provider';
import { NodemailerEmailProvider } from './providers/email.provider';
import { TwilioSmsProvider } from './providers/sms.provider';
import { AxiosWebhookProvider } from './providers/webhook.provider';
import { InAppProvider } from './providers/in-app.provider';

import { TemplateCache } from './service/templateCache';

@Injectable()
export class NotificationService implements INotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(
    @InjectRepository(NotificationTemplateEntity)
    private readonly templateRepo: Repository<NotificationTemplateEntity>,
    @InjectRepository(NotificationMessageEntity)
    private readonly messageRepo: Repository<NotificationMessageEntity>,
    private readonly jobService: JobService,
    private readonly emailProvider: NodemailerEmailProvider,
    private readonly smsProvider: TwilioSmsProvider,
    private readonly pushProvider: FirebasePushProvider,
    private readonly webhookProvider: AxiosWebhookProvider,
    private readonly inAppProvider: InAppProvider,
    private readonly templateCache: TemplateCache, // <-- new
  ) {}
  async sendEmail(
    data: SendEmailRequest,
  ): Promise<ApiResponse<NotificationMessage>> {
    let subject = data.subject;
    let text = data.text;
    let html = data.html;

    if (data.template) {
      const template = await this.templateRepo.findOne({
        where: { templateKey: data.template, isActive: true },
      });
      if (!template) {
        return ApiResponse.error(
          'TEMPLATE_NOT_FOUND',
          `Template ${data.template} not found or inactive`,
        );
      }
      const compiledSubject = this.compileTemplate(
        template.subjectTemplate,
        data.templateData,
      );
      const compiledText = this.compileTemplate(
        template.bodyTemplate,
        data.templateData,
      );
      const compiledHtml = template.bodyHtmlTemplate
        ? this.compileTemplate(template.bodyHtmlTemplate, data.templateData)
        : undefined;

      subject = compiledSubject;
      text = compiledText;
      html = compiledHtml;
    }

    const message = this.messageRepo.create({
      userId: data.userId,
      channel: NotificationChannel.EMAIL,
      recipient: data.to,
      subject,
      content: text,
      htmlContent: html,
      metadata: { template: data.template, templateData: data.templateData },
      status: NotificationStatus.PENDING,
    });
    await this.messageRepo.save(message);
    return ApiResponse.success(this.mapToDto(message));
  }

  async sendSms(
    data: SendSmsRequest,
  ): Promise<ApiResponse<NotificationMessage>> {
    const message = this.messageRepo.create({
      userId: data.userId,
      channel: NotificationChannel.SMS,
      recipient: data.to,
      content: data.message,
      metadata: data.metadata,
      status: NotificationStatus.PENDING,
    });
    await this.messageRepo.save(message);

    await this.jobService.enqueueJob({
      jobType: JobType.SEND_SMS,
      payload: {
        messageId: message.id,
        to: data.to,
        body: data.message,
      },
    });
    return ApiResponse.success(this.mapToDto(message));
  }

  async sendPush(
    data: SendPushRequest,
  ): Promise<ApiResponse<NotificationMessage>> {
    const message = this.messageRepo.create({
      userId: data.userId,
      channel: NotificationChannel.PUSH,
      recipient: data.token,
      subject: data.title,
      content: data.body,
      data: data.data,
      metadata: { imageUrl: data.imageUrl, clickAction: data.clickAction },
      status: NotificationStatus.PENDING,
    });
    await this.messageRepo.save(message);

    await this.jobService.enqueueJob({
      jobType: JobType.SEND_PUSH,
      payload: {
        messageId: message.id,
        token: data.token,
        title: data.title,
        body: data.body,
        data: data.data,
        imageUrl: data.imageUrl,
      },
    });

    return ApiResponse.success(this.mapToDto(message));
  }

  async sendInApp(
    data: SendInAppRequest,
  ): Promise<ApiResponse<NotificationMessage>> {
    const result = await this.inAppProvider.sendInApp(data);
    const message = await this.messageRepo.findOne({
      where: { id: result.messageId },
    });
    return ApiResponse.success(this.mapToDto(message!));
  }

  async sendWebhook(
    data: SendWebhookRequest,
  ): Promise<ApiResponse<NotificationMessage>> {
    const message = this.messageRepo.create({
      channel: NotificationChannel.WEBHOOK,
      recipient: data.url,
      content: JSON.stringify(data.payload),
      metadata: { headers: data.headers, secret: data.secret },
      status: NotificationStatus.PENDING,
    });
    await this.messageRepo.save(message);

    await this.jobService.enqueueJob({
      jobType: JobType.SEND_WEBHOOK,
      payload: {
        messageId: message.id,
        url: data.url,
        payload: data.payload,
        headers: data.headers,
        secret: data.secret,
      },
    });

    return ApiResponse.success(this.mapToDto(message));
  }

  // ========== Query Methods ==========
  async listNotifications(
    params: ListNotificationsParams,
  ): Promise<
    ApiResponse<{ notifications: NotificationMessage[]; total: number }>
  > {
    const {
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      userId,
      channels,
      status,
      fromDate,
      toDate,
    } = params;

    const query = this.messageRepo.createQueryBuilder('msg');

    if (userId) {
      query.andWhere('msg.userId = :userId', { userId });
    }
    if (channels?.length) {
      query.andWhere('msg.channel IN (:...channels)', { channels });
    }
    if (status?.length) {
      query.andWhere('msg.status IN (:...status)', { status });
    }
    if (fromDate) {
      query.andWhere('msg.createdAt >= :fromDate', { fromDate });
    }
    if (toDate) {
      query.andWhere('msg.createdAt <= :toDate', { toDate });
    }

    const [messages, total] = await query
      .orderBy(`msg.${sortBy}`, sortOrder.toUpperCase() as any)
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    this.logger.log('messages', messages);
    return ApiResponse.success({
      notifications: messages.map((m) => this.mapToDto(m)),
      total,
    });
  }

  async getNotification(id: string): Promise<ApiResponse<NotificationMessage>> {
    const message = await this.messageRepo.findOne({ where: { id } });
    if (!message) {
      return ApiResponse.error('NOT_FOUND', 'Notification not found');
    }
    return ApiResponse.success(this.mapToDto(message));
  }

  async retryNotification(
    id: string,
  ): Promise<ApiResponse<NotificationMessage>> {
    const message = await this.messageRepo.findOne({ where: { id } });
    if (!message) {
      return ApiResponse.error('NOT_FOUND', 'Notification not found');
    }
    if (message.status !== 'FAILED') {
      return ApiResponse.error(
        'INVALID_STATE',
        'Only failed notifications can be retried',
      );
    }

    // Reset status and re‑enqueue
    message.status = NotificationStatus.PENDING;
    message.error = null;
    message.retryCount = (message.retryCount || 0) + 1;
    await this.messageRepo.save(message);

    // Enqueue job based on channel
    const jobType = this.getJobTypeForChannel(message.channel);
    if (jobType) {
      await this.jobService.enqueueJob({
        jobType,
        payload: { messageId: message.id },
      });
    }

    return ApiResponse.success(this.mapToDto(message));
  }

  async deleteNotification(id: string): Promise<ApiResponse<void>> {
    const message = await this.messageRepo.findOne({ where: { id } });
    if (!message) {
      return ApiResponse.error('NOT_FOUND', 'Notification not found');
    }
    await this.messageRepo.remove(message);
    return ApiResponse.success(undefined);
  }
  async listTemplates(): Promise<
    ApiResponse<Array<{ name: string; channels: NotificationChannel[] }>>
  > {
    const templates = await this.templateRepo.find({
      where: { isActive: true },
      order: { templateKey: 'ASC' },
    });
    const list = templates.map((t) => ({
      name: t.templateKey,
      channels: t.channels,
    }));
    return ApiResponse.success(list);
  }

  async createTemplate(
    data: CreateNotificationTemplateRequest,
  ): Promise<ApiResponse<NotificationTemplate>> {
    const existing = await this.templateRepo.findOne({
      where: { templateKey: data.templateKey },
    });
    if (existing) {
      return ApiResponse.error(
        'DUPLICATE_KEY',
        `Template key ${data.templateKey} already exists`,
      );
    }

    const template = this.templateRepo.create(data);
    await this.templateRepo.save(template);
    return ApiResponse.success(this.mapTemplateToDto(template));
  }

  async updateTemplate(
    templateKey: string,
    data: UpdateNotificationTemplateRequest,
  ): Promise<ApiResponse<NotificationTemplate>> {
    const template = await this.templateRepo.findOne({
      where: { templateKey },
    });
    if (!template) {
      return ApiResponse.error('NOT_FOUND', 'Template not found');
    }

    // Capture old values before updating
    const oldSubject = template.subjectTemplate;
    const oldBody = template.bodyTemplate;
    const oldHtml = template.bodyHtmlTemplate;

    Object.assign(template, data);
    template.version += 1;
    await this.templateRepo.save(template);

    // Invalidate cache entries if they changed
    if (oldSubject !== template.subjectTemplate) {
      this.templateCache.invalidate(template.subjectTemplate!);
    }
    if (oldBody !== template.bodyTemplate) {
      this.templateCache.invalidate(template.bodyTemplate);
    }
    if (oldHtml !== template.bodyHtmlTemplate) {
      this.templateCache.invalidate(template.bodyHtmlTemplate!);
    }

    return ApiResponse.success(this.mapTemplateToDto(template));
  }
  async deleteTemplate(templateKey: string): Promise<ApiResponse<void>> {
    const template = await this.templateRepo.findOne({
      where: { templateKey },
    });
    if (!template) {
      return ApiResponse.error('NOT_FOUND', 'Template not found');
    }
    await this.templateRepo.remove(template);
    return ApiResponse.success(undefined);
  }

  async getTemplate(
    templateKey: string,
  ): Promise<ApiResponse<NotificationTemplate>> {
    const template = await this.templateRepo.findOne({
      where: { templateKey },
    });
    if (!template) {
      return ApiResponse.error('NOT_FOUND', 'Template not found');
    }
    return ApiResponse.success(this.mapTemplateToDto(template));
  }

  async markAsRead(
    notificationId: string,
    userId: string,
  ): Promise<ApiResponse<NotificationMessage>> {
    const notification = await this.messageRepo.findOne({
      where: { id: notificationId, userId },
    });

    if (!notification) {
      return ApiResponse.error('NOT_FOUND', 'Notification not found');
    }

    notification.status = NotificationStatus.OPENED;
    notification.openedAt = new Date();
    await this.messageRepo.save(notification);

    return ApiResponse.success(this.mapToDto(notification));
  }

  async markAllAsRead(userId: string): Promise<ApiResponse<{ count: number }>> {
    const result = await this.messageRepo.update(
      {
        userId,
        status: In([NotificationStatus.SENT, NotificationStatus.DELIVERED]),
      },
      {
        status: NotificationStatus.OPENED,
        openedAt: new Date(),
      },
    );

    return ApiResponse.success({ count: result.affected || 0 });
  }

  async markBulkAsRead(
    notificationIds: string[],
    userId: string,
  ): Promise<ApiResponse<{ count: number }>> {
    const result = await this.messageRepo.update(
      {
        id: In(notificationIds),
        userId,
        status: In([NotificationStatus.SENT, NotificationStatus.DELIVERED]),
      },
      {
        status: NotificationStatus.OPENED,
        openedAt: new Date(),
      },
    );

    return ApiResponse.success({ count: result.affected || 0 });
  }

  // ========== Internal Helpers ==========

  private compileTemplate(template: string | undefined, data?: any): string {
    if (!template) return '';
    return this.templateCache.compile(template, data);
  }

  private getJobTypeForChannel(channel: NotificationChannel): JobType | null {
    switch (channel) {
      case NotificationChannel.EMAIL:
        return JobType.SEND_EMAIL;
      case NotificationChannel.SMS:
        return JobType.SEND_SMS;
      case NotificationChannel.PUSH:
        return JobType.SEND_PUSH;
      case NotificationChannel.WEBHOOK:
        return JobType.SEND_WEBHOOK;
      default:
        return null;
    }
  }

  private mapToDto(message: NotificationMessageEntity): NotificationMessage {
    return {
      id: message.id,
      userId: message.userId,
      channel: message.channel,
      recipient: message.recipient || undefined,
      subject: message.subject,
      content: message.content,
      htmlContent: message.htmlContent,
      data: message.data,
      metadata: message.metadata,
      status: message.status,
      providerMessageId: message.providerMessageId,
      sentAt: message.sentAt?.toISOString(),
      deliveredAt: message.deliveredAt?.toISOString(),
      openedAt: message.openedAt?.toISOString(),
      error: message.error,
      retryCount: message.retryCount,
      createdAt: message.createdAt.toISOString(),
    };
  }

  private mapTemplateToDto(
    template: NotificationTemplateEntity,
  ): NotificationTemplate {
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
