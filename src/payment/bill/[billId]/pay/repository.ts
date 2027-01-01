/**
 * Pays an approved supplier bill (fully or in part) from a bank or cash
 * account, or from the owner's private money, and posts the payment in the
 * same transaction. A payment may close a small residual with a
 * write-off or park an over-payment on the supplier advance account. A
 * payment from an account in another currency settles the bill at the
 * payment-date (or entered) rate; the payable clears at its booked value and
 * the difference posts as realized FX gain or loss.
 */

import "server-only";

import { and, eq, inArray, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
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
  AccountSubtype,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
} from "@/chart-of-accounts/enum";
import {
  type MissingExchangeRate,
  requireExchangeRate,
} from "@/chart-of-accounts/exchange-rates/ecb";
import { postJournalEntry } from "@/chart-of-accounts/shared/auto-post";
import { lockLedgerCompany } from "@/chart-of-accounts/shared/ledger-write";
import { loadCompanyOwnerEquityAccounts } from "@/chart-of-accounts/shared/owner-equity-db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { getBillPaymentsSubquery } from "@/finance/document-balance";
import {
  fxPaymentNote,
  type FxPaymentPlan,
  isCentAmount,
  planFxPayment,
} from "@/payment/fx-payment-plan";
import {
  buildSettlementLines,
  decimalToUnits,
  exceedsWriteOffLimit,
  findAdvanceAccount,
  findWriteOffAccount,
  remainingControlFunctionalUnits,
  toUnits,
  unitsToAmount,
} from "@/payment/settlement";
import {
  findSettlementRequest,
  saveSettlementRequest,
  settlementRequestIdentity,
  toStoredResponse,
} from "@/payment/settlement-requests";
import { getCountryProfile } from "@/tax/compliance/profiles";

import { paymentBills } from "../../../db";
import { BillStatus } from "../../../enum";
import { refuseBillInRun } from "../../payment-batch/check-payments";
import definitions, {
  type BillPayRequestOutput,
  type BillPayResponseOutput,
  type BillPayUrlPathParams,
} from "./definition";
import { scopedTranslation } from "./i18n";

export class BillPayRepository {
  static async payBill(
    userId: string,
    urlPathParams: BillPayUrlPathParams,
    data: BillPayRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
    /** The run that books its own payment, and what it saw open on the bill. */
    run?: { batchId: string; openCents: number },
  ): Promise<ResponseType<BillPayResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const missingRate = (
      missing: MissingExchangeRate,
    ): ReturnType<typeof fail> =>
      fail({
        message: t("post.errors.missingRate", {
          from: missing.fromCurrency,
          to: missing.toCurrency,
          date: missing.date,
        }),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });

