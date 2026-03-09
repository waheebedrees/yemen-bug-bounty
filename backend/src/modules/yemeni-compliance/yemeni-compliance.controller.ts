// import {
//   Controller,
//   Get,
//   Post,
//   Put,
//   Delete,
//   Body,
//   Param,
//   Query,
//   UseGuards,
//   Req,
// } from '@nestjs/common';
// import { Request } from 'express';
// import { YemeniComplianceService } from './yemeni-compliance.service';
// import { AuthGuard } from '../auth/auth.guard';
// import { PermissionsGuard } from '../auth/permissions.guard';
// import { RequirePermissions } from '../auth/permissions.decorator';
// import {
//   VerifyAcademicRequest,
//   VerifyBankingRequest,
//   VerifyNationalIdRequest,
//   ApproveResearcherRequest,
//   ApproveBountyComplianceRequest,
//   RejectBountyComplianceRequest,
//   ReviewReportRequest,
//   GenerateRegulatoryReportRequest,
//   AddHolidayRequest,
//   PaginationParams,
// } from './dto';

// @Controller('yemeni-compliance')
// @UseGuards(AuthGuard, PermissionsGuard)
// export class YemeniComplianceController {
//   constructor(private readonly complianceService: YemeniComplianceService) {}

//   // ========== Researcher Verification ==========

//   @Get('researchers/pending')
//   @RequirePermissions('yemeni:list_pending')
//   async listPendingResearchers(@Query() params: PaginationParams) {
//     return this.complianceService.listPendingResearchers(params);
//   }

//   @Get('researchers/:userId')
//   @RequirePermissions('yemeni:view')
//   async getResearcherCompliance(@Param('userId') userId: string) {
//     return this.complianceService.getResearcherCompliance(userId);
//   }

//   @Post('researchers/:userId/academic')
//   @RequirePermissions('yemeni:verify')
//   async verifyAcademic(
//     @Param('userId') userId: string,
//     @Body() data: VerifyAcademicRequest,
//     @Req() req: Request,
//   ) {
//     // Add IP and user agent from request
//     data.ipAddress = req.ip;
//     data.userAgent = req.headers['user-agent'];
//     return this.complianceService.verifyAcademic(userId, data);
//   }

//   @Post('researchers/:userId/banking')
//   @RequirePermissions('yemeni:verify')
//   async verifyBanking(
//     @Param('userId') userId: string,
//     @Body() data: VerifyBankingRequest,
//   ) {
//     return this.complianceService.verifyBanking(userId, data);
//   }

//   @Post('researchers/:userId/national-id')
//   @RequirePermissions('yemeni:verify')
//   async verifyNationalId(
//     @Param('userId') userId: string,
//     @Body() data: VerifyNationalIdRequest,
//   ) {
//     return this.complianceService.verifyNationalId(userId, data);
//   }

//   @Post('researchers/:userId/approve')
//   @RequirePermissions('yemeni:approve')
//   async approveResearcher(
//     @Param('userId') userId: string,
//     @Body() data: ApproveResearcherRequest,
//     @Req() req: Request,
//   ) {
//     data.approverId = req.user.id;
//     return this.complianceService.approveResearcher(userId, data);
//   }

//   // ========== Bounty Compliance ==========

//   @Get('bounties/pending')
//   @RequirePermissions('yemeni:list_pending_bounties')
//   async listPendingBounties(@Query() params: PaginationParams) {
//     return this.complianceService.listPendingBounties(params);
//   }

//   @Post('bounties/:bountyId/approve')
//   @RequirePermissions('yemeni:approve_bounty')
//   async approveBountyCompliance(
//     @Param('bountyId') bountyId: string,
//     @Body() data: ApproveBountyComplianceRequest,
//   ) {
//     return this.complianceService.approveBountyCompliance(bountyId, data);
//   }

//   @Post('bounties/:bountyId/reject')
//   @RequirePermissions('yemeni:reject_bounty')
//   async rejectBountyCompliance(
//     @Param('bountyId') bountyId: string,
//     @Body() data: RejectBountyComplianceRequest,
//   ) {
//     return this.complianceService.rejectBountyCompliance(bountyId, data);
//   }

//   // ========== Flagged Reports ==========

//   @Get('reports/flagged')
//   @RequirePermissions('yemeni:list_flagged_reports')
//   async listFlaggedReports(@Query() params: PaginationParams) {
//     return this.complianceService.listFlaggedReports(params);
//   }

//   @Post('reports/:reportId/review')
//   @RequirePermissions('yemeni:review_report')
//   async reviewReport(
//     @Param('reportId') reportId: string,
//     @Body() data: ReviewReportRequest,
//   ) {
//     return this.complianceService.reviewReport(reportId, data);
//   }

//   // ========== Regulatory Reports ==========

//   @Post('reports/generate')
//   @RequirePermissions('yemeni:generate_report')
//   async generateRegulatoryReport(
//     @Body() data: GenerateRegulatoryReportRequest,
//     @Req() req: Request,
//   ) {
//     data.userId = req.user.id;
//     return this.complianceService.generateRegulatoryReport(data);
//   }

//   @Get('reports')
//   @RequirePermissions('yemeni:list_reports')
//   async listRegulatoryReports(
//     @Query() params: PaginationParams & { type?: string; year?: number },
//   ) {
//     return this.complianceService.listRegulatoryReports(params);
//   }

//   @Get('reports/:id/download')
//   @RequirePermissions('yemeni:download_report')
//   async downloadRegulatoryReport(@Param('id') id: string) {
//     return this.complianceService.downloadRegulatoryReport(id);
//   }

//   // ========== Reference Data ==========

//   @Get('holidays')
//   async getHolidays(@Query('year') year?: number) {
//     return this.complianceService.getHolidays(year);
//   }

//   @Post('holidays')
//   @RequirePermissions('yemeni:manage_holidays')
//   async addHoliday(@Body() data: AddHolidayRequest) {
//     return this.complianceService.addHoliday(data);
//   }

//   @Get('banks')
//   async getBanks() {
//     return this.complianceService.getBanks();
//   }

//   @Get('universities')
//   async getUniversities(
//     @Query('governorate') governorate?: string,
//     @Query('type') type?: string,
//   ) {
//     return this.complianceService.getUniversities({ governorate, type });
//   }
// }