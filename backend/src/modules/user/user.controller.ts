import {
  Controller,
  Get,
  Patch,
  Delete,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { UserService } from './user.service';
import {
  UpdateProfileRequest,
  PaginationParams,
  UpdateNotificationSettingsRequest,
  AddPaymentMethodRequest,
  RequestPhoneVerificationRequest,
  ConfirmPhoneVerificationRequest,
  ListUsersParams,
} from 'src/common/dto/dto';

import { PermissionGuard } from 'src/common/guards/permissions.guard';
import { RequirePermission } from 'src/common/decorators/require-permission.decorator';
import { PermissionCode } from 'src/common/constants';
import { FileInterceptor } from '@nestjs/platform-express';

@Controller('users')
@UseGuards(AuthGuard)
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('me')
  async getCurrentUser(@Req() req: any) {
    return this.userService.getCurrentUser(req.user.id);
  }

  @Patch('me')
  async updateProfile(@Req() req: any, @Body() data: UpdateProfileRequest) {
    return this.userService.updateProfile(req.user.id, data);
  }

  @Post('me/avatar')
  @UseInterceptors(FileInterceptor('file'))
  async uploadAvatar(
    @Req() req: any,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.userService.uploadAvatar(req.user.id, file);
  }

  @Delete('me/avatar')
  async deleteAvatar(@Req() req: any) {
    return this.userService.deleteAvatar(req.user.id);
  }

  @Get('me/notifications')
  async getNotifications(
    @Req() req: any,
    @Query() params: PaginationParams & { unreadOnly?: boolean },
  ) {
    return this.userService.getNotifications(req.user.id, params);
  }

  @Post('me/notifications/:id/read')
  async markNotificationRead(@Req() req: any, @Param('id') id: string) {
    return this.userService.markNotificationRead(req.user.id, id);
  }

  @Post('me/notifications/read-all')
  async markAllNotificationsRead(@Req() req: any) {
    return this.userService.markAllNotificationsRead(req.user.id);
  }

  @Get('me/notification-settings')
  async getNotificationSettings(@Req() req: any) {
    return this.userService.getNotificationSettings(req.user.id);
  }

  @Patch('me/notification-settings')
  async updateNotificationSettings(
    @Req() req: any,
    @Body() data: UpdateNotificationSettingsRequest,
  ) {
    return this.userService.updateNotificationSettings(req.user.id, data);
  }

  @Get('me/payment-methods')
  async getPaymentMethods(@Req() req: any) {
    return this.userService.getPaymentMethods(req.user.id);
  }

  @Post('me/payment-methods')
  async addPaymentMethod(
    @Req() req: any,
    @Body() data: AddPaymentMethodRequest,
  ) {
    return this.userService.addPaymentMethod(req.user.id, data);
  }

  @Post('me/payment-methods/:id/default')
  async setDefaultPaymentMethod(@Req() req: any, @Param('id') id: string) {
    return this.userService.setDefaultPaymentMethod(req.user.id, id);
  }

  @Delete('me/payment-methods/:id')
  async deletePaymentMethod(@Req() req: any, @Param('id') id: string) {
    return this.userService.deletePaymentMethod(req.user.id, id);
  }

  @Get('me/stats')
  async getUserStats(@Req() req: any) {
    return this.userService.getUserStats(req.user.id);
  }

  @Get('me/activity')
  async getActivityLog(
    @Req() req: any,
    @Query() params: PaginationParams & { types?: string[] },
  ) {
    return this.userService.getActivityLog(req.user.id, params);
  }

  @Post('me/phone/request')
  async requestPhoneVerification(
    @Req() req: any,
    @Body() data: RequestPhoneVerificationRequest,
  ) {
    return this.userService.requestPhoneVerification(req.user.id, data);
  }

  @Post('me/phone/confirm')
  async confirmPhoneVerification(
    @Req() req: any,
    @Body() data: ConfirmPhoneVerificationRequest,
  ) {
    return this.userService.confirmPhoneVerification(req.user.id, data);
  }

  @Get('me/yemeni-compliance')
  async getYemeniComplianceStatus(@Req() req: any) {
    return this.userService.getYemeniComplianceStatus(req.user.id);
  }

  // Public profile
  @Get(':id')
  async getUserProfile(@Param('id') id: string) {
    return this.userService.getUserProfile(id);
  }

  // Admin endpoints
  @Get()
  @UseGuards(PermissionGuard)
  @RequirePermission(PermissionCode.USER_LIST)
  async listUsers(@Query() params: ListUsersParams) {
    return this.userService.listUsers(params);
  }
}
