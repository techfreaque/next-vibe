/**
 * Payment Batch Create Repository
 * Prepares an AP mass payment batch under lockLedgerCompany without touching bill balances or GL.
 */

import "server-only";

import { and, asc, eq } from "drizzle-orm";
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
import type { EndpointLogger } from "next-vibe/logger/types";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";

import { lockLedgerCompany } from "@/chart-of-accounts/shared/ledger-write";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { BillStatus } from "@/payment/enum";

import {
  agreedDiscount,
  type EarlyDiscount,
  isDiscountOver,
} from "../../../payment-terms/early-discount";
import { PlanStatus } from "../../payment-plan/enum";
import {
  loadCompanyCurrency,
  loadPaymentPlan,
  type PlanRow,
  todayIso,
} from "../../payment-plan/shared/load-plan";
import {
  announcePaymentRun,
  settlePaymentRunNotices,
} from "../[batchId]/shared/approvers";
import { refusePayment } from "../[batchId]/shared/check-run";
import {
  checkPayments,
  findPaymentWarnings,
  type PaymentToCheck,
} from "../check-payments";
import { paymentBatches, paymentBatchItems } from "../db";
import { isOpenPaymentRun, paymentBatchStatusLabelKey } from "../enum";
import { scopedTranslation } from "../i18n";
import {
  isValidIsoCalendarDate,
  loadBillOpenSnapshots,
  nextPaymentBatchNumber,
  resolveCompanyDebtorBank,
} from "../model";
import { bankPayDay, payDayWarnings, savingProblems } from "../problems";
import {
  amountToCents,
  formatCentsDecimal,
  isValidBic,
  isValidIban,
  normalizeBic,
  normalizeIban,
  sanitizeSepaId,
} from "../sepa-pain001";
import type {
  PaymentBatchCreateRequestOutput,
  PaymentBatchCreateResponseOutput,
} from "./definition";

interface NormalizedRequestItem {
  billId: string;
  amount?: number;
  creditorIban?: string;
  creditorBic?: string;
  remittanceInfo?: string;
  endToEndId?: string;
}

interface ValidatedBatchItem {
  billId: string;
  supplierName: string;
  billNumber: string;
  creditorIban: string;
  creditorBic: string | null;
  remittanceInfo: string;
  endToEndIdInput?: string;
  amountCents: number;
  openCents: number;
  discount: EarlyDiscount | null;
  currency: string;
}

type SkippedBill = PaymentBatchCreateResponseOutput["skipped"][number];

/**
 * The bills the payment plan pays by the execution date, and the ones that
 * stay out because something has to be solved first.
 */
function plannedItems(
  plan: readonly PlanRow[],
  data: PaymentBatchCreateRequestOutput,
  currency: string,
): { items: NormalizedRequestItem[]; skipped: SkippedBill[] } {
  const chosen = data.selectedBillIds ? new Set(data.selectedBillIds) : null;
  const due = plan.filter(
    (row) =>
      row.currency === currency &&
      row.status !== PlanStatus.IN_BATCH &&
      (chosen
        ? chosen.has(row.billId)
        : row.plannedDate <= data.requestedExecutionDate),
  );
  return {
    items: due.flatMap((row) =>
      row.problems.length > 0
        ? []
        : [
            {
              billId: row.billId,
              amount: row.manualAmount ? row.plannedCents / 100 : undefined,
            },
          ],
    ),
    skipped: due.flatMap(({ billId, billNumber, supplierName, problems }) =>
      problems
        .slice(0, 1)
        .map((problem) => ({ billId, billNumber, supplierName, problem })),
    ),
  };
}

function normalizeRequestedItems(
  data: PaymentBatchCreateRequestOutput,
): NormalizedRequestItem[] {
  const result: NormalizedRequestItem[] = [];
  if (data.items) {
    for (const item of data.items) {
      result.push(item);
    }
  }
  if (data.billIds) {
    for (const billId of data.billIds) {
      result.push({ billId });
    }
  }
  return result;
}

