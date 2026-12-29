/**
 * External Payroll Journal Import Post & Reverse Repository
 *
 * POST: books ONE balanced multi-leg journal entry per RECONCILED batch
 *   Dr  gross wage expense, employer social and health expense
 *   Cr  net wages, income tax, social fund (employee + employer),
 *       health fund (employee + employer), other deductions
 * under the company ledger lock, inside an open period, using the company's
 * configured payroll account mapping. The balance is re-verified from the
 * stored lines (never from the stored flag).
 *
 * REVERSE: mirrors the posted entry with `writeJournalReversal`.
 *
 * Every validation runs before the first write. Failures after a write use
 * `tx.rollback()` (Drizzle commits on a normal return).
 */

import "server-only";

import { and, asc, eq, ne } from "drizzle-orm";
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
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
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
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { hasMatchedBankJournalEntry } from "@/finance/bank/matching/reversal-guard";

import {
  type PayrollImportBatch,
  payrollImportBatches,
  payrollImportLines,
} from "../../db";
import { PAYROLL_LEG_KEYS, type PayrollLegKey } from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  buildPayrollGlPreview,
  computeLineDiscrepancyCents,
  type ParsedPayrollLine,
  parseIsoCalendarDate,
  summarizePayrollLines,
  translateLegsToFunctionalCents,
} from "../../parser";
import { loadPayrollMapping, toMappingAccounts } from "../../shared";
import type {
  PayrollPostRequestOutput,
  PayrollPostResponseOutput,
  PayrollPostUrlPathParams,
} from "./definition";

type JournalLineView = PayrollPostResponseOutput["journalLines"][number];

function legKeyFromDescription(
  description: string | null,
): PayrollLegKey | null {
  if (!description) {
    return null;
  }
  return (
    PAYROLL_LEG_KEYS.find((leg) => description.endsWith(` ${leg}`)) ?? null
  );
}

async function loadJournalLineViews(
  tx: LedgerTransaction,
  journalEntryId: string | null,
): Promise<JournalLineView[]> {
  if (!journalEntryId) {
    return [];
  }
  const rows = await tx
    .select({
      type: journalEntryLines.type,
      amount: journalEntryLines.amount,
      description: journalEntryLines.description,
      code: accountNodes.code,
      name: accountNodes.name,
    })
    .from(journalEntryLines)
    .innerJoin(accountNodes, eq(accountNodes.id, journalEntryLines.accountId))
    .where(eq(journalEntryLines.journalEntryId, journalEntryId))
    .orderBy(asc(journalEntryLines.sortOrder));
  return rows.map((row) => ({
    legKey: legKeyFromDescription(row.description),
    side: row.type === LineType.DEBIT ? "DEBIT" : "CREDIT",
    accountCode: row.code,
    accountName: row.name,
    amountCents: Math.round(row.amount * 100),
  }));
}

function toResponse(
  batch: PayrollImportBatch,
  overrides: {
    status: PayrollImportBatch["status"];
    journalEntryId: string | null;
    reversalJournalEntryId: string | null;
    postedAt: Date | null;
    reversedAt: Date | null;
  },
  journalLines: JournalLineView[],
  idempotentReplay: boolean,
  disclaimer: string,
): PayrollPostResponseOutput {
  return {
    id: batch.id,
    batchNumber: batch.batchNumber,
    status: overrides.status,
    currency: batch.currency,
    totalGrossCents: batch.totalGrossCents,
    totalNetPayableCents: batch.totalNetPayableCents,
    journalEntryId: overrides.journalEntryId,
    reversalJournalEntryId: overrides.reversalJournalEntryId,
    postedAt: overrides.postedAt,
    reversedAt: overrides.reversedAt,
    idempotentReplay,
    disclaimer,
    journalLines,
  };
}

