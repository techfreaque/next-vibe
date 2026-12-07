/**
 * Pays an approved supplier bill (fully or in part) and posts the payment in
 * the same transaction. A payment may close a small residual with a
 * write-off or park an over-payment on the supplier advance account.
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
import { lookupExchangeRate } from "@/chart-of-accounts/exchange-rates/ecb";
import { postJournalEntry } from "@/chart-of-accounts/shared/auto-post";
import { lockLedgerCompany } from "@/chart-of-accounts/shared/ledger-write";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { getBillPaymentsSubquery } from "@/finance/document-balance";
import {
  buildSettlementLines,
  decimalToUnits,
  exceedsWriteOffLimit,
  findAdvanceAccount,
  findWriteOffAccount,
  toUnits,
  unitsToAmount,
} from "@/payment/settlement";

import { paymentBills } from "../../../db";
import { BillStatus } from "../../../enum";
import type {
  BillPayRequestOutput,
  BillPayResponseOutput,
  BillPayUrlPathParams,
} from "./definition";
import { scopedTranslation } from "./i18n";

export class BillPayRepository {
  static async payBill(
    userId: string,
    urlPathParams: BillPayUrlPathParams,
    data: BillPayRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<BillPayResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      const requestedUnits =
        data.amount === undefined ? undefined : toUnits(data.amount);
      if (requestedUnits === null || requestedUnits === 0) {
        return fail({
          message: t("post.errors.amountPrecision"),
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
          if (!account) {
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

        const cashUnits = requestedUnits ?? openUnits;
        let controlUnits = cashUnits;
        let writeOff:
          | { accountId: string; units: number; description: string }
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
          writeOff = {
            accountId: writeOffAccountId,
            units: residualUnits,
            description: `Write-off: ${data.writeOffReason}`,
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
          settlementRate = (
            await lookupExchangeRate(
              tx,
              billCurrency,
              functionalCurrency,
              paidAt,
            )
          )?.rate;
          if (historicalRate === undefined || settlementRate === undefined) {
            historicalRate = undefined;
            settlementRate = undefined;
          }
        }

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
          settlementRate,
        });
        const journalEntryId = payLines
          ? await postJournalEntry(
              {
                companyId: bill.companyId,
                date: paidAt,
                description: `AP payment: ${bill.supplierName}`,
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

        return success({
          status: settled ? BillStatus.PAID : BillStatus.APPROVED,
          paidAtResponse: settled ? paidAt : null,
          amountPaid: unitsToAmount(
            paidBeforeUnits + cashUnits - (advance?.units ?? 0),
          ),
          openAmount: unitsToAmount(remainingUnits),
          writtenOff: unitsToAmount(writeOff?.units ?? 0),
          advance: unitsToAmount(advance?.units ?? 0),
        });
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
