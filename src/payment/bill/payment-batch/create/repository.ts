/**
 * Payment Batch Create Repository
 * Prepares an AP mass payment batch under lockLedgerCompany without touching bill balances or GL.
 */

import "server-only";

import { and, asc, eq, inArray } from "drizzle-orm";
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

import {
  type LedgerTransaction,
  lockLedgerCompany,
} from "@/chart-of-accounts/shared/ledger-write";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { BillStatus } from "@/payment/enum";

import { PlanStatus } from "../../payment-plan/enum";
import { planBlockers } from "../../payment-plan/shared/blockers";
import {
  loadCompanyCurrency,
  loadPaymentPlan,
  todayIso,
} from "../../payment-plan/shared/load-plan";
import { announcePaymentRun } from "../[batchId]/shared/approvers";
import {
  ACTIVE_PAYMENT_BATCH_STATUSES,
  paymentBatches,
  paymentBatchItems,
} from "../db";
import { scopedTranslation } from "../i18n";
import {
  isValidIsoCalendarDate,
  loadBillOpenSnapshots,
  nextPaymentBatchNumber,
  resolveCompanyDebtorBank,
} from "../model";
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
  currency: string;
}

type SkippedBill = PaymentBatchCreateResponseOutput["skipped"][number];

/** The bills the payment plan pays by the execution date, and what stays out. */
async function plannedItems(
  tx: LedgerTransaction,
  data: PaymentBatchCreateRequestOutput,
  currency: string,
): Promise<{ items: NormalizedRequestItem[]; skipped: SkippedBill[] }> {
  const chosen = data.selectedBillIds ? new Set(data.selectedBillIds) : null;
  const due = (await loadPaymentPlan(tx, data.companyId, todayIso())).filter(
    (row) =>
      row.currency === currency &&
      row.status !== PlanStatus.IN_BATCH &&
      (chosen
        ? chosen.has(row.billId)
        : row.plannedDate <= data.requestedExecutionDate),
  );
  const items: NormalizedRequestItem[] = [];
  const skipped: SkippedBill[] = [];
  for (const row of due) {
    const [reason] = planBlockers(row);
    if (reason) {
      skipped.push({
        billId: row.billId,
        billNumber: row.billNumber,
        supplierName: row.supplierName,
        reason,
      });
    } else {
      items.push({ billId: row.billId, amount: row.plannedCents / 100 });
    }
  }
  return { items, skipped };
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

        // Idempotent replay before bill conflict checks so retrying the same key returns the existing batch.
        if (idempotencyKey && !isDryRun) {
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

        let executionDate = data.requestedExecutionDate;
        if (fromPlan) {
          const currency =
            data.paymentCurrency ??
            (await loadCompanyCurrency(data.companyId, tx));
          ({ items: requestedItems, skipped } = await plannedItems(
            tx,
            data,
            currency,
          ));
          if (requestedItems.length === 0) {
            return fail({
              message: t("errors.nothingToPay", {
                date: executionDate,
                currency,
              }),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
          const today = todayIso();
          executionDate = executionDate < today ? today : executionDate;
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

        // Prevent the same bill from appearing in two active (DRAFT/PENDING_APPROVAL/APPROVED) batches simultaneously.
        const activeConflicts = await tx
          .select({
            billId: paymentBatchItems.billId,
            billNumber: paymentBatchItems.billNumber,
            batchNumber: paymentBatches.batchNumber,
          })
          .from(paymentBatchItems)
          .innerJoin(
            paymentBatches,
            eq(paymentBatches.id, paymentBatchItems.batchId),
          )
          .where(
            and(
              eq(paymentBatches.companyId, data.companyId),
              inArray(paymentBatches.status, [
                ...ACTIVE_PAYMENT_BATCH_STATUSES,
              ]),
              inArray(paymentBatchItems.billId, billIds),
            ),
          )
          .limit(1);

        const activeConflict = activeConflicts[0];
        if (activeConflict) {
          return fail({
            message: t("errors.billInActiveBatch", {
              billNumber: activeConflict.billNumber,
              batchNumber: activeConflict.batchNumber,
            }),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }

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

          if (snapshot.status !== BillStatus.APPROVED) {
            return fail({
              message: t("errors.billNotApproved", {
                billNumber: billRef,
                status: snapshot.status,
              }),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }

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

          if (snapshot.openCents <= 0) {
            return fail({
              message: t("errors.billZeroOpenAmount", { billNumber: billRef }),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }

          const requestedCents =
            reqItem.amount !== undefined
              ? amountToCents(reqItem.amount)
              : snapshot.openCents;

          if (requestedCents <= 0) {
            return fail({
              message: t("errors.validation.description"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }

          if (requestedCents > snapshot.openCents) {
            return fail({
              message: t("errors.amountExceedsOpen", {
                requested: formatCentsDecimal(requestedCents),
                billNumber: billRef,
                open: formatCentsDecimal(snapshot.openCents),
              }),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }

          const creditorIbanRaw =
            reqItem.creditorIban?.trim() || snapshot.bankDetails.iban || "";
          if (!creditorIbanRaw) {
            return fail({
              message: t("errors.missingCreditorIban", { billNumber: billRef }),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
          const creditorIban = normalizeIban(creditorIbanRaw);
          if (!isValidIban(creditorIban)) {
            return fail({
              message: t("errors.invalidCreditorIban", {
                iban: creditorIban,
                billNumber: billRef,
              }),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }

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
            creditorIban,
            creditorBic,
            remittanceInfo,
            endToEndIdInput: reqItem.endToEndId?.trim(),
            amountCents: requestedCents,
            openCents: snapshot.openCents,
            currency: itemCurrency,
          });
        }

        const currency = batchCurrency ?? "EUR";
        const controlSumCents = validatedItems.reduce(
          (sum, item) => sum + item.amountCents,
          0,
        );
        const controlSum = formatCentsDecimal(controlSumCents);
        const now = new Date();
        const targetStatus = data.saveAsDraft ? "DRAFT" : "PENDING_APPROVAL";

        if (isDryRun) {
          const previewNumber = await nextPaymentBatchNumber(
            tx,
            data.companyId,
            now,
          );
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

        const batchNumber = await nextPaymentBatchNumber(
          tx,
          data.companyId,
          now,
        );

        const [createdBatch] = await tx
          .insert(paymentBatches)
          .values({
            companyId: data.companyId,
            batchNumber,
            status: targetStatus,
            currency,
            debtorName,
            debtorIban,
            debtorBic,
            requestedExecutionDate: executionDate,
            itemCount: validatedItems.length,
            controlSum,
            idempotencyKey,
            preparedByUserId: userId,
            revision: 1,
            createdAt: now,
            updatedAt: now,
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
        created.data.status === "PENDING_APPROVAL" &&
        !created.data.idempotentReplay
      ) {
        await announcePaymentRun(
          {
            id: created.data.id,
            companyId: data.companyId,
            batchNumber: created.data.batchNumber,
          },
          userId,
          logger,
        );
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
