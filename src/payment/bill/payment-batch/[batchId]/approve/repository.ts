/**
 * The steps of a payment run: send, approve, return, update, enter as paid,
 * cancel. Each locks the company's books, checks the version somebody saw and,
 * before money could move, everything that is wrong with the run.
 */

import "server-only";

import { eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  type LedgerTransaction,
  lockLedgerCompany,
} from "@/chart-of-accounts/shared/ledger-write";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { BillPayRepository } from "../../../[billId]/pay/repository";
import { todayIso } from "../../../payment-plan/shared/load-plan";
import { loadBillDiscounts } from "../../../shared/discount";
import {
  type PaymentBatch,
  paymentBatches,
  paymentBatchItems,
  type PaymentBatchStatusValue,
} from "../../db";
import {
  OPEN_PAYMENT_RUN_STATUSES,
  type PaymentBatchApprovalActionValue,
  paymentBatchStatusLabelKey,
  type PaymentRunStage,
} from "../../enum";
import { scopedTranslation } from "../../i18n";
import { unpaidRunCents } from "../../model";
import { bankPayDay } from "../../problems";
import { formatCentsDecimal } from "../../sepa-pain001";
import {
  announcePaymentRun,
  loadPaymentRunApprovers,
  notifyPaymentRunReturned,
  settlePaymentRunNotices,
} from "../shared/approvers";
import {
  checkRun,
  itemDiscount,
  payableToday,
  refuseRun,
} from "../shared/check-run";
import type {
  PaymentBatchApproveRequestOutput,
  PaymentBatchApproveResponseOutput,
  PaymentBatchApproveUrlPathParams,
} from "./definition";

/** From where a step may be taken, and who may take it. */
const STEPS: Record<
  PaymentBatchApprovalActionValue,
  {
    from: readonly PaymentRunStage[];
    role: typeof CompanyMemberRole.ACCOUNTANT | typeof CompanyMemberRole.ADMIN;
  }
> = {
  submit: { from: ["DRAFT"], role: CompanyMemberRole.ACCOUNTANT },
  approve: { from: ["PENDING_APPROVAL"], role: CompanyMemberRole.ADMIN },
  reject: { from: ["PENDING_APPROVAL"], role: CompanyMemberRole.ADMIN },
  update: {
    from: OPEN_PAYMENT_RUN_STATUSES,
    role: CompanyMemberRole.ACCOUNTANT,
  },
  paid: { from: ["EXPORTED"], role: CompanyMemberRole.ACCOUNTANT },
  // Whoever prepared a run may also take it back.
  cancel: {
    from: [...OPEN_PAYMENT_RUN_STATUSES, "EXPORTED"],
    role: CompanyMemberRole.ADMIN,
  },
};

type Changes = Partial<typeof paymentBatches.$inferInsert> & {
  status: PaymentBatchStatusValue;
};

const NO_DECISION = {
  approvedByUserId: null,
  approvedAt: null,
  approvalNote: null,
};

const stepResult = (
  run: PaymentBatch,
  stage: PaymentRunStage,
): PaymentBatchApproveResponseOutput => ({
  id: run.id,
  batchNumber: run.batchNumber,
  status: stage,
  revision: run.revision,
  approvedByUserId: run.approvedByUserId,
  approvedAt: run.approvedAt,
  approvalNote: run.approvalNote,
});

