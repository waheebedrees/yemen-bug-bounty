
import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Query,
  Param,
  UseGuards,
  Req,
  Put,
  UploadedFile,
  UseInterceptors,
  Logger,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Request, Response } from 'express';
import { CompleteUploadRequest, InitiateUploadRequest, ListFilesParams } from '../../common/dto/dto';
import { FileUploadService } from './file-upload.service';

// import { AuthGuard } from '../auth/auth.guard'; // adjust
// import { PermissionsGuard } from '../auth/permissions.guard';
// import { RequirePermissions } from '../auth/permissions.decorator';

import { RequirePermission } from 'src/common/decorators/require-permission.decorator';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { AuthGuard } from 'src/common/guards/auth.guard';

// FILE_STORAGE_PROVIDER=s3 # or local
// S3_BUCKET=your-bucket
// S3_REGION=us-east-1
// AWS_ACCESS_KEY_ID=your-key
// AWS_SECRET_ACCESS_KEY=your-secret
// FILE_BASE_URL=http://localhost:3000/files # for local downloads

@Controller('files')
@UseGuards(AuthGuard, PermissionsGuard)
export class FileUploadController {
  constructor(private readonly fileService: FileUploadService) {}

  @Post('initiate')
  // @RequirePermission('file:upload')
  async initiateUpload(@Body() data: InitiateUploadRequest, @Req() req: Request) {
    return this.fileService.initiateUpload(data, req.user.id);
  }

  @Post('complete')
  // @RequirePermissions('file:upload')
  async completeUpload(@Body() data: CompleteUploadRequest, @Req() req: Request) {
    return this.fileService.completeUpload(data, req.user.id);
  }

  @Get(':id')
  // @RequirePermissions('file:read')
  async getFile(@Param('id') id: string, @Req() req: Request) {
    return this.fileService.getFile(id, req.user.id);
  }

  @Delete(':id')
  // @RequirePermissions('file:delete')
  async deleteFile(@Param('id') id: string, @Req() req: Request) {
    return this.fileService.deleteFile(id, req.user.id);
  }

  @Get()
  // @RequirePermissions('file:list')
  async listFiles(@Query() params: ListFilesParams, @Req() req: Request) {
    return this.fileService.listFiles(params, req.user.id);
  }

  @Post(':id/scan')
  // @RequirePermissions('file:scan')
  async scanFile(@Param('id') id: string) {
    return this.fileService.scanFile(id);
  }

  // Local upload endpoint (if using local storage)
  @Put('upload/:id')
  @UseInterceptors(FileInterceptor('file'))
  async localUpload(
    @Param('id') id: string,
    @Query('token') token: string,
    // @UploadedFile() file: Express.Multer.File,
  ) {
    // Validate token (should contain fileId and userId)
    // This is a simplified example; implement proper token validation.
    // Then save file to disk and call completeUpload.
    // Return response.
  }
}