export class PayrollPostRepository {
  static async postOrReverseBatch(
    userId: string,
    urlPathParams: PayrollPostUrlPathParams,
    data: PayrollPostRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<PayrollPostResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    let rollbackFailure: ResponseType<PayrollPostResponseOutput> | null = null;

    try {
      const [observed] = await db
        .select({
          id: payrollImportBatches.id,
          companyId: payrollImportBatches.companyId,
        })
        .from(payrollImportBatches)
        .where(eq(payrollImportBatches.id, urlPathParams.batchId))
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

      const idempotencyKey = data.idempotencyKey?.trim() || null;
      const disclaimer = t("disclaimer");

      return await db.transaction(async (tx) => {
        const company = await lockLedgerCompany(tx, observed.companyId);
        if (!company) {
          return fail({
            message: t("errors.forbidden.description"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }

        const [batch] = await tx
          .select()
          .from(payrollImportBatches)
          .where(
            and(
              eq(payrollImportBatches.id, urlPathParams.batchId),
              eq(payrollImportBatches.companyId, observed.companyId),
            ),
          )
          .limit(1)
          .for("update");

        if (!batch) {
          return fail({
            message: t("errors.notFound.description"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }

        // ---------------------------------------------------------------
        // POST
        // ---------------------------------------------------------------
        if (data.action === "POST") {
          if (batch.status === "POSTED") {
            if (idempotencyKey && batch.postIdempotencyKey === idempotencyKey) {
              return success(
                toResponse(
                  batch,
                  {
                    status: "POSTED",
                    journalEntryId: batch.journalEntryId,
                    reversalJournalEntryId: batch.reversalJournalEntryId,
                    postedAt: batch.postedAt,
                    reversedAt: batch.reversedAt,
                  },
                  await loadJournalLineViews(tx, batch.journalEntryId),
                  true,
                  disclaimer,
                ),
              );
            }
            return fail({
              message: t("errors.alreadyPosted"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }
          if (batch.status === "REVERSED") {
            return fail({
              message: t("errors.alreadyReversed"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }
          if (batch.status !== "RECONCILED") {
            return fail({
              message: t("errors.unbalancedBatch"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }

          if (idempotencyKey) {
            const [conflicting] = await tx
              .select({ id: payrollImportBatches.id })
              .from(payrollImportBatches)
              .where(
                and(
                  eq(payrollImportBatches.companyId, batch.companyId),
                  eq(payrollImportBatches.postIdempotencyKey, idempotencyKey),
                  ne(payrollImportBatches.id, batch.id),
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

          // Re-verify the balance from the stored lines.
          const storedLines = await tx
            .select()
            .from(payrollImportLines)
            .where(eq(payrollImportLines.batchId, batch.id));
          const recomputed: ParsedPayrollLine[] = storedLines.map((line) => ({
            employeeRef: line.employeeRef,
            costCentreCode: line.costCentreCode,
            grossCents: line.grossCents,
            employerSocialCents: line.employerSocialCents,
            employerHealthCents: line.employerHealthCents,
            employeeSocialCents: line.employeeSocialCents,
            employeeHealthCents: line.employeeHealthCents,
            incomeTaxCents: line.incomeTaxCents,
            otherDeductionsCents: line.otherDeductionsCents,
            netPayableCents: line.netPayableCents,
            lineDiscrepancyCents: computeLineDiscrepancyCents(line),
          }));
          const totals = summarizePayrollLines(recomputed);
          if (
            !totals.isBalanced ||
            totals.employeeCount !== batch.employeeCount ||
            totals.totalGrossCents !== batch.totalGrossCents ||
            totals.totalNetPayableCents !== batch.totalNetPayableCents ||
            totals.totalEmployerSocialCents !==
              batch.totalEmployerSocialCents ||
            totals.totalEmployerHealthCents !==
              batch.totalEmployerHealthCents ||
            totals.totalEmployeeSocialCents !==
              batch.totalEmployeeSocialCents ||
            totals.totalEmployeeHealthCents !==
              batch.totalEmployeeHealthCents ||
            totals.totalIncomeTaxCents !== batch.totalIncomeTaxCents ||
            totals.totalOtherDeductionsCents !== batch.totalOtherDeductionsCents
          ) {
            return fail({
              message: t("errors.unbalancedBatch"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }

          const payDate = parseIsoCalendarDate(batch.payDate);
          if (!payDate) {
            return fail({
              message: t("errors.invalidDate"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }

          const period = await findOpenPeriod(tx, batch.companyId, payDate);
          if (!period) {
            return fail({
              message: t("errors.periodClosed"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }

          const mapping = toMappingAccounts(
            await loadPayrollMapping(tx, batch.companyId),
          );
          if (!mapping) {
            return fail({
              message: t("errors.mappingMissing"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }

          const preview = buildPayrollGlPreview({ totals, mapping });
          if (preview.missingOtherDeductionsAccount) {
            return fail({
              message: t("errors.mappingOtherDeductionsMissing"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }
          if (!preview.isBalanced) {
            return fail({
              message: t("errors.unbalancedBatch"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }

          const accountsValid = await haveCompanyAccounts(
            tx,
            batch.companyId,
            preview.legs.map((leg) => leg.accountId),
          );
          if (!accountsValid) {
            return fail({
              message: t("errors.mappingAccountInvalid"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }

          // Single-currency entry: translate to the functional currency.
          const functionalCurrency = (company.currency ?? "EUR").toUpperCase();
          const batchCurrency = batch.currency.toUpperCase();
          let exchangeRate = 1;
          if (batchCurrency !== functionalCurrency) {
            const resolvedRate = await lookupExchangeRate(
              tx,
              batchCurrency,
              functionalCurrency,
              payDate,
              observed.companyId,
            );
            if (
              !resolvedRate ||
              !Number.isFinite(resolvedRate.rate) ||
              resolvedRate.rate <= 0
            ) {
              return fail({
                message: t("errors.exchangeRateMissing", {
                  from: batchCurrency,
                  to: functionalCurrency,
                }),
                errorType: ErrorResponseTypes.CONFLICT,
              });
            }
            exchangeRate = resolvedRate.rate;
          }

          const functionalCents =
            batchCurrency === functionalCurrency
              ? preview.legs.map((leg) => leg.amountCents)
              : translateLegsToFunctionalCents(preview.legs, exchangeRate);
          if (!functionalCents) {
            return fail({
              message: t("errors.postingFailed"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }

          const journalLines = preview.legs.map((leg, index) => ({
            accountId: leg.accountId,
            type: leg.side === "DEBIT" ? LineType.DEBIT : LineType.CREDIT,
            amount: leg.amountCents / 100,
            currency: batchCurrency,
            functionalAmount: (functionalCents[index] ?? 0) / 100,
            functionalCurrency,
            exchangeRate,
            description: `${batch.batchNumber} ${leg.legKey}`,
            sortOrder: index,
          }));

          const issue = validateJournalLines(journalLines, functionalCurrency);
          if (issue) {
            return fail({
              message: t("errors.postingFailed"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }

          // ---- first write ------------------------------------------------
          const entryNumber = await nextJournalEntryNumber(
            tx,
            batch.companyId,
            payDate,
          );
          const now = new Date();
          const [entry] = await tx
            .insert(journalEntries)
            .values({
              companyId: batch.companyId,
              periodId: period.id,
              entryNumber,
              date: payDate,
              description: `PAYROLL ${batch.batchNumber} ${batch.payrollPeriod}`,
              memo: `batchId:${batch.id};sha256:${batch.sourceSha256 ?? ""}`,
              status: JournalEntryStatus.POSTED,
              sourceType: JournalSourceType.MANUAL,
              sourceId: batch.id,
              postedAt: now,
              postedByUserId: userId,
            })
            .returning({ id: journalEntries.id });

          if (!entry) {
            rollbackFailure = fail({
              message: t("errors.postingFailed"),
              errorType: ErrorResponseTypes.INTERNAL_ERROR,
            });
            return tx.rollback();
          }

          await tx.insert(journalEntryLines).values(
            journalLines.map((line) => ({
              ...line,
              journalEntryId: entry.id,
            })),
          );

          await tx
            .update(payrollImportBatches)
            .set({
              status: "POSTED",
              journalEntryId: entry.id,
              postIdempotencyKey: idempotencyKey,
              postedAt: now,
              updatedAt: now,
            })
            .where(eq(payrollImportBatches.id, batch.id));

          logger.info("Payroll batch posted to GL", {
            batchId: batch.id,
            batchNumber: batch.batchNumber,
            companyId: batch.companyId,
            journalEntryId: entry.id,
            legCount: journalLines.length,
          });

          return success(
            toResponse(
              batch,
              {
                status: "POSTED",
                journalEntryId: entry.id,
                reversalJournalEntryId: null,
                postedAt: now,
                reversedAt: null,
              },
              await loadJournalLineViews(tx, entry.id),
              false,
              disclaimer,
            ),
          );
        }

        // ---------------------------------------------------------------
        // REVERSE
        // ---------------------------------------------------------------
        if (batch.status === "REVERSED") {
          if (
            idempotencyKey &&
            batch.reversalIdempotencyKey === idempotencyKey
          ) {
            return success(
              toResponse(
                batch,
                {
                  status: "REVERSED",
                  journalEntryId: batch.journalEntryId,
                  reversalJournalEntryId: batch.reversalJournalEntryId,
                  postedAt: batch.postedAt,
                  reversedAt: batch.reversedAt,
                },
                await loadJournalLineViews(tx, batch.journalEntryId),
                true,
                disclaimer,
              ),
            );
          }
          return fail({
            message: t("errors.alreadyReversed"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        if (batch.status !== "POSTED" || !batch.journalEntryId) {
          return fail({
            message: t("errors.notPosted"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }

        if (idempotencyKey) {
          const [conflicting] = await tx
            .select({ id: payrollImportBatches.id })
            .from(payrollImportBatches)
            .where(
              and(
                eq(payrollImportBatches.companyId, batch.companyId),
                eq(payrollImportBatches.reversalIdempotencyKey, idempotencyKey),
                ne(payrollImportBatches.id, batch.id),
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

        const payDate = parseIsoCalendarDate(batch.payDate);
        const reversalDate = data.reversalDate
          ? parseIsoCalendarDate(data.reversalDate)
          : payDate;
        if (
          !payDate ||
          !reversalDate ||
          accountingDay(reversalDate) < accountingDay(payDate)
        ) {
          return fail({
            message: t("errors.invalidReversalDate"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }

        const period = await findOpenPeriod(tx, batch.companyId, reversalDate);
        if (!period) {
          return fail({
            message: t("errors.periodClosed"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }

        const [original] = await tx
          .select()
          .from(journalEntries)
          .where(
            and(
              eq(journalEntries.companyId, batch.companyId),
              eq(journalEntries.id, batch.journalEntryId),
            ),
          )
          .limit(1)
          .for("update");

        if (
          !original ||
          original.status !== JournalEntryStatus.POSTED ||
          original.reversedById !== null
        ) {
          return fail({
            message: t("errors.alreadyReversed"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        if (
          await hasMatchedBankJournalEntry(tx, batch.companyId, original.id)
        ) {
          return fail({
            message: t("errors.bankMatchedEntry"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }

        const originalLines = await tx
          .select()
          .from(journalEntryLines)
          .where(eq(journalEntryLines.journalEntryId, original.id))
          .orderBy(asc(journalEntryLines.sortOrder));

        // ---- first write --------------------------------------------------
        const reversal = await writeJournalReversal(
          tx,
          original,
          originalLines,
          {
            periodId: period.id,
            date: reversalDate,
            userId,
            memo:
              data.reversalReason?.trim() ||
              `Reversal of payroll batch ${batch.batchNumber}`,
            description: `Reversal of ${original.entryNumber}: ${original.description}`,
          },
        );
        if (!reversal) {
          rollbackFailure = fail({
            message: t("errors.reversalFailed"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
          return tx.rollback();
        }

        const now = new Date();
        await tx
          .update(payrollImportBatches)
          .set({
            status: "REVERSED",
            reversalJournalEntryId: reversal.id,
            reversalIdempotencyKey: idempotencyKey,
            reversedAt: now,
            updatedAt: now,
          })
          .where(eq(payrollImportBatches.id, batch.id));

        logger.info("Payroll batch reversed", {
          batchId: batch.id,
          batchNumber: batch.batchNumber,
          companyId: batch.companyId,
          reversalJournalEntryId: reversal.id,
        });

        return success(
          toResponse(
            batch,
            {
              status: "REVERSED",
              journalEntryId: batch.journalEntryId,
              reversalJournalEntryId: reversal.id,
              postedAt: batch.postedAt,
              reversedAt: now,
            },
            await loadJournalLineViews(tx, batch.journalEntryId),
            false,
            disclaimer,
          ),
        );
      });
    } catch (error) {
      if (rollbackFailure) {
        return rollbackFailure;
      }
      logger.error(
        "Failed to post or reverse payroll batch",
        parseError(error),
      );
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
