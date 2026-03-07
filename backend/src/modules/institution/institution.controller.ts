// import {
//   Controller,
//   Get,
//   Post,
//   Put,
//   Patch,
//   Delete,
//   Body,
//   Param,
//   Query,
//   UseGuards,
//   HttpCode,
//   HttpStatus,
//   ParseUUIDPipe,
// } from '@nestjs/common';
// import {
//   ApiTags,
//   ApiBearerAuth,
//   ApiOperation,
//   ApiResponse,
//   ApiQuery,
//   ApiParam,
// } from '@nestjs/swagger';
// import { InstitutionService } from './institution.service';
// import { CreateInstitutionDto } from './dto/create-institution.dto';
// import { UpdateInstitutionDto } from './dto/update-institution.dto';
// import { InstitutionResponseDto } from './dto/institution-response.dto';
// // import { PaginationDto } from '../../common/dto/pagination.dto';
// // import { YemenInstitutionType, YemenGovernorate, InstitutionStatus } from '../../common/enums/yemen.enums';

// @ApiTags('Institutions')
// @ApiBearerAuth()
// @Controller('institutions')
// export class InstitutionController {
//   constructor(private readonly institutionService: InstitutionService) {}

//   @Post()
//   @ApiOperation({ summary: 'Create a new institution' })
//   @ApiResponse({ status: 201, type: InstitutionResponseDto })
//   async create(@Body() createDto: CreateInstitutionDto): Promise<InstitutionResponseDto> {
//     return this.institutionService.create(createDto);
//   }

//   @Get()
//   @ApiOperation({ summary: 'Get all institutions with pagination and filters' })
//   @ApiQuery({ name: 'page', required: false, type: Number })
//   @ApiQuery({ name: 'limit', required: false, type: Number })
//   @ApiQuery({ name: 'search', required: false, type: String })
//   @ApiQuery({ name: 'type', required: false, enum: YemenInstitutionType })
//   @ApiQuery({ name: 'governorate', required: false, enum: YemenGovernorate })
//   @ApiQuery({ name: 'status', required: false, enum: InstitutionStatus })
//   @ApiQuery({ name: 'hasBountyProgram', required: false, type: Boolean })
//   @ApiResponse({ status: 200, type: [InstitutionResponseDto] })
//   async findAll(@Query() pagination: PaginationDto): Promise<InstitutionResponseDto[]> {
//     return this.institutionService.findAll(pagination);
//   }

//   @Get(':id')
//   @ApiOperation({ summary: 'Get institution by ID' })
//   @ApiParam({ name: 'id', type: String })
//   @ApiResponse({ status: 200, type: InstitutionResponseDto })
//   async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<InstitutionResponseDto> {
//     return this.institutionService.findOne(id);
//   }

//   @Put(':id')
//   @ApiOperation({ summary: 'Update institution (full update)' })
//   @ApiParam({ name: 'id', type: String })
//   @ApiResponse({ status: 200, type: InstitutionResponseDto })
//   async update(
//     @Param('id', ParseUUIDPipe) id: string,
//     @Body() updateDto: UpdateInstitutionDto,
//   ): Promise<InstitutionResponseDto> {
//     return this.institutionService.update(id, updateDto);
//   }

//   @Patch(':id')
//   @ApiOperation({ summary: 'Partial update institution' })
//   @ApiParam({ name: 'id', type: String })
//   @ApiResponse({ status: 200, type: InstitutionResponseDto })
//   async partialUpdate(
//     @Param('id', ParseUUIDPipe) id: string,
//     @Body() updateDto: UpdateInstitutionDto,
//   ): Promise<InstitutionResponseDto> {
//     return this.institutionService.update(id, updateDto);
//   }

//   @Delete(':id')
//   @HttpCode(HttpStatus.NO_CONTENT)
//   @ApiOperation({ summary: 'Delete institution (soft delete)' })
//   @ApiParam({ name: 'id', type: String })
//   @ApiResponse({ status: 204, description: 'Deleted' })
//   async remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
//     return this.institutionService.remove(id);
//   }

//   @Patch(':id/verify')
//   @ApiOperation({ summary: 'Verify institution (NCA/CB)' })
//   @ApiParam({ name: 'id', type: String })
//   @ApiResponse({ status: 200, type: InstitutionResponseDto })
//   async verifyInstitution(
//     @Param('id', ParseUUIDPipe) id: string,
//     @Body('verifiedBy') verifiedBy: string,
//   ): Promise<InstitutionResponseDto> {
//     return this.institutionService.verify(id, verifiedBy);
//   }

//   @Get(':id/members')
//   @ApiOperation({ summary: 'Get all members of an institution' })
//   @ApiParam({ name: 'id', type: String })
//   @ApiResponse({ status: 200, type: [InstitutionMemberResponseDto] })
//   async getMembers(@Param('id', ParseUUIDPipe) id: string): Promise<InstitutionMemberResponseDto[]> {
//     return this.institutionService.getMembers(id);
//   }
// }
