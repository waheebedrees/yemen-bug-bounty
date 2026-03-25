// src/modules/bounty/mappers/bounty.mapper.ts
import { Injectable } from '@nestjs/common';
import { BaseMapper } from '../../../common/mappers/base.mapper';
import { Bounty, PaymentTransaction } from '../../../database/entities';
import {
  BountySummary,
  BountyDetail,
  PaymentTransaction as PaymentTransactionDto,
} from '../../../common/interfaces/responses';

@Injectable()
export class BountyMapper extends BaseMapper<Bounty, BountySummary> {
  async toDto(bounty: Bounty): Promise<BountySummary> {
    return {
      id: bounty.id,
      reportId: bounty.reportId,
      baseAmount: bounty.baseAmount,
      bonusAmount: bounty.bonusAmount,
      totalAmount: bounty.totalAmount,
      currency: bounty.currency,
      yemeniRialAmount: bounty.yemeniRialAmount,
      status: bounty.bountyStatus,
      approvedAt: bounty.approvedAt?.toISOString(),
      paidAt: bounty.paidAt?.toISOString(),
      paymentMethod: bounty.paymentMethod,
    };
  }

  async toDetail(
    bounty: Bounty,
    payments: PaymentTransaction[],
  ): Promise<BountyDetail> {
    const summary = await this.toDto(bounty);

    return {
      ...summary,
      approvedBy: bounty.approver
        ? {
            id: bounty.approver.id,
            username: bounty.approver.username,
          }
        : undefined,
      approvalNotes: bounty.approvalNotes,
      yemeniComplianceApproved: bounty.yemeniComplianceApproved,
      // yemeniComplianceOfficer: bounty.yemeniComplianceOfficerId ? {
      //   id: bounty.yemeniComplianceOfficerId,
      //   username: bounty.yemeniComplianceOfficer.username,
      // } : undefined,
      yemeniComplianceNotes: bounty.yemeniComplianceNotes,
      rejectedBy: bounty.rejecter
        ? {
            id: bounty.rejecter.id,
            username: bounty.rejecter.username,
          }
        : undefined,
      rejectionReason: bounty.rejectionReason,
      paidBy: bounty.payer
        ? {
            id: bounty.payer.id,
            username: bounty.payer.username,
          }
        : undefined,
      paymentReference: bounty.paymentReference,
      transactionId: bounty.transactionId,
      paymentProofUrl: bounty.paymentProofUrl,
      payments: payments.map((p) => this.toPaymentDto(p)),
    };
  }

  toPaymentDto(payment: PaymentTransaction): PaymentTransactionDto {
    return {
      id: payment.id,
      amount: payment.amount,
      currency: payment.currency,
      yemeniRialAmount: payment.yemeniRialAmount,
      exchangeRate: payment.exchangeRate,
      method: payment.provider,
      provider: payment.provider,
      status: payment.status,
      reference: payment.reference,
      transactionId: payment.providerTransactionId,
      processedAt: payment.processedAt?.toISOString(),
      notes: payment.notes,
    };
  }
}
