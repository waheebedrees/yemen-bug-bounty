// src/modules/report/mappers/report.mapper.ts
import { Injectable } from '@nestjs/common';
import { BaseMapper } from '../../../common/mappers/base.mapper';
import {
  VulnerabilityReport,
  ReportComment,
  ReportAttachment,
} from '../../../database/entities';
import {
  ReportSummary,
  ReportDetail,
  ReportComment as ReportCommentDto,
  ReportAttachment as ReportAttachmentDto,
} from '../../../common/interfaces/responses';

@Injectable()
export class ReportMapper extends BaseMapper<
  VulnerabilityReport,
  ReportSummary
> {
  async toDto(report: VulnerabilityReport): Promise<ReportSummary> {
    return {
      id: report.id,
      reportId: report.reportId,
      title: report.title,
      severity: report.customSeverity,
      status: report.status,
      createdAt: report.createdAt.toISOString(),
      updatedAt: report.updatedAt.toISOString(),
      reporter: {
        id: report.reporterId,
        username: report.reporter?.username,
        yemeniVerified: report.reporter?.yemeniVerified,
      },
      institution: {
        id: report.institutionId,
        name: report.institution?.name,
      },
      program: report.programId
        ? {
            id: report.programId,
            name: report.program?.name,
          }
        : undefined,
      bountyAmount: report.bounty?.totalAmount,
      currency: report.bounty?.currency,
      commentCount: report.commentCount,
      attachmentCount: report.attachmentCount,
      isSensitive: report.isSensitive,
      containsYemeniData: report.containsYemeniData,
      yemeniDataTypes: report.yemeniDataTypes,
    };
  }

  async toDetail(
    report: VulnerabilityReport,
    comments: ReportCommentDto[],
    attachments: ReportAttachmentDto[],
    canSeeInternal: boolean,
  ): Promise<ReportDetail> {
    const summary = await this.toDto(report);

    return {
      ...summary,
      assetType: report.assetType,
      assetUrl: report.assetUrl,
      assetIp: report.assetIp,
      assetDomain: report.assetDomain,
      assetTechnology: report.assetTechnology,
      vulnerabilityType: report.vulnerabilityType,
      cweId: report.cweId,
      cvssVector: report.cvssVector,
      cvssScore: report.cvssScore,
      cvssSeverity: report.cvssSeverity,
      impactDescription: report.impactDescription,
      attackScenario: report.attackScenario,
      businessImpact: report.businessImpact,
      technicalImpact: report.technicalImpact,
      affectedUsersCount: report.affectedUsersCount,
      stepsToReproduce: report.stepsToReproduce,
      pocDescription: report.pocDescription,
      screenshotsUrls: report.screenshotsUrls,
      videoUrl: report.videoUrl,
      suggestedFix: report.suggestedFix,
      referencesUrl: report.references,
      // triageNotes: canSeeInternal ?? undefined,
      // internalNotes: canSeeInternal ??  undefined,
      assignedTo: report.assignedTo
        ? {
            id: report.assignedTo.id,
            username: report.assignedTo.username,
          }
        : undefined,
      triagedBy: report.triagedBy
        ? {
            id: report.triagedBy.id,
            username: report.triagedBy.username,
          }
        : undefined,
      triagePriority: report.triagePriority,
      triagedAt: report.triagedAt?.toISOString(),
      resolvedAt: report.resolvedAt?.toISOString(),
      closedAt: report.closedAt?.toISOString(),
      disclosureStatus: report.disclosureStatus,
      plannedDisclosureDate: report.plannedDisclosureDate?.toISOString(),
      disclosureNotes: report.disclosureNotes,
      isDuplicate: !!report.duplicateOfReportId,
      duplicateOf: report.duplicateOfReportId,
      duplicateCount: report.duplicateCount,
      containsYemeniData: report.containsYemeniData,
      yemeniDataTypes: report.yemeniDataTypes,
      requiresYemeniApproval: report.requiresYemeniApproval,
      yemeniApproved: report.yemeniApproved,
      yemeniApprovedAt: report.yemeniApprovedAt?.toISOString(),
      comments,
      attachments,
      // bounty: report.bounty,
    };
  }

  async toCommentDto(comment: ReportComment): Promise<ReportCommentDto> {
    return {
      id: comment.id,
      userId: comment.userId,
      username: comment.user?.username,
      profileImageUrl: comment.user?.profileImageUrl ?? undefined,
      content: comment.content,
      commentType: comment.commentType,
      isSystem: comment.isSystem,
      createdAt: comment.createdAt.toISOString(),
      edited: comment.edited,
      reactions: comment.reactions,
    };
  }

  async toAttachmentDto(
    attachment: ReportAttachment,
  ): Promise<ReportAttachmentDto> {
    return {
      id: attachment.id,
      fileName: attachment.fileName,
      fileSize: attachment.fileSize,
      mimeType: attachment.mimeType,
      url: attachment.storageUrl,
      uploadedAt: attachment.createdAt.toISOString(),
      uploadedBy: {
        id: attachment.uploadedBy,
        username: attachment.uploadedBy,
      },
    };
  }
}
