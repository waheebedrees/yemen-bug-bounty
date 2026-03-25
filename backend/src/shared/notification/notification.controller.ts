import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse as SwaggerResponse,
  ApiBearerAuth,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';
import { NotificationService } from './notification.service';
import {
  SendEmailRequest,
  SendSmsRequest,
  SendPushRequest,
  SendInAppRequest,
  SendWebhookRequest,
  ListNotificationsParams,
  CreateNotificationTemplateRequest,
  UpdateNotificationTemplateRequest,
  BulkMarkReadRequest,
} from 'src/common/dto/dto';
import { NotificationChannel, NotificationStatus } from 'src/common/enums';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { PermissionGuard } from 'src/common/guards/permissions.guard';
import { ApiResponse } from 'src/common/interfaces/responses';
import { RequirePermission } from 'src/common/decorators/require-permission.decorator';
import { PermissionCode } from 'src/common/constants';

@ApiTags('notifications')
@ApiBearerAuth()
@Controller('notifications')
@UseGuards(AuthGuard, PermissionGuard)
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  // ========== Send Methods (unchanged) ==========
  @Post('email')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Send an email notification' })
  @SwaggerResponse({ status: 200, description: 'Email queued successfully' })
  @SwaggerResponse({ status: 400, description: 'Invalid request' })
  @SwaggerResponse({ status: 404, description: 'Template not found' })
  @RequirePermission(PermissionCode.NOTIFICATION_SEND)
  async sendEmail(@Body() data: SendEmailRequest, @Req() req: any) {
    if (!data.userId && req.user) {
      data.userId = req.user.id;
    }
    return this.notificationService.sendEmail(data);
  }

  @Post('sms')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Send an SMS notification' })
  @SwaggerResponse({ status: 200, description: 'SMS queued successfully' })
  @SwaggerResponse({ status: 400, description: 'Invalid request' })
  @RequirePermission(PermissionCode.NOTIFICATION_SEND)
  async sendSms(@Body() data: SendSmsRequest, @Req() req: any) {
    if (!data.userId && req.user) {
      data.userId = req.user.id;
    }
    return this.notificationService.sendSms(data);
  }

  @Post('push')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Send a push notification' })
  @SwaggerResponse({
    status: 200,
    description: 'Push notification queued successfully',
  })
  @SwaggerResponse({ status: 400, description: 'Invalid request' })
  @RequirePermission(PermissionCode.NOTIFICATION_SEND)
  async sendPush(@Body() data: SendPushRequest, @Req() req: any) {
    if (!data.userId && req.user) {
      data.userId = req.user.id;
    }
    return this.notificationService.sendPush(data);
  }

  @Post('in-app')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Send an in-app notification' })
  @SwaggerResponse({
    status: 200,
    description: 'In-app notification sent successfully',
  })
  @SwaggerResponse({ status: 400, description: 'Invalid request' })
  @RequirePermission(PermissionCode.NOTIFICATION_SEND)
  async sendInApp(@Body() data: SendInAppRequest, @Req() req: any) {
    if (!data.userId && req.user) {
      data.userId = req.user.id;
    }
    return this.notificationService.sendInApp(data);
  }

  @Post('webhook')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Send a webhook notification' })
  @SwaggerResponse({ status: 200, description: 'Webhook queued successfully' })
  @SwaggerResponse({ status: 400, description: 'Invalid request' })
  @RequirePermission(PermissionCode.NOTIFICATION_SEND)
  async sendWebhook(@Body() data: SendWebhookRequest) {
    return this.notificationService.sendWebhook(data);
  }

  // ========== User's Own Notifications (Static Routes First) ==========
  @Get('me')
  @ApiOperation({ summary: "Get current user's notifications" })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'unreadOnly', required: false, type: Boolean })
  @ApiQuery({
    name: 'status',
    required: false,
    enum: NotificationStatus,
    isArray: true,
  })
  @SwaggerResponse({
    status: 200,
    description: 'Notifications retrieved successfully',
  })
  async getMyNotifications(
    @Query() params: ListNotificationsParams,
    @Req() req: any,
  ) {
    params.userId = req.user.id;
    return this.notificationService.listNotifications(params);
  }

  @Get('me/unread/count')
  @ApiOperation({
    summary: 'Get count of unread notifications for current user',
  })
  @SwaggerResponse({
    status: 200,
    description: 'Unread count retrieved successfully',
  })
  async getUnreadCount(@Req() req: any) {
    const result = await this.notificationService.listNotifications({
      userId: req.user.id,
      status: [NotificationStatus.SENT, NotificationStatus.DELIVERED],
    });
    return ApiResponse.success({
      unreadCount: result.data?.notifications?.length || 0,
    });
  }

  @Patch('me/read-all')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Mark all current user's notifications as read" })
  @SwaggerResponse({
    status: 200,
    description: 'All notifications marked as read',
  })
  async markAllAsRead(@Req() req: any) {
    const result = await this.notificationService.markAllAsRead(req.user.id);
    return ApiResponse.success({
      message: `${result.data?.count || 0} notifications marked as read`,
    });
  }

  @Patch('me/read')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Mark specific notifications as read' })
  @SwaggerResponse({ status: 200, description: 'Notifications marked as read' })
  async markNotificationsAsRead(
    @Body() data: BulkMarkReadRequest,
    @Req() req: any,
  ) {
    // Call the service method to bulk mark as read with ownership verification
    const result = await this.notificationService.markBulkAsRead(
      data.notificationIds,
      req.user.id,
    );
    return ApiResponse.success({
      message: `${result.data?.count || 0} notifications marked as read`,
    });
  }

  // ========== Template Management (Static Routes Before :id) ==========
  @Get('templates')
  @ApiOperation({ summary: 'List all notification templates' })
  @SwaggerResponse({
    status: 200,
    description: 'Templates retrieved successfully',
  })
  @RequirePermission(PermissionCode.NOTIFICATION_TEMPLATE_LIST)
  async listTemplates() {
    return this.notificationService.listTemplates();
  }

  @Get('templates/:key')
  @ApiOperation({ summary: 'Get notification template by key' })
  @ApiParam({ name: 'key', description: 'Template key' })
  @SwaggerResponse({
    status: 200,
    description: 'Template retrieved successfully',
  })
  @SwaggerResponse({ status: 404, description: 'Template not found' })
  @RequirePermission(PermissionCode.NOTIFICATION_TEMPLATE_READ)
  async getTemplate(@Param('key') key: string) {
    return this.notificationService.getTemplate(key);
  }

  @Post('templates')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new notification template' })
  @SwaggerResponse({
    status: 201,
    description: 'Template created successfully',
  })
  @SwaggerResponse({ status: 400, description: 'Duplicate template key' })
  @RequirePermission(PermissionCode.NOTIFICATION_TEMPLATE_CREATE)
  async createTemplate(@Body() data: CreateNotificationTemplateRequest) {
    return this.notificationService.createTemplate(data);
  }

  @Patch('templates/:key')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update an existing notification template' })
  @ApiParam({ name: 'key', description: 'Template key' })
  @SwaggerResponse({
    status: 200,
    description: 'Template updated successfully',
  })
  @SwaggerResponse({ status: 404, description: 'Template not found' })
  @RequirePermission(PermissionCode.NOTIFICATION_TEMPLATE_UPDATE)
  async updateTemplate(
    @Param('key') key: string,
    @Body() data: UpdateNotificationTemplateRequest,
  ) {
    return this.notificationService.updateTemplate(key, data);
  }

  @Delete('templates/:key')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete a notification template' })
  @ApiParam({ name: 'key', description: 'Template key' })
  @SwaggerResponse({
    status: 200,
    description: 'Template deleted successfully',
  })
  @SwaggerResponse({ status: 404, description: 'Template not found' })
  @RequirePermission(PermissionCode.NOTIFICATION_TEMPLATE_DELETE)
  async deleteTemplate(@Param('key') key: string) {
    return this.notificationService.deleteTemplate(key);
  }

  // ========== Dynamic Routes (must come after all static routes) ==========
  @Get()
  @ApiOperation({ summary: 'List notifications with filters' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'userId', required: false, type: String })
  @ApiQuery({
    name: 'channels',
    required: false,
    enum: NotificationChannel,
    isArray: true,
  })
  @ApiQuery({ name: 'status', required: false, type: [String] })
  @ApiQuery({ name: 'fromDate', required: false, type: String })
  @ApiQuery({ name: 'toDate', required: false, type: String })
  @SwaggerResponse({
    status: 200,
    description: 'Notifications retrieved successfully',
  })
  @RequirePermission(PermissionCode.NOTIFICATION_LIST)
  async listNotifications(
    @Query() params: ListNotificationsParams,
    @Req() req: any,
  ) {
    const roleCodes = req.user.roles
      .map((ur) => ur.role?.roleCode)
      .filter(Boolean);
    const isAdmin = roleCodes.includes('PLATFORM_ADMIN');
    // const isAdmin = req.user?.roles?.includes('PLATFORM_ADMIN');
    const YEMENI_RESEARCHER = roleCodes.includes('YEMENI_RESEARCHER');
    console.log(req.user);
    console.log(req.user.roles);
    console.log('isAdmin', isAdmin);
    console.log('YEMENI_RESEARCHER', YEMENI_RESEARCHER);

    if (!isAdmin && !params.userId) {
      params.userId = req.user.id;
    }
    return this.notificationService.listNotifications(params);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get notification by ID' })
  @ApiParam({ name: 'id', description: 'Notification ID' })
  @SwaggerResponse({
    status: 200,
    description: 'Notification retrieved successfully',
  })
  @SwaggerResponse({ status: 404, description: 'Notification not found' })
  @RequirePermission(PermissionCode.NOTIFICATION_READ)
  async getNotification(@Param('id') id: string, @Req() req: any) {
    const notification = await this.notificationService.getNotification(id);
    const isAdmin = req.user?.roles?.includes('PLATFORM_ADMIN');

    if (!isAdmin && notification.data?.userId !== req.user.id) {
      return ApiResponse.error(
        'FORBIDDEN',
        'You do not have access to this notification',
      );
    }

    return notification;
  }

  @Post(':id/retry')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Retry a failed notification' })
  @ApiParam({ name: 'id', description: 'Notification ID' })
  @SwaggerResponse({
    status: 200,
    description: 'Notification queued for retry',
  })
  @SwaggerResponse({ status: 404, description: 'Notification not found' })
  @SwaggerResponse({
    status: 400,
    description: 'Notification not in failed state',
  })
  @RequirePermission(PermissionCode.NOTIFICATION_RETRY)
  async retryNotification(@Param('id') id: string) {
    return this.notificationService.retryNotification(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete a notification' })
  @ApiParam({ name: 'id', description: 'Notification ID' })
  @SwaggerResponse({
    status: 200,
    description: 'Notification deleted successfully',
  })
  @SwaggerResponse({ status: 404, description: 'Notification not found' })
  @RequirePermission(PermissionCode.NOTIFICATION_DELETE)
  async deleteNotification(@Param('id') id: string, @Req() req: any) {
    const notification = await this.notificationService.getNotification(id);
    const isAdmin = req.user?.roles?.includes('PLATFORM_ADMIN');

    if (!isAdmin && notification.data?.userId !== req.user.id) {
      return ApiResponse.error(
        'FORBIDDEN',
        'You do not have permission to delete this notification',
      );
    }

    return this.notificationService.deleteNotification(id);
  }
}
