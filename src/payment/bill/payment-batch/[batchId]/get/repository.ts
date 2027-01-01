/**
 * Payment Batch Get Repository
 */

import "server-only";

import { eq, inArray } from "drizzle-orm";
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

import { todayIso } from "../../../payment-plan/shared/load-plan";
import { findConfirmedShared } from "../../check-payments";
import { paymentBatches } from "../../db";
import { isOpenPaymentRun } from "../../enum";
import { scopedTranslation } from "../../i18n";
import type { BillOpenSnapshot } from "../../model";
import { isPayDayOver } from "../../problems";
import { amountToCents, formatCentsDecimal } from "../../sepa-pain001";
import { loadPaymentRunApprovers } from "../shared/approvers";
import { checkRun } from "../shared/check-run";
import type {
  PaymentBatchGetResponseOutput,
  PaymentBatchGetUrlPathParams,
} from "./definition";

/** The day the last of these bills was paid. */
function lastPaidAt(bills: Iterable<BillOpenSnapshot>): Date | null {
  return [...bills].reduce<Date | null>(
    (last, { paidAt }) => (paidAt && (!last || paidAt > last) ? paidAt : last),
    null,
  );
}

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

      const { items, bills, problems, stage, sharedAccounts } =
        await db.transaction(async (tx) => {
          const checked = await checkRun(tx, batch);
          return {
            ...checked,
            sharedAccounts: await findConfirmedShared(
              tx,
              batch.companyId,
              checked.items,
            ),
          };
        });
      const userIds = [
        batch.preparedByUserId,
        ...(batch.approvedByUserId ? [batch.approvedByUserId] : []),
        ...(batch.exportedByUserId ? [batch.exportedByUserId] : []),
        ...sharedAccounts.flatMap((shared) => shared.userId ?? []),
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
      const needsApproval = isPendingApproval || batch.status === "DRAFT";
      const isMaker = userId === batch.preparedByUserId;
      const approvers = needsApproval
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
      const isOpen = isOpenPaymentRun(stage);
      const canCancel =
        (isCompanyAdmin || (isMaker && isAccountantOrHigher)) &&
        (isOpen || stage === "EXPORTED");
      const canExport =
        isAccountantOrHigher &&
        problems.size === 0 &&
        (stage === "APPROVED" || stage === "EXPORTED" || stage === "PAID");
      const canCreateAgain =
        isAccountantOrHigher &&
        stage === "CANCELLED" &&
        items.some((item) => (bills.get(item.billId)?.openCents ?? 0) > 0);

      return success({
        id: batch.id,
        companyId: batch.companyId,
        companyName: company?.name ?? "",
        batchNumber: batch.batchNumber,
        status: stage,
        currency: batch.currency,
        debtorName: batch.debtorName,
        debtorIban: batch.debtorIban,
        debtorBic: batch.debtorBic,
        requestedExecutionDate: batch.requestedExecutionDate,
        isPayDayOver: isPayDayOver({ ...batch, status: stage }, todayIso()),
        sharedAccounts: sharedAccounts.map((shared) => ({
          suppliers: shared.suppliers,
          confirmedByEmail: emailsById.get(shared.userId ?? "") ?? null,
          confirmedAt: shared.confirmedAt,
        })),
        paidAt: stage === "PAID" ? lastPaidAt(bills.values()) : null,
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
        canEdit: isAccountantOrHigher && isOpen,
        canSubmit: isAccountantOrHigher && stage === "DRAFT",
        canMarkPaid: isAccountantOrHigher && stage === "EXPORTED",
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
          currentOpenAmount: formatCentsDecimal(
            bills.get(item.billId)?.openCents ?? 0,
          ),
          vendorId: bills.get(item.billId)?.vendorId ?? null,
          problems: problems.get(item.billId) ?? [],
          billOpenAmountAtPrep: formatCentsDecimal(
            amountToCents(item.billOpenAmountAtPrep),
          ),
          discountAmount: item.discountAmount,
          discountUntil: item.discountUntil,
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
