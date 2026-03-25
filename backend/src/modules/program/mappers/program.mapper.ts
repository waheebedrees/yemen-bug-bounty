// src/modules/program/mappers/program.mapper.ts
import { Injectable } from '@nestjs/common';
import { BaseMapper } from '../../../common/mappers/base.mapper';
import { BountyProgram } from '../../../database/entities';
import {
  BountyProgramSummary,
  BountyProgramDetail,
  ProgramAccess as ProgramAccessDto,
} from '../../../common/interfaces/responses';

@Injectable()
export class ProgramMapper extends BaseMapper<
  BountyProgram,
  BountyProgramSummary
> {
  async toDto(program: BountyProgram): Promise<BountyProgramSummary> {
    return {
      id: program.id,
      institutionId: program.institutionId,
      institutionName: program.institution?.name,
      name: program.name,
      nameArabic: program.nameArabic,
      slug: program.slug,
      shortDescription: program.shortDescription,
      shortDescriptionArabic: program.shortDescriptionArabic,
      // logoUrl: program.institution?.logoUrl,
      programStatus: program.programStatus,
      visibility: program.visibility,
      currency: program.currency,
      // minBounty: program.minBounty,
      // maxBounty: program.maxBounty,
      totalReports: program.totalReports,
      totalBountiesPaid: program.totalBountiesPaid,
      averageSeverity: program.averageSeverity,
      acceptanceRate: program.acceptanceRate,
      createdAt: program.createdAt.toISOString(),
      startDate: program.startDate?.toISOString(),
      endDate: program.endDate?.toISOString(),
    };
  }

  async toDetail(
    program: BountyProgram,
    userPermissions?: string[],
  ): Promise<BountyProgramDetail> {
    const summary = await this.toDto(program);

    // Determine if user can see detailed scope
    const canSeeFullScope =
      userPermissions?.includes('program:review') || false;

    return {
      ...summary,
      description: program.description,
      descriptionArabic: program.descriptionArabic,
      scopeDocument: program.scopeDocument,
      scopeDocumentArabic: program.scopeDocumentArabic,
      inScopeAssets: canSeeFullScope
        ? program.inScopeAssets
        : this.maskSensitiveAssets(program.inScopeAssets),
      outOfScopeAssets: program.outOfScopeAssets,
      rulesOfEngagement: program.rulesOfEngagement,
      rulesOfEngagementArabic: program.rulesOfEngagementArabic,
      testingGuidelines: program.testingGuidelines,
      testingGuidelinesArabic: program.testingGuidelinesArabic,
      prohibitedActions: program.prohibitedActions,
      prohibitedActionsArabic: program.prohibitedActionsArabic,
      legalTerms: program.legalTerms,
      legalTermsArabic: program.legalTermsArabic,
      safeHarborPolicy: program.safeHarborPolicy,
      yemeniLawsCompliant: program.yemeniLawsCompliant,
      applicableYemeniLaws: program.applicableYemeniLaws,
      requiresYemeniResidency: program.requiresYemeniResidency,
      requireYemeniBankAccount: program.requireYemeniBankAccount,
      requireTaxDocument: program.requireTaxDocument,
      taxDocumentThresholdUsd: program.taxDocumentThresholdUsd,
      allowAnonymousReports: program.allowAnonymousReports,
      requirePgpEncryption: program.requirePgpEncryption,
      requireVpn: program.requireVpn,
      require2faForResearchers: program.require2faForResearchers,
      autoTriageEnabled: program.autoTriageEnabled,
      bountyTable: program.bountyTable,
      acceptYemeniRial: program.acceptYemeniRial,
      rialExchangeRate: program.rialExchangeRate,
      acceptedPaymentMethods: program.acceptedPaymentMethods,
      targetYemeniStudents: program.targetYemeniStudents,
      targetYemeniUniversities: program.targetYemeniUniversities,
      yemeniGovernorateTarget: program.yemeniGovernorateTarget,
      excludeYemeniHolidays: program.excludeYemeniHolidays,
      holidayGracePeriodDays: program.holidayGracePeriodDays,
      yemeniMinistryApproval: program.yemeniMinistryApproval,
      ministryApprovalReference: program.ministryApprovalReference,
    };
  }

  toAccessDto(access: any): ProgramAccessDto {
    return {
      userId: access.userId,
      username: access.user?.username,
      email: access.user?.email,
      grantedAt: access.grantedAt.toISOString(),
      grantedBy: access.grantedBy,
      expiresAt: access.expiresAt?.toISOString(),
      // accessType.: access.accessType,
    };
  }

  private maskSensitiveAssets(assets: any): any {
    if (!assets) return assets;
    // Implement logic to mask sensitive parts of assets if needed
    return assets;
  }
}
