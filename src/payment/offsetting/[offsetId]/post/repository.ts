/**
 * Mutual AR/AP Offsetting Post & Reverse Repository
 *
 * GL & Subledger Open-Balance Reconciliation Design:
 * --------------------------------------------------
 * Both AR (`src/finance/document-balance.ts#getInvoiceOpenBalanceParts`) and AP
 * (`src/chart-of-accounts/reports/payables-aging/repository.ts`) compute live
 * per-document open balances by aggregating posted, unreversed `AR_PAYMENT`
 * (Cr ACCOUNTS_RECEIVABLE, `sourceId = invoice.id`) and `AP_PAYMENT`
 * (Dr ACCOUNTS_PAYABLE, `sourceId = bill.id`) journal entries.
 *
 * To keep General Ledger, Trial Balance, AR aging, AP aging, and document
 * statuses 100% consistent in ONE atomic DB transaction (even for N:M multi-
 * document and partial offsets):
 *   1. For each RECEIVABLE allocation (`invoiceId`, `amount`):
 *        Post balanced `AR_PAYMENT` (`sourceId = invoiceId`):
 *          Dr OFFSET-CLR (zero-net technical clearing account)   amount
 *          Cr AR Control (`offset.arAccountId`)                  amount
 *      Record its ID in `mutual_offset_allocations.settlementJournalEntryId`.
 *      If `allocatedCents === liveOpenCents`, mark invoice `PAID` + `paidAt`.
 *   2. For each PAYABLE allocation (`billId`, `amount`):
 *        Post balanced `AP_PAYMENT` (`sourceId = billId`):
 *          Dr AP Control (`offset.apAccountId`)                  amount
 *          Cr OFFSET-CLR (zero-net technical clearing account)   amount
 *      Record its ID in `mutual_offset_allocations.settlementJournalEntryId`.
 *      If `allocatedCents === liveOpenCents`, mark bill `PAID` + `paidAt`.
 *
 * Because `sum(AR allocatedCents) === sum(AP allocatedCents) === totalOffsetCents`:
 *   - Net GL effect on AR Control (Asset):      Cr `totalOffsetCents` (Assets -total)
 *   - Net GL effect on AP Control (Liability):  Dr `totalOffsetCents` (Liabilities -total)
 *   - Net GL effect on OFFSET-CLR:              Dr `total` - Cr `total` === 0.00 (zero orphan residue!)
 *   - Every individual journal entry is balanced (Debits === Credits) in both
 *     transaction currency and functional currency.
 *   - Reversal (`action = "REVERSE"`) calls `writeJournalReversal` on every
 *     settlement entry inside one atomic transaction (mirroring Dr AR / Cr CLR
 *     and Dr CLR / Cr AP, marking originals `REVERSED`), immediately restoring
 *     AR & AP open balances and reverting fully-settled invoices/bills back to
 *     `OPEN` / `APPROVED` with `paidAt = null`.
 */

import "server-only";

import { and, asc, eq, inArray, ne } from "drizzle-orm";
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

import { journalEntries, journalEntryLines } from "@/chart-of-accounts/db";
import {
  JournalEntryStatus,
  JournalSourceType,
  LineType,
} from "@/chart-of-accounts/enum";
import { lookupExchangeRate } from "@/chart-of-accounts/exchange-rates/ecb";
import {
  accountingDay,
  validateJournalLines,
} from "@/chart-of-accounts/shared/journal-validation";
import { writeJournalReversal } from "@/chart-of-accounts/shared/ledger-reversal";
import {
  findOpenPeriod,
  haveCompanyAccounts,
  type LedgerTransaction,
  lockLedgerCompany,
  nextJournalEntryNumber,
} from "@/chart-of-accounts/shared/ledger-write";
import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { hasMatchedBankJournalEntry } from "@/finance/bank/matching/reversal-guard";
import { followSettledBills } from "@/payment/bill/payment-batch/[batchId]/shared/run-lines";
import { refuseBillInRun } from "@/payment/bill/payment-batch/check-payments";
import { paymentBills, paymentInvoices } from "@/payment/db";
import { BillStatus, InvoiceStatus } from "@/payment/enum";

