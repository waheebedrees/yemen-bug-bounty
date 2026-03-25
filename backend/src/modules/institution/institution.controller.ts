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
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { PermissionGuard } from 'src/common/guards/permissions.guard';
import { InstitutionService } from './institution.service';
import { RequirePermission } from 'src/common/decorators/require-permission.decorator';
import { PermissionCode } from 'src/common/constants';
import { CreateInstitutionRequest } from 'src/common/dto/dto';

@Controller('institutions')
@UseGuards(AuthGuard, PermissionGuard)
export class InstitutionController {
  constructor(private readonly institutionService: InstitutionService) {}

  @Post()
  // @RequirePermission(PermissionCode.INSTITUTION_CREATE)
  async create(@Body() data: CreateInstitutionRequest, @Req() req: any) {
    return this.institutionService.createInstitution( req.user.id, data);
  }

  @Get(':id')
  @RequirePermission(PermissionCode.INSTITUTION_VIEW)
  async getOne(@Param('id') id: string) {
    return this.institutionService.getInstitution(id);
  }

}