/** Today's accounts and amounts; what is settled or not payable leaves the run. */
async function bringUpToDate(
  tx: LedgerTransaction,
  run: PaymentBatch,
  userId: string,
  locale: CountryLanguage,
): Promise<Changes | ErrorResponseType> {
  const { items, bills, problems } = await checkRun(tx, run);
  const payDay = bankPayDay(run.requestedExecutionDate, todayIso());
  const discounts = await loadBillDiscounts(
    tx,
    run.companyId,
    items.flatMap((item) => (itemDiscount(item) ? [item.billId] : [])),
    bills,
  );
  const kept = items.flatMap((item) => {
    const bill = bills.get(item.billId);
    const leaves = problems
      .get(item.billId)
      ?.some(
        ({ kind }) =>
          kind === "paid" || kind === "alreadyPaid" || kind === "notApproved",
      );
    if (!bill || leaves) {
      return [];
    }
    const { iban, bic } = bill.bankDetails;
    return [
      {
        id: item.id,
        supplierName: bill.supplierName,
        ...payableToday(
          item,
          bill.openCents,
          discounts.get(item.billId) ?? null,
          payDay,
        ),
        openCents: bill.openCents,
        account:
          iban && iban !== item.creditorIban
            ? { creditorIban: iban, creditorBic: bic }
            : {},
      },
    ];
  });
  if (kept.length === 0) {
    return fail({
      message: scopedTranslation.scopedT(locale).t("errors.nothingLeft"),
      errorType: ErrorResponseTypes.CONFLICT,
    });
  }
  const keptIds = new Set(kept.map(({ id }) => id));
  for (const { id } of items) {
    if (!keptIds.has(id)) {
      await tx.delete(paymentBatchItems).where(eq(paymentBatchItems.id, id));
    }
  }
  for (const {
    id,
    supplierName,
    amountCents,
    openCents,
    discount,
    account,
  } of kept) {
    await tx
      .update(paymentBatchItems)
      .set({
        supplierName,
        amount: formatCentsDecimal(amountCents),
        billOpenAmountAtPrep: formatCentsDecimal(openCents),
        discountAmount: discount && formatCentsDecimal(discount.cents),
        discountUntil: discount?.until ?? null,
        ...account,
      })
      .where(eq(paymentBatchItems.id, id));
  }
  return {
    // Somebody else has to look at the new amounts and accounts.
    status: run.status === "DRAFT" ? "DRAFT" : "PENDING_APPROVAL",
    ...(run.status === "DRAFT" ? {} : NO_DECISION),
    preparedByUserId: userId,
    itemCount: kept.length,
    controlSum: formatCentsDecimal(
      kept.reduce((sum, { amountCents }) => sum + amountCents, 0),
    ),
  };
}