export class PaymentBatchCreateRepository {
  static async createBatch(
    userId: string,
    data: PaymentBatchCreateRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<PaymentBatchCreateResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      const auth = await CompanyAuthRepository.requireMember(
        userId,
        data.companyId,
        CompanyMemberRole.ACCOUNTANT,
        logger,
        locale,
      );
      if (!auth.success) {
        return auth;
      }

      if (!isValidIsoCalendarDate(data.requestedExecutionDate)) {
        return fail({
          message: t("errors.invalidExecutionDate"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      // An empty choice is a mistake; no choice at all means what the plan has due.
      const fromPlan = data.items === undefined && data.billIds === undefined;
      let requestedItems = normalizeRequestedItems(data);
      let skipped: SkippedBill[] = [];
      if (requestedItems.length === 0 && !fromPlan) {
        return fail({
          message: t("errors.emptyItems"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const seenBillIds = new Set<string>();
      for (const item of requestedItems) {
        if (seenBillIds.has(item.billId)) {
          return fail({
            message: t("errors.duplicateBillInRequest", {
              billId: item.billId,
            }),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        seenBillIds.add(item.billId);
      }

      const isDryRun = Boolean(data.dryRun);
      const idempotencyKey = data.idempotencyKey?.trim() || null;

      const created = await db.transaction<
        ResponseType<PaymentBatchCreateResponseOutput>
      >(async (tx) => {
        const companyRow = await lockLedgerCompany(tx, data.companyId);
        if (!companyRow) {
          return fail({
            message: t("errors.forbidden.title"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }

        const txAuth = await CompanyAuthRepository.requireMember(
          userId,
          data.companyId,
          CompanyMemberRole.ACCOUNTANT,
          logger,
          locale,
          tx,
        );
        if (!txAuth.success) {
          return txAuth;
        }

        const [changed] = data.batchId
          ? await tx
              .select()
              .from(paymentBatches)
              .where(
                and(
                  eq(paymentBatches.id, data.batchId),
                  eq(paymentBatches.companyId, data.companyId),
                ),
              )
              .limit(1)
              .for("update")
          : [];
        if (data.batchId && !changed) {
          return fail({
            message: t("errors.notFound.title"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        if (changed && !isOpenPaymentRun(changed.status)) {
          return fail({
            message: t("errors.invalidStatusTransition", {
              status: t(paymentBatchStatusLabelKey(changed.status)),
            }),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        if (changed && changed.revision !== data.expectedRevision) {
          return fail({
            message: t("errors.staleRevision"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }

        // Idempotent replay before bill conflict checks so retrying the same key returns the existing batch.
        if (idempotencyKey && !isDryRun && !changed) {
          const [existing] = await tx
            .select()
            .from(paymentBatches)
            .where(
              and(
                eq(paymentBatches.companyId, data.companyId),
                eq(paymentBatches.idempotencyKey, idempotencyKey),
              ),
            )
            .limit(1);

          if (existing) {
            const existingItems = await tx
              .select()
              .from(paymentBatchItems)
              .where(eq(paymentBatchItems.batchId, existing.id))
              .orderBy(
                asc(paymentBatchItems.createdAt),
                asc(paymentBatchItems.id),
              );

            return success({
              id: existing.id,
              batchNumber: existing.batchNumber,
              status: existing.status,
              currency: existing.currency,
              debtorNameResponse: existing.debtorName,
              debtorIbanResponse: existing.debtorIban,
              debtorBicResponse: existing.debtorBic,
              requestedExecutionDateResponse: existing.requestedExecutionDate,
              itemCount: existing.itemCount,
              controlSum: formatCentsDecimal(
                amountToCents(existing.controlSum),
              ),
              revision: existing.revision,
              dryRunResult: false,
              idempotentReplay: true,
              skipped: [],
              dayWarnings: [],
              warnings: [],
              preparedItems: existingItems.map((item) => ({
                billId: item.billId,
                supplierName: item.supplierName,
                billNumber: item.billNumber,
                creditorIban: item.creditorIban,
                creditorBic: item.creditorBic,
                remittanceInfo: item.remittanceInfo,
                endToEndId: item.endToEndId,
                amount: formatCentsDecimal(amountToCents(item.amount)),
                currency: item.currency,
                billOpenAmountAtPrep: formatCentsDecimal(
                  amountToCents(item.billOpenAmountAtPrep),
                ),
              })),
            });
          }
        }

        const today = todayIso();
        const executionDate = bankPayDay(data.requestedExecutionDate, today);
        const plan = await loadPaymentPlan(
          tx,
          data.companyId,
          today,
          changed?.id,
        );
        if (fromPlan) {
          const currency =
            data.paymentCurrency ??
            (await loadCompanyCurrency(data.companyId, tx));
          ({ items: requestedItems, skipped } = plannedItems(
            plan,
            data,
            currency,
          ));
          if (requestedItems.length === 0) {
            return fail({
              message: t("errors.nothingToPay", {
                date: formatDocDate(data.requestedExecutionDate, locale),
                currency,
              }),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
        }

        const companyBank = await resolveCompanyDebtorBank(tx, data.companyId);
        if (!companyBank) {
          return fail({
            message: t("errors.notFound.title"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }

        const debtorName = data.debtorName?.trim() || companyBank.debtorName;
        const debtorIbanRaw =
          data.debtorIban?.trim() || companyBank.debtorIban || "";
        if (!debtorIbanRaw) {
          return fail({
            message: t("errors.missingDebtorIban"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        const debtorIban = normalizeIban(debtorIbanRaw);
        if (!isValidIban(debtorIban)) {
          return fail({
            message: t("errors.invalidDebtorIban", { iban: debtorIban }),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }

        const debtorBicRaw =
          data.debtorBic !== undefined ? data.debtorBic : companyBank.debtorBic;
        const debtorBic = normalizeBic(debtorBicRaw);
        if (debtorBic && !isValidBic(debtorBic)) {
          return fail({
            message: t("errors.invalidDebtorBic", { bic: debtorBic }),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }

        const billIds = requestedItems.map((item) => item.billId);
        const snapshots = await loadBillOpenSnapshots(
          tx,
          data.companyId,
          billIds,
        );

        for (const item of requestedItems) {
          if (!snapshots.has(item.billId)) {
            return fail({
              message: t("errors.billNotFound", { billId: item.billId }),
              errorType: ErrorResponseTypes.NOT_FOUND,
            });
          }
        }

        const planned = new Map(plan.map((row) => [row.billId, row]));
        const payments: PaymentToCheck[] = [];
        const validatedItems: ValidatedBatchItem[] = [];
        let batchCurrency: string | null = null;

        for (const reqItem of requestedItems) {
          const snapshot = snapshots.get(reqItem.billId);
          if (!snapshot) {
            return fail({
              message: t("errors.billNotFound", { billId: reqItem.billId }),
              errorType: ErrorResponseTypes.NOT_FOUND,
            });
          }

          const billRef = snapshot.billNumber?.trim() || snapshot.id;

          const itemCurrency = snapshot.currency.trim().toUpperCase();
          if (batchCurrency === null) {
            batchCurrency = itemCurrency;
          } else if (batchCurrency !== itemCurrency) {
            return fail({
              message: t("errors.mixedCurrencies", {
                first: batchCurrency,
                other: itemCurrency,
              }),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }

          const row = planned.get(snapshot.id);
          const discount = row?.discount ?? null;
          // Without an amount the bill is settled: minus the discount while the
          // pay day still earns it.
          const requestedCents =
            reqItem.amount !== undefined
              ? amountToCents(reqItem.amount)
              : discount && !isDiscountOver(discount.until, executionDate)
                ? snapshot.openCents - discount.cents
                : snapshot.openCents;

          const supplierIban = snapshot.bankDetails.iban;
          const typedIban = reqItem.creditorIban?.trim();
          const creditorIban = typedIban
            ? normalizeIban(typedIban)
            : supplierIban;
          payments.push({
            billId: snapshot.id,
            billNumber: billRef,
            supplierName: snapshot.supplierName,
            vendorId: snapshot.vendorId,
            iban: creditorIban,
            supplierIban,
            isApproved: snapshot.status === BillStatus.APPROVED,
            hasReceipt: snapshot.hasReceipt,
            isHeld: row?.onHold ?? false,
            amountCents: requestedCents,
            openCents: snapshot.openCents,
            otherRun:
              row?.batchId && row.batchNumber
                ? { batchId: row.batchId, batchNumber: row.batchNumber }
                : null,
          });

          const creditorBic = normalizeBic(
            reqItem.creditorBic ?? snapshot.bankDetails.bic,
          );
          if (creditorBic && !isValidBic(creditorBic)) {
            return fail({
              message: t("errors.invalidCreditorBic", {
                bic: creditorBic,
                billNumber: billRef,
              }),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }

          const remittanceInfo = (
            reqItem.remittanceInfo?.trim() ||
            snapshot.bankDetails.remittanceInfo ||
            billRef
          ).slice(0, 140);

          validatedItems.push({
            billId: snapshot.id,
            supplierName: snapshot.supplierName,
            billNumber: billRef,
            creditorIban: creditorIban ?? "",
            creditorBic,
            remittanceInfo,
            endToEndIdInput: reqItem.endToEndId?.trim(),
            amountCents: requestedCents,
            openCents: snapshot.openCents,
            discount: agreedDiscount(discount, {
              openCents: snapshot.openCents,
              paidCents: requestedCents,
              paidOn: executionDate,
            }),
            currency: itemCurrency,
          });
        }

        const currency = batchCurrency ?? "EUR";
        if (!fromPlan) {
          // A due bill left out because of a problem is named, a bill paid by
          // receipt is not: it only waits for the bank statement.
          const sent = new Set(billIds);
          skipped = plannedItems(plan, data, currency).skipped.filter(
            ({ billId, problem }) =>
              !sent.has(billId) && problem.kind !== "alreadyPaid",
          );
        }
        const problems = await checkPayments(
          tx,
          data.companyId,
          payments,
          debtorIban,
        );
        const wrong = payments.flatMap((payment) => {
          const found = savingProblems(problems.get(payment.billId) ?? []);
          return found.length > 0 ? [{ ...payment, problems: found }] : [];
        });
        if (wrong.length > 0) {
          return refusePayment(wrong, currency, locale);
        }

        const day = { payDay: data.requestedExecutionDate, today, currency };
        const dayWarnings = payDayWarnings(day);
        const found = await findPaymentWarnings(
          tx,
          data.companyId,
          payments.map((payment) => {
            const row = planned.get(payment.billId);
            return {
              ...payment,
              dueDate: row?.dueDate ?? null,
              discount: row?.discount ?? null,
              keepsDiscount: validatedItems.some(
                ({ billId, discount }) =>
                  billId === payment.billId && discount !== null,
              ),
            };
          }),
          day,
        );
        const warnings = payments.flatMap((payment) =>
          (found.get(payment.billId) ?? []).map((problem) => ({
            billId: payment.billId,
            billNumber: payment.billNumber,
            supplierName: payment.supplierName,
            problem,
          })),
        );

        const controlSumCents = validatedItems.reduce(
          (sum, item) => sum + item.amountCents,
          0,
        );
        const controlSum = formatCentsDecimal(controlSumCents);
        const now = new Date();
        const targetStatus = data.saveAsDraft ? "DRAFT" : "PENDING_APPROVAL";

        if (isDryRun) {
          const previewNumber =
            changed?.batchNumber ??
            (await nextPaymentBatchNumber(tx, data.companyId, now));
          return success({
            id: null,
            batchNumber: previewNumber,
            status: targetStatus,
            currency,
            debtorNameResponse: debtorName,
            debtorIbanResponse: debtorIban,
            debtorBicResponse: debtorBic,
            requestedExecutionDateResponse: executionDate,
            itemCount: validatedItems.length,
            controlSum,
            revision: 1,
            dryRunResult: true,
            idempotentReplay: false,
            skipped,
            dayWarnings,
            warnings,
            preparedItems: validatedItems.map((item, idx) => ({
              billId: item.billId,
              supplierName: item.supplierName,
              billNumber: item.billNumber,
              creditorIban: item.creditorIban,
              creditorBic: item.creditorBic,
              remittanceInfo: item.remittanceInfo,
              endToEndId: sanitizeSepaId(
                item.endToEndIdInput || `E2E-${previewNumber}-${idx + 1}`,
                35,
              ),
              amount: formatCentsDecimal(item.amountCents),
              currency: item.currency,
              billOpenAmountAtPrep: formatCentsDecimal(item.openCents),
            })),
          });
        }

        const values = {
          status: targetStatus,
          currency,
          debtorName,
          debtorIban,
          debtorBic,
          requestedExecutionDate: executionDate,
          itemCount: validatedItems.length,
          controlSum,
          // Whoever decides what is paid is not the one who approves it.
          preparedByUserId: userId,
          updatedAt: now,
        } as const;
        const batchNumber =
          changed?.batchNumber ??
          (await nextPaymentBatchNumber(tx, data.companyId, now));
        if (changed) {
          await tx
            .delete(paymentBatchItems)
            .where(eq(paymentBatchItems.batchId, changed.id));
        }
        const [createdBatch] = changed
          ? await tx
              .update(paymentBatches)
              .set({
                ...values,
                approvedByUserId: null,
                approvedAt: null,
                approvalNote: null,
                revision: changed.revision + 1,
              })
              .where(eq(paymentBatches.id, changed.id))
              .returning()
          : await tx
              .insert(paymentBatches)
              .values({
                ...values,
                companyId: data.companyId,
                batchNumber,
                idempotencyKey,
                revision: 1,
                createdAt: now,
              })
              .returning();

        if (!createdBatch) {
          return fail({
            message: t("errors.server.title"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
        }

        const itemValues = validatedItems.map((item, idx) => ({
          batchId: createdBatch.id,
          companyId: data.companyId,
          billId: item.billId,
          supplierName: item.supplierName,
          billNumber: item.billNumber,
          creditorIban: item.creditorIban,
          creditorBic: item.creditorBic,
          remittanceInfo: item.remittanceInfo,
          endToEndId: sanitizeSepaId(
            item.endToEndIdInput || `E2E-${batchNumber}-${idx + 1}`,
            35,
          ),
          amount: formatCentsDecimal(item.amountCents),
          currency: item.currency,
          billOpenAmountAtPrep: formatCentsDecimal(item.openCents),
          discountAmount:
            item.discount && formatCentsDecimal(item.discount.cents),
          discountUntil: item.discount?.until ?? null,
          createdAt: now,
        }));

        await tx.insert(paymentBatchItems).values(itemValues);

        logger.info("AP payment batch prepared", {
          batchId: createdBatch.id,
          batchNumber: createdBatch.batchNumber,
          companyId: data.companyId,
          itemCount: createdBatch.itemCount,
          controlSum,
          currency,
        });

        return success({
          id: createdBatch.id,
          batchNumber: createdBatch.batchNumber,
          status: createdBatch.status,
          currency: createdBatch.currency,
          debtorNameResponse: createdBatch.debtorName,
          debtorIbanResponse: createdBatch.debtorIban,
          debtorBicResponse: createdBatch.debtorBic,
          requestedExecutionDateResponse: createdBatch.requestedExecutionDate,
          itemCount: createdBatch.itemCount,
          controlSum,
          revision: createdBatch.revision,
          dryRunResult: false,
          idempotentReplay: false,
          skipped,
          dayWarnings,
          warnings,
          preparedItems: itemValues.map((item) => ({
            billId: item.billId,
            supplierName: item.supplierName,
            billNumber: item.billNumber,
            creditorIban: item.creditorIban,
            creditorBic: item.creditorBic,
            remittanceInfo: item.remittanceInfo,
            endToEndId: item.endToEndId,
            amount: item.amount,
            currency: item.currency,
            billOpenAmountAtPrep: item.billOpenAmountAtPrep,
          })),
        });
      });
      if (
        created.success &&
        created.data.id &&
        !created.data.idempotentReplay
      ) {
        const { id, batchNumber, revision, status } = created.data;
        await settlePaymentRunNotices(id, logger);
        if (status === "PENDING_APPROVAL") {
          await announcePaymentRun(
            { id, companyId: data.companyId, batchNumber },
            userId,
            revision,
            logger,
          );
        }
      }
      return created;
    } catch (error) {
      logger.error("Failed to prepare payment batch", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
