/**
 * Payment Batch Get Repository
 */

import "server-only";

import { asc, eq, inArray } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { paymentBatches, paymentBatchItems } from "../../db";
import { scopedTranslation } from "../../i18n";
import { loadBillOpenSnapshots } from "../../model";
import { amountToCents, formatCentsDecimal } from "../../sepa-pain001";
import { loadPaymentRunApprovers } from "../shared/approvers";
import type {
  PaymentBatchGetResponseOutput,
  PaymentBatchGetUrlPathParams,
} from "./definition";

export class PaymentBatchGetRepository {
  static async getBatch(
    userId: string,
    urlPathParams: PaymentBatchGetUrlPathParams,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<PaymentBatchGetResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      const [batch] = await db
        .select()
        .from(paymentBatches)
        .where(eq(paymentBatches.id, urlPathParams.batchId))
        .limit(1);

      if (!batch) {
        return fail({
          message: t("errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      const authResult = await CompanyAuthRepository.requireMember(
        userId,
        batch.companyId,
        null,
        logger,
        locale,
      );
      if (!authResult.success) {
        return authResult;
      }

      const [company] = await db
        .select({ name: companies.name })
        .from(companies)
        .where(eq(companies.id, batch.companyId))
        .limit(1);

      const items = await db
        .select()
        .from(paymentBatchItems)
        .where(eq(paymentBatchItems.batchId, batch.id))
        .orderBy(asc(paymentBatchItems.createdAt), asc(paymentBatchItems.id));

      const currentBalances = await db.transaction((tx) =>
        loadBillOpenSnapshots(
          tx,
          batch.companyId,
          items.map((item) => item.billId),
        ),
      );
      const currentOpenAmount = (billId: string): string | null => {
        const snapshot = currentBalances.get(billId);
        return snapshot ? formatCentsDecimal(snapshot.openCents) : null;
      };

      const userIds = [
        batch.preparedByUserId,
        ...(batch.approvedByUserId ? [batch.approvedByUserId] : []),
        ...(batch.exportedByUserId ? [batch.exportedByUserId] : []),
      ];
      const userRows =
        userIds.length > 0
          ? await db
              .select({ id: users.id, email: users.email })
              .from(users)
              .where(inArray(users.id, [...new Set(userIds)]))
          : [];
      const emailsById = new Map(userRows.map((u) => [u.id, u.email]));

      const callerRole = authResult.data.role;
      const isCompanyAdmin =
        callerRole === CompanyMemberRole.ADMIN ||
        callerRole === CompanyMemberRole.OWNER;
      const isAccountantOrHigher =
        isCompanyAdmin || callerRole === CompanyMemberRole.ACCOUNTANT;

      const isPendingApproval = batch.status === "PENDING_APPROVAL";
      const isMaker = userId === batch.preparedByUserId;
      const approvers = isPendingApproval
        ? await loadPaymentRunApprovers(
            db,
            batch.companyId,
            batch.preparedByUserId,
          )
        : null;
      const isSoleApprover = isMaker && approvers?.makerIsSoleApprover === true;
      const isMakerSelfApprovalBlocked =
        isAccountantOrHigher && isPendingApproval && isMaker && !isSoleApprover;
      const canApprove =
        isCompanyAdmin && isPendingApproval && (!isMaker || isSoleApprover);
      const canCancel =
        (isCompanyAdmin || (isMaker && isAccountantOrHigher)) &&
        (isPendingApproval || batch.status === "DRAFT");
      const canExport =
        isAccountantOrHigher &&
        (batch.status === "APPROVED" || batch.status === "EXPORTED");

      const canCreateAgain =
        isAccountantOrHigher &&
        batch.status === "CANCELLED" &&
        items.some(
          (item) => (currentBalances.get(item.billId)?.openCents ?? 0) > 0,
        );

      return success({
        id: batch.id,
        companyId: batch.companyId,
        companyName: company?.name ?? "",
        batchNumber: batch.batchNumber,
        status: batch.status,
        currency: batch.currency,
        debtorName: batch.debtorName,
        debtorIban: batch.debtorIban,
        debtorBic: batch.debtorBic,
        requestedExecutionDate: batch.requestedExecutionDate,
        itemCount: batch.itemCount,
        controlSum: formatCentsDecimal(amountToCents(batch.controlSum)),
        preparedByUserId: batch.preparedByUserId,
        preparedByEmail: emailsById.get(batch.preparedByUserId) ?? null,
        approvedByUserId: batch.approvedByUserId,
        approvedByEmail: batch.approvedByUserId
          ? (emailsById.get(batch.approvedByUserId) ?? null)
          : null,
        approvedAt: batch.approvedAt,
        approvalNote: batch.approvalNote,
        exportedByUserId: batch.exportedByUserId,
        exportedByEmail: batch.exportedByUserId
          ? (emailsById.get(batch.exportedByUserId) ?? null)
          : null,
        exportedAt: batch.exportedAt,
        exportSha256: batch.exportSha256,
        revision: batch.revision,
        createdAt: batch.createdAt,
        canApprove,
        isMakerSelfApprovalBlocked,
        isSoleApprover,
        canCancel,
        approverNames: approvers?.others.map(({ name }) => name) ?? [],
        canExport,
        canCreateAgain,
        items: items.map((item) => ({
          id: item.id,
          billId: item.billId,
          supplierName: item.supplierName,
          billNumber: item.billNumber,
          creditorIban: item.creditorIban,
          creditorBic: item.creditorBic,
          remittanceInfo: item.remittanceInfo,
          endToEndId: item.endToEndId,
          amount: formatCentsDecimal(amountToCents(item.amount)),
          currency: item.currency,
          currentOpenAmount: currentOpenAmount(item.billId),
          billOpenAmountAtPrep: formatCentsDecimal(
            amountToCents(item.billOpenAmountAtPrep),
          ),
        })),
      });
    } catch (error) {
      logger.error("Failed to fetch payment batch", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