import { mutualOffsetAllocations, mutualOffsets } from "../../db";
import { scopedTranslation } from "../../i18n";
import {
  computeCumulativeFunctionalAmounts,
  ensureOffsetClearingAccount,
  loadLiveBills,
  loadLiveInvoices,
  translateOffsetValidationError,
} from "../../shared/ledger";
import {
  buildDraftNettingNotice,
  formatCentsDecimal,
  parseIsoCalendarDate,
  validateOffsetAllocations,
} from "../../shared/model";
import type {
  MutualOffsetPostRequestOutput,
  MutualOffsetPostResponseOutput,
  MutualOffsetPostUrlPathParams,
} from "./definition";

async function insertBalancedSettlementEntry(
  tx: LedgerTransaction,
  params: {
    companyId: string;
    periodId: string;
    date: Date;
    description: string;
    memo: string;
    sourceType:
      | typeof JournalSourceType.AR_PAYMENT
      | typeof JournalSourceType.AP_PAYMENT;
    sourceId: string;
    postedByUserId: string;
    debitAccountId: string;
    creditAccountId: string;
    amount: number;
    currency: string;
    functionalAmount: number;
    functionalCurrency: string;
    exchangeRate: number;
  },
): Promise<string | null> {
  const lines = [
    {
      accountId: params.debitAccountId,
      type: LineType.DEBIT,
      amount: params.amount,
      currency: params.currency,
      functionalAmount: params.functionalAmount,
      functionalCurrency: params.functionalCurrency,
      exchangeRate: params.exchangeRate,
      description: params.description,
      sortOrder: 0,
    },
    {
      accountId: params.creditAccountId,
      type: LineType.CREDIT,
      amount: params.amount,
      currency: params.currency,
      functionalAmount: params.functionalAmount,
      functionalCurrency: params.functionalCurrency,
      exchangeRate: params.exchangeRate,
      description: params.description,
      sortOrder: 1,
    },
  ];

  const issue = validateJournalLines(lines, params.functionalCurrency);
  if (issue) {
    return null;
  }

  const entryNumber = await nextJournalEntryNumber(
    tx,
    params.companyId,
    params.date,
  );
  const now = new Date();
  const [entry] = await tx
    .insert(journalEntries)
    .values({
      companyId: params.companyId,
      periodId: params.periodId,
      entryNumber,
      date: params.date,
      description: params.description,
      memo: params.memo,
      status: JournalEntryStatus.POSTED,
      sourceType: params.sourceType,
      sourceId: params.sourceId,
      postedAt: now,
      postedByUserId: params.postedByUserId,
    })
    .returning({ id: journalEntries.id });

  if (!entry) {
    return null;
  }

  await tx
    .insert(journalEntryLines)
    .values(lines.map((line) => ({ ...line, journalEntryId: entry.id })));

  return entry.id;
}