export class PaymentBatchApproveRepository {
  static async reviewBatch(
    userId: string,
    urlPathParams: PaymentBatchApproveUrlPathParams,
    data: PaymentBatchApproveRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<PaymentBatchApproveResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const { action } = data;
    const step = STEPS[action];
    const notFound = (): ErrorResponseType =>
      fail({
        message: t("errors.notFound.title"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });

    try {
      const [observed] = await db
        .select({
          companyId: paymentBatches.companyId,
          preparedByUserId: paymentBatches.preparedByUserId,
        })
        .from(paymentBatches)
        .where(eq(paymentBatches.id, urlPathParams.batchId))
        .limit(1);
      if (!observed) {
        return notFound();
      }
      const role =
        action === "cancel" && observed.preparedByUserId === userId
          ? CompanyMemberRole.ACCOUNTANT
          : step.role;

      const checked = await db.transaction<
        ResponseType<{ run: PaymentBatch; stage: PaymentRunStage }>
      >(async (tx) => {
        await lockLedgerCompany(tx, observed.companyId);
        const member = await CompanyAuthRepository.requireMember(
          userId,
          observed.companyId,
          role,
          logger,
          locale,
          tx,
        );
        if (!member.success) {
          return member;
        }
        const [run] = await tx
          .select()
          .from(paymentBatches)
          .where(eq(paymentBatches.id, urlPathParams.batchId))
          .limit(1)
          .for("update");
        if (!run) {
          return notFound();
        }
        if (run.revision !== data.expectedRevision) {
          return fail({
            message: t("errors.staleRevision"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        // Maker and checker are two people, unless the owner is the only
        // person in the company who could check.
        if (
          (action === "approve" || action === "reject") &&
          userId === run.preparedByUserId &&
          !(await loadPaymentRunApprovers(tx, run.companyId, userId))
            .makerIsSoleApprover
        ) {
          return fail({
            message: t("errors.selfApprovalForbidden"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }
        const today = await checkRun(tx, run);
        if (!step.from.includes(today.stage)) {
          return fail({
            message: t("errors.invalidStatusTransition", {
              status: t(paymentBatchStatusLabelKey(today.stage)),
            }),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        if (action === "paid") {
          return success({ run, stage: today.stage });
        }
        if (action === "submit" || action === "approve") {
          const refused = refuseRun(run, today, locale);
          if (refused) {
            return refused;
          }
        }

        const now = new Date();
        const note = data.note?.trim() || null;
        let changes: Changes | ErrorResponseType;
        switch (action) {
          case "submit":
            changes = { status: "PENDING_APPROVAL", ...NO_DECISION };
            break;
          case "approve":
          case "reject":
            changes = {
              status: action === "approve" ? "APPROVED" : "DRAFT",
              approvedByUserId: userId,
              approvedAt: now,
              approvalNote: note,
            };
            break;
          case "update":
            changes = await bringUpToDate(tx, run, userId, locale);
            break;
          case "cancel":
            changes = {
              status: "CANCELLED",
              approvalNote: note ?? run.approvalNote,
            };
        }
        if ("success" in changes) {
          return changes;
        }
        const [updated] = await tx
          .update(paymentBatches)
          .set({
            ...changes,
            ...(action === "submit" || action === "approve"
              ? {
                  requestedExecutionDate: bankPayDay(
                    run.requestedExecutionDate,
                    todayIso(),
                  ),
                }
              : {}),
            revision: run.revision + 1,
            updatedAt: now,
          })
          .where(eq(paymentBatches.id, run.id))
          .returning();
        return updated
          ? success({ run: updated, stage: updated.status })
          : notFound();
      });
      if (!checked.success) {
        return checked;
      }

      const { run } = checked.data;
      if (action === "paid") {
        return await this.enterAsPaid(userId, run, data.paidOn, logger, locale);
      }
      logger.info("Payment run moved", {
        batchId: run.id,
        batchNumber: run.batchNumber,
        action,
        userId,
        status: run.status,
        revision: run.revision,
      });
      await settlePaymentRunNotices(run.id, logger);
      if (run.status === "PENDING_APPROVAL") {
        await announcePaymentRun(
          run,
          run.preparedByUserId,
          run.revision,
          logger,
        );
      } else if (action === "reject" && run.preparedByUserId !== userId) {
        await notifyPaymentRunReturned(run, logger);
      }
      return success(stepResult(run, run.status));
    } catch (error) {
      logger.error("Failed to move the payment run", parseError(error), {
        batchId: urlPathParams.batchId,
        action,
      });
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Books what the run paid on each bill that is still open. Every bill is its
   * own booking, so a second try goes on where the first one stopped.
   */
  private static async enterAsPaid(
    userId: string,
    run: PaymentBatch,
    paidOn: string | undefined,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PaymentBatchApproveResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const today = todayIso();
    if (paidOn && paidOn > today) {
      return fail({
        message: t("errors.paidInFuture"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const { items, bills } = await db.transaction((tx) => checkRun(tx, run));
    for (const item of items) {
      const openCents = bills.get(item.billId)?.openCents ?? 0;
      const cents = unpaidRunCents(item, openCents);
      if (cents === 0) {
        continue;
      }
      const booked = await BillPayRepository.payBill(
        userId,
        { billId: item.billId },
        {
          amount: cents / 100,
          paidAt: new Date(`${paidOn ?? today}T12:00:00.000Z`),
          reference: run.batchNumber,
          requestKey: `run.${item.id}.${openCents}`,
        },
        logger,
        locale,
        { batchId: run.id, openCents, discount: itemDiscount(item) },
      );
      if (!booked.success) {
        return fail({
          message: t("errors.notBooked", {
            bill: `${item.supplierName}, ${item.billNumber}`,
            reason: booked.message,
          }),
          errorType: booked.errorType,
        });
      }
    }
    return success(stepResult(run, "PAID"));
  }
}