    try {
      const requestedUnits =
        data.amount === undefined ? undefined : toUnits(data.amount);
      if (
        requestedUnits === null ||
        requestedUnits === 0 ||
        (data.paymentAmount !== undefined && !isCentAmount(data.paymentAmount))
      ) {
        return fail({
          message: t("post.errors.amountPrecision"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      if (
        !data.paymentCurrency &&
        (data.paymentAmount !== undefined || data.exchangeRate !== undefined)
      ) {
        return fail({
          message: t("post.errors.fxIncomplete"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const wantsWriteOff =
        data.writeOffAccountId !== undefined ||
        data.writeOffReason !== undefined;
      if (wantsWriteOff && (!data.writeOffAccountId || !data.writeOffReason)) {
        return fail({
          message: t("post.errors.writeOffIncomplete"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      if (wantsWriteOff && data.overpaymentAsAdvance) {
        return fail({
          message: t("post.errors.writeOffWithAdvance"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const [observedBill] = await db
        .select({ companyId: paymentBills.companyId })
        .from(paymentBills)
        .where(eq(paymentBills.id, urlPathParams.billId))
        .limit(1);

      if (!observedBill) {
        return fail({
          message: t("post.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      const authResult = await CompanyAuthRepository.requireMember(
        userId,
        observedBill.companyId,
        CompanyMemberRole.ACCOUNTANT,
        logger,
        locale,
      );
      if (!authResult.success) {
        return authResult;
      }

      return await db.transaction(async (tx) => {
        const companyRow = await lockLedgerCompany(tx, observedBill.companyId);
        const [bill] = await tx
          .select()
          .from(paymentBills)
          .where(
            and(
              eq(paymentBills.id, urlPathParams.billId),
              eq(paymentBills.companyId, observedBill.companyId),
            ),
          )
          .limit(1)
          .for("update");

        if (!bill) {
          return fail({
            message: t("post.errors.notFound.title"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }

        // A retry with the same key returns the first answer (a second
        // run would pay the bill twice).
        const requestIdentity = data.requestKey
          ? settlementRequestIdentity({
              companyId: bill.companyId,
              documentId: bill.id,
              requestKey: data.requestKey,
              operation: "bill.pay",
              parts: [
                data.amount ?? null,
                data.paidAt ? new Date(data.paidAt).toISOString() : null,
                data.accountNodeId?.toLowerCase() ?? null,
                data.writeOffAccountId?.toLowerCase() ?? null,
                data.writeOffReason ?? null,
                data.overpaymentAsAdvance === true,
                data.paymentCurrency ?? null,
                data.paymentAmount ?? null,
                data.exchangeRate ?? null,
              ],
            })
          : undefined;
        if (requestIdentity) {
          const prior = await findSettlementRequest(
            tx,
            requestIdentity,
            definitions.POST.responseSchema,
          );
          if (prior.kind === "conflict") {
            return fail({
              message: t("post.errors.requestKeyConflict"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }
          if (prior.kind === "replay") {
            return success(prior.response);
          }
        }

        if (bill.status !== BillStatus.APPROVED) {
          return fail({
            message: t("post.errors.conflict.title"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }

        const payableLines = bill.journalEntryId
          ? await tx
              .select({
                accountId: journalEntryLines.accountId,
                amount: journalEntryLines.amount,
                exchangeRate: journalEntryLines.exchangeRate,
                functionalAmount: journalEntryLines.functionalAmount,
              })
              .from(journalEntryLines)
              .innerJoin(
                journalEntries,
                eq(journalEntries.id, journalEntryLines.journalEntryId),
              )
              .innerJoin(
                accountNodes,
                eq(accountNodes.id, journalEntryLines.accountId),
              )
              .where(
                and(
                  eq(journalEntries.id, bill.journalEntryId),
                  eq(journalEntries.companyId, bill.companyId),
                  eq(journalEntries.sourceType, JournalSourceType.AP_BILL),
                  eq(journalEntries.sourceId, bill.id),
                  eq(journalEntries.status, JournalEntryStatus.POSTED),
                  eq(journalEntryLines.type, LineType.CREDIT),
                  eq(journalEntryLines.currency, bill.currency),
                  eq(accountNodes.companyId, bill.companyId),
                  eq(accountNodes.subtype, AccountSubtype.ACCOUNTS_PAYABLE),
                ),
              )
          : [];
        const [payableLine] = payableLines;
        if (payableLines.length !== 1 || payableLine?.amount !== bill.total) {
          return fail({
            message: t("post.errors.approvalPosting"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }

        if (data.accountNodeId) {
          const [account] = await tx
            .select({ id: accountNodes.id })
            .from(accountNodes)
            .where(
              and(
                eq(accountNodes.id, data.accountNodeId),
                eq(accountNodes.companyId, bill.companyId),
                eq(accountNodes.isActive, true),
                eq(accountNodes.isPostable, true),
                inArray(accountNodes.subtype, [
                  AccountSubtype.BANK,
                  AccountSubtype.CASH,
                ]),
              ),
            )
            .limit(1)
            .for("share");
          // The owner paid out of pocket: the company owes nobody anything
          // more, the amount counts as money the owner put in.
          const paidByOwner =
            !account &&
            (await loadCompanyOwnerEquityAccounts(tx, bill.companyId))
              .contribution?.id === data.accountNodeId;
          if (!account && !paidByOwner) {
            return fail({
              message: t("post.errors.paymentAccount"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
        }

        const paidAt = data.paidAt ? new Date(data.paidAt) : new Date();
        const functionalCurrency = (
          companyRow?.currency ?? "EUR"
        ).toUpperCase();
        const billCurrency = bill.currency.toUpperCase();

        const payments = getBillPaymentsSubquery(
          tx,
          bill.companyId,
          bill.currency,
        );
        const [paidRow] = await tx
          .select({ paid: payments.paid })
          .from(payments)
          .where(sql`${payments.billId} = ${bill.id}`);
        const totalUnits = decimalToUnits(bill.total);
        const paidBeforeUnits = decimalToUnits(paidRow?.paid ?? 0);
        const openUnits = totalUnits - paidBeforeUnits;
        if (openUnits <= 0) {
          return fail({
            message: t("post.errors.alreadySettled"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        const openCents = Math.round(openUnits / 100);
        // The bank import settled a part since the run looked at the bill.
        if (run && run.openCents !== openCents) {
          return fail({
            message: t("post.errors.changedMeanwhile"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        const inRun = await refuseBillInRun(
          tx,
          { id: bill.id, companyId: bill.companyId, openCents },
          locale,
          { exceptRunId: run?.batchId },
        );
        if (inRun) {
          return inRun;
        }

        const planned = await planFxPayment(tx, {
          companyId: bill.companyId,
          documentCurrency: billCurrency,
          functionalCurrency,
          paymentCurrency: data.paymentCurrency,
          paymentAmount: data.paymentAmount,
          exchangeRate: data.exchangeRate,
          paidAt,
          bankAccountId: data.accountNodeId,
        });
        if (planned.kind === "missingRate") {
          return missingRate(planned.missing);
        }
        if (planned.kind === "bankCurrency") {
          return fail({
            message: t("post.errors.bankCurrency", {
              bankCurrency: planned.bankCurrency,
              paymentCurrency: planned.paymentCurrency,
            }),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        if (planned.kind === "paymentAmount") {
          return fail({
            message: t("post.errors.fxIncomplete"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        const fxPlan: FxPaymentPlan | undefined =
          planned.kind === "plan" ? planned.plan : undefined;
        // Same currency: amount and paymentAmount are the same number.
        const expectedUnits = fxPlan
          ? fxPlan.documentCents * 100
          : data.paymentAmount === undefined
            ? undefined
            : toUnits(data.paymentAmount);
        if (
          expectedUnits !== undefined &&
          expectedUnits !== null &&
          requestedUnits !== undefined &&
          requestedUnits !== expectedUnits
        ) {
          return fail({
            message: t("post.errors.amountMismatch", {
              amount: unitsToAmount(expectedUnits).toFixed(2),
              currency: billCurrency,
            }),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }

        const cashUnits = expectedUnits ?? requestedUnits ?? openUnits;
        let controlUnits = cashUnits;
        let writeOff:
          | {
              accountId: string;
              units: number;
              description: string;
              taxUnits?: number;
            }
          | undefined;
        let advance:
          | { accountId: string; units: number; description: string }
          | undefined;

        if (cashUnits > openUnits) {
          if (!data.overpaymentAsAdvance) {
            return fail({
              message: t("post.errors.overpayment"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
          const advanceAccountId = await findAdvanceAccount(
            tx,
            bill.companyId,
            AccountSubtype.SUPPLIER_ADVANCE,
          );
          if (!advanceAccountId) {
            return fail({
              message: t("post.errors.advanceAccount"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
          controlUnits = openUnits;
          advance = {
            accountId: advanceAccountId,
            units: cashUnits - openUnits,
            description: `Supplier advance: ${bill.supplierName}`,
          };
        }

        if (data.writeOffAccountId && data.writeOffReason) {
          const residualUnits = openUnits - cashUnits;
          if (residualUnits <= 0) {
            return fail({
              message: t("post.errors.writeOffNothingLeft"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
          if (exceedsWriteOffLimit(residualUnits, totalUnits)) {
            return fail({
              message: t("post.errors.writeOffLimit"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
          const writeOffAccountId = await findWriteOffAccount(
            tx,
            bill.companyId,
            data.writeOffAccountId,
          );
          if (!writeOffAccountId) {
            return fail({
              message: t("post.errors.writeOffAccount"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
          controlUnits = openUnits;
          // A discount or shortfall lowers the purchase price: its share of
          // the deducted input VAT goes back (e.g. DE § 17 UStG). The share
          // is the bill's booked VAT receivable over its payable; reverse
          // charge bills (self-assessed VAT payable) are left as they are.
          let taxUnits = 0;
          if (
            getCountryProfile(companyRow?.country).settlementVatCorrection &&
            bill.journalEntryId
          ) {
            const [vat] = await tx
              .select({
                receivable:
                  sql<number>`coalesce(sum(${journalEntryLines.amount}) filter (where ${accountNodes.subtype} = ${AccountSubtype.VAT_RECEIVABLE} and ${journalEntryLines.type} = ${LineType.DEBIT}), 0)`.mapWith(
                    Number,
                  ),
                selfAssessed:
                  sql<number>`coalesce(sum(${journalEntryLines.amount}) filter (where ${accountNodes.subtype} = ${AccountSubtype.VAT_PAYABLE} and ${journalEntryLines.type} = ${LineType.CREDIT}), 0)`.mapWith(
                    Number,
                  ),
              })
              .from(journalEntryLines)
              .innerJoin(
                accountNodes,
                eq(accountNodes.id, journalEntryLines.accountId),
              )
              .where(
                and(
                  eq(journalEntryLines.journalEntryId, bill.journalEntryId),
                  eq(journalEntryLines.currency, bill.currency),
                ),
              );
            if (
              vat &&
              vat.receivable > 0 &&
              vat.selfAssessed === 0 &&
              payableLine.amount > vat.receivable
            ) {
              taxUnits =
                Math.round(
                  ((residualUnits / 100) * vat.receivable) / payableLine.amount,
                ) * 100;
            }
          }
          writeOff = {
            accountId: writeOffAccountId,
            units: residualUnits,
            description: `Write-off: ${data.writeOffReason}`,
            taxUnits,
          };
        }

        let historicalRate: number | undefined;
        let settlementRate: number | undefined;
        if (billCurrency !== functionalCurrency) {
          historicalRate =
            payableLine.exchangeRate ??
            (payableLine.functionalAmount && payableLine.amount > 0
              ? payableLine.functionalAmount / payableLine.amount
              : undefined);
          if (fxPlan) {
            settlementRate = fxPlan.settlementRate;
          } else {
            const current = await requireExchangeRate(
              tx,
              billCurrency,
              functionalCurrency,
              paidAt,
              bill.companyId,
            );
            if (!current.rate) {
              return missingRate(current.missing);
            }
            settlementRate = current.rate.rate;
          }
          if (historicalRate === undefined) {
            if (fxPlan) {
              return fail({
                message: t("post.errors.approvalPosting"),
                errorType: ErrorResponseTypes.CONFLICT,
              });
            }
            settlementRate = undefined;
          }
        } else if (fxPlan) {
          historicalRate = 1;
          settlementRate = fxPlan.settlementRate;
        }

        // A payment that closes a foreign bill clears exactly what is still
        // booked on it, so part-payment rounding ends in FX.
        const controlFunctionalUnits =
          historicalRate !== undefined &&
          settlementRate !== undefined &&
          controlUnits === openUnits &&
          payableLine.functionalAmount !== null
            ? await remainingControlFunctionalUnits(tx, {
                side: "AP",
                companyId: bill.companyId,
                documentId: bill.id,
                controlAccountId: payableLine.accountId,
                currency: bill.currency,
                bookedUnits: totalUnits,
                bookedFunctionalUnits: decimalToUnits(
                  payableLine.functionalAmount,
                ),
                openUnits,
              })
            : undefined;

        const payLines = buildSettlementLines({
          side: "AP",
          currency: bill.currency,
          functionalCurrency,
          controlAccountId: payableLine.accountId,
          bankOrCashSubtype: AccountSubtype.BANK,
          bankOrCashFallbackSubtype: AccountSubtype.CASH,
          bankOrCashAccountId: data.accountNodeId,
          cashUnits,
          controlUnits,
          writeOff,
          advance,
          historicalRate,
          controlFunctionalUnits,
          settlementRate,
          cashPayment: fxPlan
            ? {
                currency: fxPlan.paymentCurrency,
                units: fxPlan.paymentUnits,
                functionalRate: fxPlan.functionalRate,
                description: fxPaymentNote(fxPlan, billCurrency),
              }
            : undefined,
        });
        const journalEntryId = payLines
          ? await postJournalEntry(
              {
                companyId: bill.companyId,
                date: paidAt,
                description: [
                  `AP payment: ${bill.supplierName}`,
                  data.reference,
                ]
                  .filter(Boolean)
                  .join(" · "),
                sourceType: JournalSourceType.AP_PAYMENT,
                sourceId: bill.id,
                postedByUserId: userId,
                lines: payLines,
                logger,
              },
              tx,
            )
          : null;
        if (!journalEntryId) {
          return fail({
            message: t("post.errors.paymentPosting"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }

        const remainingUnits = openUnits - controlUnits;
        const settled = remainingUnits === 0;
        await tx
          .update(paymentBills)
          .set(
            settled
              ? { status: BillStatus.PAID, paidAt, updatedAt: new Date() }
              : { updatedAt: new Date() },
          )
          .where(eq(paymentBills.id, bill.id));

        logger.info(settled ? "AP bill paid" : "AP bill partially paid", {
          billId: bill.id,
          journalEntryId,
          paidAt,
          remaining: unitsToAmount(remainingUnits),
        });

        const response = {
          status: settled ? BillStatus.PAID : BillStatus.APPROVED,
          paidAtResponse: settled ? paidAt : null,
          amountPaid: unitsToAmount(
            paidBeforeUnits + cashUnits - (advance?.units ?? 0),
          ),
          openAmount: unitsToAmount(remainingUnits),
          writtenOff: unitsToAmount(writeOff?.units ?? 0),
          advance: unitsToAmount(advance?.units ?? 0),
        };
        if (requestIdentity) {
          await saveSettlementRequest(
            tx,
            requestIdentity,
            journalEntryId,
            toStoredResponse(response),
          );
        }
        return success(response);
      });
    } catch (error) {
      logger.error("Failed to pay AP bill", parseError(error));
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