export class MutualOffsetPostRepository {
  static async postOrReverseOffset(
    userId: string,
    urlPathParams: MutualOffsetPostUrlPathParams,
    data: MutualOffsetPostRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<MutualOffsetPostResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      const [observed] = await db
        .select({
          id: mutualOffsets.id,
          companyId: mutualOffsets.companyId,
        })
        .from(mutualOffsets)
        .where(eq(mutualOffsets.id, urlPathParams.offsetId))
        .limit(1);

      if (!observed) {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      const authResult = await CompanyAuthRepository.requireMember(
        userId,
        observed.companyId,
        CompanyMemberRole.ACCOUNTANT,
        logger,
        locale,
      );
      if (!authResult.success) {
        return authResult;
      }

      const result: ResponseType<MutualOffsetPostResponseOutput> =
        await db.transaction(async (tx) => {
          const companyRow = await lockLedgerCompany(tx, observed.companyId);
          const [companyMeta] = await tx
            .select({
              id: companies.id,
              name: companies.name,
              isActive: companies.isActive,
            })
            .from(companies)
            .where(eq(companies.id, observed.companyId))
            .limit(1);

          if (!companyRow || !companyMeta || !companyMeta.isActive) {
            return fail({
              message: t("errors.forbidden.description"),
              errorType: ErrorResponseTypes.FORBIDDEN,
            });
          }

          const [offset] = await tx
            .select()
            .from(mutualOffsets)
            .where(
              and(
                eq(mutualOffsets.id, urlPathParams.offsetId),
                eq(mutualOffsets.companyId, observed.companyId),
              ),
            )
            .limit(1)
            .for("update");

          if (!offset) {
            return fail({
              message: t("errors.notFound.description"),
              errorType: ErrorResponseTypes.NOT_FOUND,
            });
          }

          const allocations = await tx
            .select()
            .from(mutualOffsetAllocations)
            .where(eq(mutualOffsetAllocations.offsetId, offset.id))
            .orderBy(
              asc(mutualOffsetAllocations.side),
              asc(mutualOffsetAllocations.documentNumber),
              asc(mutualOffsetAllocations.id),
            );

          const notice = buildDraftNettingNotice(
            {
              offsetNumber: offset.offsetNumber,
              offsetDate: offset.offsetDate,
              companyName: companyMeta.name,
              counterpartyName: offset.counterpartyName,
              counterpartyTaxId: offset.counterpartyTaxId,
              currency: offset.currency,
              totalOffsetCents: offset.totalOffsetCents,
              writtenNoticeReference: offset.writtenNoticeReference,
              allocations: allocations.map((alloc) => ({
                side: alloc.side,
                documentNumber: alloc.documentNumber,
                openBeforeCents: alloc.openBeforeCents,
                allocatedCents: alloc.allocatedCents,
              })),
            },
            t,
            locale,
          );

          if (data.action === "POST") {
            // Idempotent replay when already posted with the same idempotencyKey
            if (offset.status === "POSTED") {
              if (
                data.idempotencyKey &&
                offset.postIdempotencyKey === data.idempotencyKey
              ) {
                const settlementIds = allocations
                  .map((alloc) => alloc.settlementJournalEntryId)
                  .filter((id): id is string => Boolean(id));
                return success({
                  id: offset.id,
                  offsetNumber: offset.offsetNumber,
                  status: "POSTED",
                  currency: offset.currency,
                  totalOffsetCents: offset.totalOffsetCents,
                  totalOffsetFormatted: formatCentsDecimal(
                    offset.totalOffsetCents,
                  ),
                  journalEntryId: offset.journalEntryId,
                  reversalJournalEntryId: offset.reversalJournalEntryId,
                  settlementJournalEntryIds: settlementIds,
                  reversalJournalEntryIds: [],
                  postedAt: offset.postedAt,
                  reversedAt: offset.reversedAt,
                  idempotentReplay: true,
                  noticeDisclaimer: notice.disclaimer,
                  noticeMarkdown: notice.markdownText,
                });
              }
              return fail({
                message: t("errors.alreadyPosted"),
                errorType: ErrorResponseTypes.CONFLICT,
              });
            }

            if (offset.status !== "DRAFT") {
              return fail({
                message: t("errors.alreadyReversed"),
                errorType: ErrorResponseTypes.CONFLICT,
              });
            }

            if (data.idempotencyKey) {
              const [conflicting] = await tx
                .select({ id: mutualOffsets.id })
                .from(mutualOffsets)
                .where(
                  and(
                    eq(mutualOffsets.companyId, offset.companyId),
                    eq(mutualOffsets.postIdempotencyKey, data.idempotencyKey),
                    ne(mutualOffsets.id, offset.id),
                  ),
                )
                .limit(1);
              if (conflicting) {
                return fail({
                  message: t("errors.idempotencyConflict"),
                  errorType: ErrorResponseTypes.CONFLICT,
                });
              }
            }

            const offsetDate = parseIsoCalendarDate(offset.offsetDate);
            if (!offsetDate) {
              return fail({
                message: t("errors.invalidDate"),
                errorType: ErrorResponseTypes.VALIDATION_ERROR,
              });
            }

            const period = await findOpenPeriod(
              tx,
              offset.companyId,
              offsetDate,
            );
            if (!period) {
              return fail({
                message: t("errors.periodClosed"),
                errorType: ErrorResponseTypes.CONFLICT,
              });
            }

            const receivableAllocs = allocations.filter(
              (alloc): alloc is typeof alloc & { invoiceId: string } =>
                alloc.side === "RECEIVABLE" && alloc.invoiceId !== null,
            );
            const payableAllocs = allocations.filter(
              (alloc): alloc is typeof alloc & { billId: string } =>
                alloc.side === "PAYABLE" && alloc.billId !== null,
            );

            if (receivableAllocs.length === 0 || payableAllocs.length === 0) {
              return fail({
                message: t("errors.emptyAllocations"),
                errorType: ErrorResponseTypes.VALIDATION_ERROR,
              });
            }

            const invoiceIds = receivableAllocs.map((alloc) => alloc.invoiceId);
            const billIds = payableAllocs.map((alloc) => alloc.billId);

            // Lock all referenced invoices and bills before live open-balance checks
            await tx
              .select({ id: paymentInvoices.id })
              .from(paymentInvoices)
              .where(
                and(
                  eq(paymentInvoices.companyId, offset.companyId),
                  inArray(paymentInvoices.id, invoiceIds),
                ),
              )
              .for("update");
            await tx
              .select({ id: paymentBills.id })
              .from(paymentBills)
              .where(
                and(
                  eq(paymentBills.companyId, offset.companyId),
                  inArray(paymentBills.id, billIds),
                ),
              )
              .for("update");

            const [liveInvoices, liveBills] = await Promise.all([
              loadLiveInvoices(tx, offset.companyId, { invoiceIds }),
              loadLiveBills(tx, offset.companyId, { billIds }),
            ]);
            const invoiceMap = new Map(
              liveInvoices.map((inv) => [inv.id, inv]),
            );
            const billMap = new Map(liveBills.map((bill) => [bill.id, bill]));

            const receivableCandidates = [];
            for (const alloc of receivableAllocs) {
              const invoice = invoiceMap.get(alloc.invoiceId);
              if (
                !invoice ||
                invoice.status !== InvoiceStatus.OPEN ||
                invoice.openCents <= 0
              ) {
                return fail({
                  message: t("errors.documentUnavailable"),
                  errorType: ErrorResponseTypes.CONFLICT,
                });
              }
              receivableCandidates.push({
                documentId: invoice.id,
                documentNumber: invoice.documentNumber,
                currency: invoice.currency,
                allocatedCents: alloc.allocatedCents,
                liveOpenCents: invoice.openCents,
              });
            }

            const payableCandidates = [];
            for (const alloc of payableAllocs) {
              const bill = billMap.get(alloc.billId);
              if (
                !bill ||
                bill.status !== BillStatus.APPROVED ||
                bill.paidAt !== null ||
                bill.openCents <= 0
              ) {
                return fail({
                  message: t("errors.documentUnavailable"),
                  errorType: ErrorResponseTypes.CONFLICT,
                });
              }
              const atBank = await refuseBillInRun(
                tx,
                {
                  id: bill.id,
                  companyId: offset.companyId,
                  openCents: bill.openCents,
                },
                locale,
                { onlyAtBank: true },
              );
              if (atBank) {
                return atBank;
              }
              payableCandidates.push({
                documentId: bill.id,
                documentNumber: bill.documentNumber,
                currency: bill.currency,
                allocatedCents: alloc.allocatedCents,
                liveOpenCents: bill.openCents,
              });
            }

            const validation = validateOffsetAllocations({
              currency: offset.currency,
              receivables: receivableCandidates,
              payables: payableCandidates,
            });
            if (
              !validation.ok ||
              validation.totalOffsetCents !== offset.totalOffsetCents
            ) {
              return fail({
                message: !validation.ok
                  ? translateOffsetValidationError(
                      t,
                      validation.code,
                      validation.documentNumber,
                    )
                  : t("errors.unbalancedAllocations"),
                errorType: ErrorResponseTypes.CONFLICT,
              });
            }

            const accountsValid = await haveCompanyAccounts(
              tx,
              offset.companyId,
              [offset.arAccountId, offset.apAccountId],
            );
            if (!accountsValid) {
              return fail({
                message: t("errors.controlAccountInvalid"),
                errorType: ErrorResponseTypes.VALIDATION_ERROR,
              });
            }

            const clearingAccountId = await ensureOffsetClearingAccount(
              tx,
              offset.companyId,
            );
            if (!clearingAccountId) {
              return fail({
                message: t("errors.settlementPostingFailed"),
                errorType: ErrorResponseTypes.INTERNAL_ERROR,
              });
            }

            const functionalCurrency = (
              companyRow.currency ?? "EUR"
            ).toUpperCase();
            const offsetCurrency = offset.currency.toUpperCase();
            let exchangeRate = 1;
            if (offsetCurrency !== functionalCurrency) {
              const resolvedRate = await lookupExchangeRate(
                tx,
                offsetCurrency,
                functionalCurrency,
                offsetDate,
                offset.companyId,
              );
              if (
                !resolvedRate ||
                !Number.isFinite(resolvedRate.rate) ||
                resolvedRate.rate <= 0
              ) {
                return fail({
                  message: t("errors.settlementPostingFailed"),
                  errorType: ErrorResponseTypes.VALIDATION_ERROR,
                });
              }
              exchangeRate = resolvedRate.rate;
            }

            const arFunctionalAmounts =
              offsetCurrency === functionalCurrency
                ? receivableAllocs.map((alloc) => alloc.allocatedCents / 100)
                : computeCumulativeFunctionalAmounts(
                    receivableAllocs.map((alloc) => alloc.allocatedCents),
                    exchangeRate,
                  );
            const apFunctionalAmounts =
              offsetCurrency === functionalCurrency
                ? payableAllocs.map((alloc) => alloc.allocatedCents / 100)
                : computeCumulativeFunctionalAmounts(
                    payableAllocs.map((alloc) => alloc.allocatedCents),
                    exchangeRate,
                  );

            const now = new Date();
            const settlementJournalEntryIds: string[] = [];
            const auditMemo = `offsetId:${offset.id};offsetNumber:${offset.offsetNumber}`;

            // 1. Post AR_PAYMENT entries: Dr OFFSET-CLR / Cr AR Control
            for (const [idx, alloc] of receivableAllocs.entries()) {
              const invoice = invoiceMap.get(alloc.invoiceId);
              const functionalAmount =
                arFunctionalAmounts[idx] ?? alloc.allocatedCents / 100;
              const entryId = await insertBalancedSettlementEntry(tx, {
                companyId: offset.companyId,
                periodId: period.id,
                date: offsetDate,
                description: `Mutual offset ${offset.offsetNumber} — AR ${alloc.documentNumber} (${offset.counterpartyName})`,
                memo: auditMemo,
                sourceType: JournalSourceType.AR_PAYMENT,
                sourceId: alloc.invoiceId,
                postedByUserId: userId,
                debitAccountId: clearingAccountId,
                creditAccountId: offset.arAccountId,
                amount: alloc.allocatedCents / 100,
                currency: offsetCurrency,
                functionalAmount,
                functionalCurrency,
                exchangeRate,
              });
              if (!entryId) {
                return fail({
                  message: t("errors.settlementPostingFailed"),
                  errorType: ErrorResponseTypes.INTERNAL_ERROR,
                });
              }
              settlementJournalEntryIds.push(entryId);

              await tx
                .update(mutualOffsetAllocations)
                .set({
                  openBeforeCents: invoice?.openCents ?? alloc.openBeforeCents,
                  settlementJournalEntryId: entryId,
                })
                .where(eq(mutualOffsetAllocations.id, alloc.id));

              if (invoice && alloc.allocatedCents === invoice.openCents) {
                await tx
                  .update(paymentInvoices)
                  .set({
                    status: InvoiceStatus.PAID,
                    paidAt: offsetDate,
                    updatedAt: now,
                  })
                  .where(eq(paymentInvoices.id, alloc.invoiceId));
              }
            }

            // 2. Post AP_PAYMENT entries: Dr AP Control / Cr OFFSET-CLR
            for (const [idx, alloc] of payableAllocs.entries()) {
              const bill = billMap.get(alloc.billId);
              const functionalAmount =
                apFunctionalAmounts[idx] ?? alloc.allocatedCents / 100;
              const entryId = await insertBalancedSettlementEntry(tx, {
                companyId: offset.companyId,
                periodId: period.id,
                date: offsetDate,
                description: `Mutual offset ${offset.offsetNumber} — AP ${alloc.documentNumber} (${offset.counterpartyName})`,
                memo: auditMemo,
                sourceType: JournalSourceType.AP_PAYMENT,
                sourceId: alloc.billId,
                postedByUserId: userId,
                debitAccountId: offset.apAccountId,
                creditAccountId: clearingAccountId,
                amount: alloc.allocatedCents / 100,
                currency: offsetCurrency,
                functionalAmount,
                functionalCurrency,
                exchangeRate,
              });
              if (!entryId) {
                return fail({
                  message: t("errors.settlementPostingFailed"),
                  errorType: ErrorResponseTypes.INTERNAL_ERROR,
                });
              }
              settlementJournalEntryIds.push(entryId);

              await tx
                .update(mutualOffsetAllocations)
                .set({
                  openBeforeCents: bill?.openCents ?? alloc.openBeforeCents,
                  settlementJournalEntryId: entryId,
                })
                .where(eq(mutualOffsetAllocations.id, alloc.id));

              if (bill && alloc.allocatedCents === bill.openCents) {
                await tx
                  .update(paymentBills)
                  .set({
                    status: BillStatus.PAID,
                    paidAt: offsetDate,
                    updatedAt: now,
                  })
                  .where(eq(paymentBills.id, alloc.billId));
              }
            }

            const primaryJournalEntryId = settlementJournalEntryIds[0] ?? null;

            await tx
              .update(mutualOffsets)
              .set({
                status: "POSTED",
                journalEntryId: primaryJournalEntryId,
                postedByUserId: userId,
                postedAt: now,
                postIdempotencyKey: data.idempotencyKey ?? null,
                updatedAt: now,
              })
              .where(eq(mutualOffsets.id, offset.id));

            logger.info("Mutual AR/AP offset posted", {
              offsetId: offset.id,
              offsetNumber: offset.offsetNumber,
              companyId: offset.companyId,
              totalOffsetCents: offset.totalOffsetCents,
              settlementCount: settlementJournalEntryIds.length,
            });
            return success({
              id: offset.id,
              offsetNumber: offset.offsetNumber,
              status: "POSTED",
              currency: offset.currency,
              totalOffsetCents: offset.totalOffsetCents,
              totalOffsetFormatted: formatCentsDecimal(offset.totalOffsetCents),
              journalEntryId: primaryJournalEntryId,
              reversalJournalEntryId: null,
              settlementJournalEntryIds,
              reversalJournalEntryIds: [],
              postedAt: now,
              reversedAt: null,
              idempotentReplay: false,
              noticeDisclaimer: notice.disclaimer,
              noticeMarkdown: notice.markdownText,
            });
          }

          // Branch 2: action === "REVERSE"
          if (offset.status === "REVERSED") {
            if (
              data.idempotencyKey &&
              offset.reversalIdempotencyKey === data.idempotencyKey
            ) {
              const settlementIds = allocations
                .map((alloc) => alloc.settlementJournalEntryId)
                .filter((id): id is string => Boolean(id));
              const existingReversals =
                settlementIds.length > 0
                  ? await tx
                      .select({ id: journalEntries.id })
                      .from(journalEntries)
                      .where(
                        and(
                          eq(journalEntries.companyId, offset.companyId),
                          inArray(journalEntries.reversalOfId, settlementIds),
                        ),
                      )
                  : [];
              return success({
                id: offset.id,
                offsetNumber: offset.offsetNumber,
                status: "REVERSED",
                currency: offset.currency,
                totalOffsetCents: offset.totalOffsetCents,
                totalOffsetFormatted: formatCentsDecimal(
                  offset.totalOffsetCents,
                ),
                journalEntryId: offset.journalEntryId,
                reversalJournalEntryId: offset.reversalJournalEntryId,
                settlementJournalEntryIds: settlementIds,
                reversalJournalEntryIds: existingReversals.map((r) => r.id),
                postedAt: offset.postedAt,
                reversedAt: offset.reversedAt,
                idempotentReplay: true,
                noticeDisclaimer: notice.disclaimer,
                noticeMarkdown: notice.markdownText,
              });
            }
            return fail({
              message: t("errors.alreadyReversed"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }

          if (offset.status !== "POSTED") {
            return fail({
              message: t("errors.notPosted"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }

          if (data.idempotencyKey) {
            const [conflicting] = await tx
              .select({ id: mutualOffsets.id })
              .from(mutualOffsets)
              .where(
                and(
                  eq(mutualOffsets.companyId, offset.companyId),
                  eq(mutualOffsets.reversalIdempotencyKey, data.idempotencyKey),
                  ne(mutualOffsets.id, offset.id),
                ),
              )
              .limit(1);
            if (conflicting) {
              return fail({
                message: t("errors.idempotencyConflict"),
                errorType: ErrorResponseTypes.CONFLICT,
              });
            }
          }

          const offsetDate = parseIsoCalendarDate(offset.offsetDate);
          const reversalDate = data.reversalDate
            ? parseIsoCalendarDate(data.reversalDate)
            : offsetDate;
          if (
            !offsetDate ||
            !reversalDate ||
            accountingDay(reversalDate) < accountingDay(offsetDate)
          ) {
            return fail({
              message: t("errors.invalidReversalDate"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }

          const period = await findOpenPeriod(
            tx,
            offset.companyId,
            reversalDate,
          );
          if (!period) {
            return fail({
              message: t("errors.periodClosed"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }

          const settlementIds = allocations
            .map((alloc) => alloc.settlementJournalEntryId)
            .filter((id): id is string => Boolean(id));
          if (settlementIds.length === 0) {
            return fail({
              message: t("errors.settlementReversalFailed"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }

          const originalEntries = await tx
            .select()
            .from(journalEntries)
            .where(
              and(
                eq(journalEntries.companyId, offset.companyId),
                inArray(journalEntries.id, settlementIds),
              ),
            )
            .orderBy(asc(journalEntries.createdAt), asc(journalEntries.id))
            .for("update");

          if (originalEntries.length !== settlementIds.length) {
            return fail({
              message: t("errors.settlementReversalFailed"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }

          for (const entry of originalEntries) {
            if (
              entry.status !== JournalEntryStatus.POSTED ||
              entry.reversedById !== null
            ) {
              return fail({
                message: t("errors.alreadyReversed"),
                errorType: ErrorResponseTypes.CONFLICT,
              });
            }
            if (
              await hasMatchedBankJournalEntry(tx, offset.companyId, entry.id)
            ) {
              return fail({
                message: t("errors.bankMatchedSettlement"),
                errorType: ErrorResponseTypes.CONFLICT,
              });
            }
          }

          const invoiceIds = allocations
            .map((alloc) => alloc.invoiceId)
            .filter((id): id is string => Boolean(id));
          const billIds = allocations
            .map((alloc) => alloc.billId)
            .filter((id): id is string => Boolean(id));

          if (invoiceIds.length > 0) {
            await tx
              .select({ id: paymentInvoices.id })
              .from(paymentInvoices)
              .where(
                and(
                  eq(paymentInvoices.companyId, offset.companyId),
                  inArray(paymentInvoices.id, invoiceIds),
                ),
              )
              .for("update");
          }
          if (billIds.length > 0) {
            await tx
              .select({ id: paymentBills.id })
              .from(paymentBills)
              .where(
                and(
                  eq(paymentBills.companyId, offset.companyId),
                  inArray(paymentBills.id, billIds),
                ),
              )
              .for("update");
          }

          const reversalMemo =
            data.reversalReason?.trim() ||
            `Reversal of mutual offset ${offset.offsetNumber}`;
          const reversalJournalEntryIds: string[] = [];

          for (const original of originalEntries) {
            const lines = await tx
              .select()
              .from(journalEntryLines)
              .where(eq(journalEntryLines.journalEntryId, original.id))
              .orderBy(asc(journalEntryLines.sortOrder));

            const reversal = await writeJournalReversal(tx, original, lines, {
              periodId: period.id,
              date: reversalDate,
              userId,
              memo: reversalMemo,
              description: `Reversal of ${original.entryNumber}: ${original.description}`,
            });
            if (!reversal) {
              return fail({
                message: t("errors.settlementReversalFailed"),
                errorType: ErrorResponseTypes.INTERNAL_ERROR,
              });
            }
            reversalJournalEntryIds.push(reversal.id);
          }

          const now = new Date();

          // Restore invoice statuses & open balances
          if (invoiceIds.length > 0) {
            const restoredInvoices = await loadLiveInvoices(
              tx,
              offset.companyId,
              { invoiceIds },
            );
            for (const invoice of restoredInvoices) {
              if (
                invoice.status === InvoiceStatus.PAID &&
                invoice.openCents > 0
              ) {
                await tx
                  .update(paymentInvoices)
                  .set({
                    status: InvoiceStatus.OPEN,
                    paidAt: null,
                    updatedAt: now,
                  })
                  .where(eq(paymentInvoices.id, invoice.id));
              }
            }
          }

          // Restore bill statuses & open balances
          if (billIds.length > 0) {
            const restoredBills = await loadLiveBills(tx, offset.companyId, {
              billIds,
            });
            for (const bill of restoredBills) {
              if (bill.status === BillStatus.PAID && bill.openCents > 0) {
                await tx
                  .update(paymentBills)
                  .set({
                    status: BillStatus.APPROVED,
                    paidAt: null,
                    updatedAt: now,
                  })
                  .where(eq(paymentBills.id, bill.id));
              }
            }
          }

          const primaryReversalId = reversalJournalEntryIds[0] ?? null;

          await tx
            .update(mutualOffsets)
            .set({
              status: "REVERSED",
              reversalJournalEntryId: primaryReversalId,
              reversedAt: now,
              reversalIdempotencyKey: data.idempotencyKey ?? null,
              updatedAt: now,
            })
            .where(eq(mutualOffsets.id, offset.id));

          logger.info("Mutual AR/AP offset reversed", {
            offsetId: offset.id,
            offsetNumber: offset.offsetNumber,
            companyId: offset.companyId,
            reversalCount: reversalJournalEntryIds.length,
          });
          return success({
            id: offset.id,
            offsetNumber: offset.offsetNumber,
            status: "REVERSED",
            currency: offset.currency,
            totalOffsetCents: offset.totalOffsetCents,
            totalOffsetFormatted: formatCentsDecimal(offset.totalOffsetCents),
            journalEntryId: offset.journalEntryId,
            reversalJournalEntryId: primaryReversalId,
            settlementJournalEntryIds: settlementIds,
            reversalJournalEntryIds,
            postedAt: offset.postedAt,
            reversedAt: now,
            idempotentReplay: false,
            noticeDisclaimer: notice.disclaimer,
            noticeMarkdown: notice.markdownText,
          });
        });
      if (result.success && result.data.status === "POSTED") {
        await followSettledBills(observed.companyId, logger);
      }
      return result;
    } catch (error) {
      logger.error(
        "Failed to post or reverse mutual AR/AP offset",
        parseError(error),
      );
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
