/**
 * Settles the credit balance a customer has on a paid invoice (AR_REFUND,
 * source = invoice). Paid back: Dr receivable / Cr bank. Kept for the next
 * invoice: Dr receivable / Cr customer advances, which apply-advance spends.
 * A foreign invoice clears its receivable at the booking rate and books the
 * realized FX difference of the money going out.
 */

import "server-only";

import { and, eq, inArray } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { accountNodes } from "@/chart-of-accounts/db";
import { AccountSubtype, JournalSourceType } from "@/chart-of-accounts/enum";
import { lookupExchangeRate } from "@/chart-of-accounts/exchange-rates/ecb";
import { postJournalEntry } from "@/chart-of-accounts/shared/auto-post";
import { accountingDay } from "@/chart-of-accounts/shared/journal-validation";
import {
  companyBookingDay,
  type LedgerTransaction,
  lockLedgerCompany,
} from "@/chart-of-accounts/shared/ledger-write";
import { readCustomerCreditCents } from "@/finance/document-balance";
import { getDocumentAccess } from "@/finance/document-company-scope";
import { paymentInvoices } from "@/payment/db";
import { findReceivableLine } from "@/payment/invoice/shared/receivable-line";
import { buildSettlementLines, findAdvanceAccount } from "@/payment/settlement";

import { invoiceCustomerKey } from "../apply-advance/advances";
import type { InvoiceRefundRequest, InvoiceRefundResponse } from "./definition";
import { CustomerCreditUse } from "./enum";
import { scopedTranslation } from "./i18n";

export class InvoiceRefundRepository {
  static async refund(
    invoiceId: string,
    userId: string,
    data: InvoiceRefundRequest,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<InvoiceRefundResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    const invalid = (
      key:
        | "problems.amount"
        | "problems.date"
        | "problems.bankAccount"
        | "problems.advanceAccount"
        | "problems.noCustomer"
        | "problems.missingRate"
        | "problems.posting",
    ): ReturnType<typeof fail> =>
      fail({ message: t(key), errorType: ErrorResponseTypes.VALIDATION_ERROR });
    const notFound = (): ReturnType<typeof fail> =>
      fail({
        message: t("errors.notFound.title"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });

    try {
      const requestedCents =
        data.amount === undefined ? undefined : Math.round(data.amount * 100);
      if (
        requestedCents !== undefined &&
        (requestedCents <= 0 || requestedCents / 100 !== data.amount)
      ) {
        return invalid("problems.amount");
      }
      const [observed] = await db
        .select({ companyId: paymentInvoices.companyId })
        .from(paymentInvoices)
        .where(eq(paymentInvoices.id, invoiceId));
      const companyId = observed?.companyId;
      if (!companyId || !(await getDocumentAccess(userId, { companyId }))) {
        return notFound();
      }

      return await db.transaction(async (tx) => {
        const company = await lockLedgerCompany(tx, companyId);
        const [invoice] = await tx
          .select()
          .from(paymentInvoices)
          .where(
            and(
              eq(paymentInvoices.id, invoiceId),
              eq(paymentInvoices.companyId, companyId),
            ),
          )
          .for("update");
        if (!invoice) {
          return notFound();
        }
        if (!(await getDocumentAccess(userId, { companyId }, tx))?.canManage) {
          return fail({
            message: t("errors.forbidden.title"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }

        const creditCents = await readCustomerCreditCents(tx, {
          id: invoice.id,
          companyId,
          currency: invoice.currency,
        });
        if (creditCents <= 0) {
          return fail({
            message: t("errors.conflict.title"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        const cents = requestedCents ?? creditCents;
        if (cents > creditCents) {
          return invalid("problems.amount");
        }
        const today = await companyBookingDay(tx, companyId);
        const date = data.date ?? today;
        if (accountingDay(date) > today) {
          return invalid("problems.date");
        }

        const receivable = await findReceivableLine(tx, {
          ...invoice,
          companyId,
        });
        if (!receivable) {
          return invalid("problems.posting");
        }
        const paysBack = data.use === CustomerCreditUse.PAY_BACK;
        if (!paysBack && !invoiceCustomerKey(invoice)) {
          return invalid("problems.noCustomer");
        }
        if (
          paysBack &&
          data.accountNodeId &&
          !(await isMoneyAccount(tx, companyId, data.accountNodeId))
        ) {
          return invalid("problems.bankAccount");
        }
        const advanceAccountId = paysBack
          ? undefined
          : await findAdvanceAccount(
              tx,
              companyId,
              AccountSubtype.CUSTOMER_ADVANCE,
            );
        if (advanceAccountId === null) {
          return invalid("problems.advanceAccount");
        }

        const functionalCurrency = (company?.currency ?? "EUR").toUpperCase();
        let historicalRate: number | undefined;
        let settlementRate: number | undefined;
        if (invoice.currency.toUpperCase() !== functionalCurrency) {
          historicalRate =
            receivable.functionalAmount !== null && receivable.amount > 0
              ? receivable.functionalAmount / receivable.amount
              : (receivable.exchangeRate ?? undefined);
          settlementRate = paysBack
            ? (
                await lookupExchangeRate(
                  tx,
                  invoice.currency,
                  functionalCurrency,
                  date,
                  companyId,
                )
              )?.rate
            : historicalRate;
          if (historicalRate === undefined || settlementRate === undefined) {
            return invalid("problems.missingRate");
          }
        }

        const units = cents * 100;
        // Side "AP" = money goes out: debit the control account, credit bank.
        const lines = buildSettlementLines({
          side: "AP",
          currency: invoice.currency,
          functionalCurrency,
          controlAccountId: receivable.accountId,
          bankOrCashSubtype: AccountSubtype.BANK,
          bankOrCashFallbackSubtype: AccountSubtype.CASH,
          bankOrCashAccountId: data.accountNodeId,
          cashUnits: advanceAccountId ? 0 : units,
          controlUnits: units,
          writeOff: advanceAccountId
            ? {
                accountId: advanceAccountId,
                units,
                description: "Kept as customer advance",
              }
            : undefined,
          historicalRate,
          settlementRate,
        });
        const journalEntryId = lines
          ? await postJournalEntry(
              {
                companyId,
                date,
                description: `Customer credit ${paysBack ? "paid back" : "kept as advance"}: ${invoice.invoiceNumber ?? invoice.id}`,
                sourceType: JournalSourceType.AR_REFUND,
                sourceId: invoice.id,
                postedByUserId: userId,
                lines,
                logger,
              },
              tx,
            )
          : null;
        if (!journalEntryId) {
          return invalid("problems.posting");
        }
        logger.info("Customer credit settled", {
          invoiceId: invoice.id,
          journalEntryId,
          amount: cents / 100,
          paysBack,
        });
        return success({
          settledAmount: cents / 100,
          remainingCredit: (creditCents - cents) / 100,
          currency: invoice.currency,
          settledAs: data.use,
        });
      });
    } catch (error) {
      logger.error("Failed to settle customer credit", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

/** An active bank or cash account of the company. */
async function isMoneyAccount(
  tx: LedgerTransaction,
  companyId: string,
  accountId: string,
): Promise<boolean> {
  const [account] = await tx
    .select({ id: accountNodes.id })
    .from(accountNodes)
    .where(
      and(
        eq(accountNodes.id, accountId),
        eq(accountNodes.companyId, companyId),
        eq(accountNodes.isActive, true),
        eq(accountNodes.isPostable, true),
        inArray(accountNodes.subtype, [
          AccountSubtype.BANK,
          AccountSubtype.CASH,
        ]),
      ),
    )
    .limit(1);
  return account !== undefined;
}
