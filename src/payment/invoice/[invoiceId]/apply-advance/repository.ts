/**
 * Reads and consumes a customer's advance against one of their invoices.
 * Posting: Dr customer advances / Cr receivable (AR_PAYMENT on the invoice),
 * so open balances keep reading through the shared payment helpers.
 */

import "server-only";

import { and, eq } from "drizzle-orm";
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
  type AutoPostLine,
  postJournalEntry,
} from "@/chart-of-accounts/shared/auto-post";
import {
  type LedgerTransaction,
  lockLedgerCompany,
} from "@/chart-of-accounts/shared/ledger-write";
import { getInvoiceOpenBalanceParts } from "@/finance/document-balance";
import { getDocumentAccess } from "@/finance/document-company-scope";
import { paymentInvoices } from "@/payment/db";
import { InvoiceStatus } from "@/payment/enum";
import {
  decimalToUnits,
  findAdvanceAccount,
  remainingControlFunctionalUnits,
} from "@/payment/settlement";
import {
  findSettlementRequest,
  saveSettlementRequest,
  settlementRequestIdentity,
  toStoredResponse,
} from "@/payment/settlement-requests";

import { getCustomerAdvanceBalance, invoiceCustomerKey } from "./advances";
import definitions, {
  type InvoiceAdvanceGetResponseOutput,
  type InvoiceAdvanceGetUrlPathParams,
  type InvoiceApplyAdvanceRequestOutput,
  type InvoiceApplyAdvanceResponseOutput,
  type InvoiceApplyAdvanceUrlPathParams,
} from "./definition";
import { scopedTranslation } from "./i18n";

type InvoiceRow = typeof paymentInvoices.$inferSelect;

async function readOpenCents(
  client: LedgerTransaction | Pick<typeof db, "select">,
  invoice: InvoiceRow & { companyId: string },
): Promise<number> {
  const { payments, credits, paymentJoin, creditJoin, openAmount } =
    getInvoiceOpenBalanceParts(client, invoice.companyId, invoice.currency);
  const [balance] = await client
    .select({ openAmount })
    .from(paymentInvoices)
    .leftJoin(payments, paymentJoin)
    .leftJoin(credits, creditJoin)
    .where(eq(paymentInvoices.id, invoice.id));
  return Math.round(Number(balance?.openAmount ?? 0) * 100);
}

function hasCompany(
  invoice: InvoiceRow,
): invoice is InvoiceRow & { companyId: string } {
  return invoice.companyId !== null;
}

export class InvoiceApplyAdvanceRepository {
  static async getAdvance(
    userId: string,
    urlPathParams: InvoiceAdvanceGetUrlPathParams,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<InvoiceAdvanceGetResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const [invoice] = await db
        .select()
        .from(paymentInvoices)
        .where(eq(paymentInvoices.id, urlPathParams.invoiceId))
        .limit(1);
      if (!invoice) {
        return fail({
          message: t("errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      if (!(await getDocumentAccess(userId, invoice))?.canManage) {
        return fail({
          message: t("errors.forbidden.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
      if (!hasCompany(invoice)) {
        return fail({
          message: t("errors.ledgerRequired"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const customerKey = invoiceCustomerKey(invoice);
      const openCents = await readOpenCents(db, invoice);
      const available = customerKey
        ? await getCustomerAdvanceBalance(
            db,
            invoice.companyId,
            customerKey,
            invoice.currency,
          )
        : undefined;
      return success({
        currency: invoice.currency,
        openAmount: openCents / 100,
        availableAdvance: Math.max(0, available?.amount ?? 0),
        hasCustomer: customerKey !== null,
        status: invoice.status,
      });
    } catch (error) {
      logger.error("Failed to read customer advance", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async applyAdvance(
    userId: string,
    urlPathParams: InvoiceApplyAdvanceUrlPathParams,
    data: InvoiceApplyAdvanceRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<InvoiceApplyAdvanceResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const requestedCents =
        data.amount === undefined ? undefined : Math.round(data.amount * 100);
      if (
        requestedCents !== undefined &&
        (!Number.isSafeInteger(requestedCents) ||
          requestedCents <= 0 ||
          requestedCents / 100 !== data.amount)
      ) {
        return fail({
          message: t("errors.amountPrecision"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const appliedAt = data.appliedAt ? new Date(data.appliedAt) : new Date();
      if (!Number.isFinite(appliedAt.getTime())) {
        return fail({
          message: t("errors.validation.title"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const [observed] = await db
        .select({
          companyId: paymentInvoices.companyId,
          userId: paymentInvoices.userId,
        })
        .from(paymentInvoices)
        .where(eq(paymentInvoices.id, urlPathParams.invoiceId))
        .limit(1);
      if (!observed) {
        return fail({
          message: t("errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      if (!(await getDocumentAccess(userId, observed))?.canManage) {
        return fail({
          message: t("errors.forbidden.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
      if (!observed.companyId) {
        return fail({
          message: t("errors.ledgerRequired"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const companyId = observed.companyId;

      return await db.transaction(async (tx) => {
        const companyRow = await lockLedgerCompany(tx, companyId);
        const [invoice] = await tx
          .select()
          .from(paymentInvoices)
          .where(
            and(
              eq(paymentInvoices.id, urlPathParams.invoiceId),
              eq(paymentInvoices.companyId, companyId),
            ),
          )
          .limit(1)
          .for("update");
        if (!invoice || !hasCompany(invoice)) {
          return fail({
            message: t("errors.notFound.title"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        if (!(await getDocumentAccess(userId, invoice, tx))?.canManage) {
          return fail({
            message: t("errors.forbidden.title"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }

        // A retry with the same key returns the first answer.
        const requestIdentity = data.requestKey
          ? settlementRequestIdentity({
              companyId,
              documentId: invoice.id,
              requestKey: data.requestKey,
              operation: "invoice.applyAdvance",
              parts: [
                data.amount ?? null,
                data.appliedAt ? new Date(data.appliedAt).toISOString() : null,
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
              message: t("errors.requestKeyConflict"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }
          if (prior.kind === "replay") {
            return success(prior.response);
          }
        }
        if (
          invoice.status !== InvoiceStatus.OPEN ||
          Number(invoice.amount) <= 0
        ) {
          return fail({
            message: t("errors.notOpen"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        const customerKey = invoiceCustomerKey(invoice);
        if (!customerKey) {
          return fail({
            message: t("errors.noCustomer"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }

        const openCents = await readOpenCents(tx, invoice);
        const balance = await getCustomerAdvanceBalance(
          tx,
          companyId,
          customerKey,
          invoice.currency,
        );
        const availableCents = Math.max(
          0,
          Math.floor(Math.round(balance.amount * 10_000) / 100),
        );
        if (openCents <= 0) {
          return fail({
            message: t("errors.notOpen"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        if (availableCents <= 0) {
          return fail({
            message: t("errors.noAdvance"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        const appliedCents =
          requestedCents ?? Math.min(openCents, availableCents);
        if (appliedCents > openCents) {
          return fail({
            message: t("errors.moreThanOpen"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        if (appliedCents > availableCents) {
          return fail({
            message: t("errors.moreThanAdvance"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }

        const receivable = invoice.journalEntryId
          ? await findReceivableLine(tx, invoice)
          : undefined;
        const advanceAccountId = await findAdvanceAccount(
          tx,
          companyId,
          AccountSubtype.CUSTOMER_ADVANCE,
        );
        if (!receivable || !advanceAccountId) {
          return fail({
            message: t(
              receivable ? "errors.advanceAccount" : "errors.issuancePosting",
            ),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }

        const amount = appliedCents / 100;
        const functionalCurrency = (
          companyRow?.currency ?? "EUR"
        ).toUpperCase();
        // Closing a foreign invoice clears exactly what is still booked.
        const receivableFunctionalUnits =
          appliedCents === openCents &&
          invoice.currency.toUpperCase() !== functionalCurrency &&
          receivable.functionalAmount !== null
            ? await remainingControlFunctionalUnits(tx, {
                side: "AR",
                companyId,
                documentId: invoice.id,
                controlAccountId: receivable.accountId,
                currency: invoice.currency,
                bookedUnits: decimalToUnits(receivable.amount),
                bookedFunctionalUnits: decimalToUnits(
                  receivable.functionalAmount,
                ),
                openUnits: openCents * 100,
              })
            : undefined;
        const lines = buildApplyLines({
          amount,
          currency: invoice.currency,
          functionalCurrency,
          advanceAccountId,
          receivableAccountId: receivable.accountId,
          receivableFunctionalUnits,
          historicalRate:
            receivable.exchangeRate ??
            (receivable.functionalAmount && receivable.amount > 0
              ? receivable.functionalAmount / receivable.amount
              : undefined),
          advanceRate:
            balance.amount > 0
              ? balance.functionalAmount / balance.amount
              : undefined,
        });
        const journalEntryId = await postJournalEntry(
          {
            logger,
            companyId,
            date: appliedAt,
            description: `Customer advance applied: ${invoice.invoiceNumber ?? invoice.id}`,
            sourceType: JournalSourceType.AR_PAYMENT,
            sourceId: invoice.id,
            postedByUserId: userId,
            lines,
          },
          tx,
        );
        if (!journalEntryId) {
          return fail({
            message: t("errors.posting"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }

        const remainingCents = openCents - appliedCents;
        const settled = remainingCents === 0;
        await tx
          .update(paymentInvoices)
          .set(
            settled
              ? {
                  status: InvoiceStatus.PAID,
                  paidAt: appliedAt,
                  updatedAt: new Date(),
                }
              : { updatedAt: new Date() },
          )
          .where(eq(paymentInvoices.id, invoice.id));

        logger.info("Customer advance applied", {
          invoiceId: invoice.id,
          journalEntryId,
          amount,
          settled,
        });

        const response = {
          appliedAmount: amount,
          openAmount: remainingCents / 100,
          availableAdvance: (availableCents - appliedCents) / 100,
          status: settled ? InvoiceStatus.PAID : InvoiceStatus.OPEN,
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
      logger.error("Failed to apply customer advance", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

async function findReceivableLine(
  tx: LedgerTransaction,
  invoice: InvoiceRow & { companyId: string },
): Promise<
  | {
      accountId: string;
      amount: number;
      exchangeRate: number | null;
      functionalAmount: number | null;
    }
  | undefined
> {
  if (!invoice.journalEntryId) {
    return undefined;
  }
  const rows = await tx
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
    .innerJoin(accountNodes, eq(accountNodes.id, journalEntryLines.accountId))
    .where(
      and(
        eq(journalEntries.id, invoice.journalEntryId),
        eq(journalEntries.companyId, invoice.companyId),
        eq(journalEntries.sourceType, JournalSourceType.AR_INVOICE),
        eq(journalEntries.sourceId, invoice.id),
        eq(journalEntries.status, JournalEntryStatus.POSTED),
        eq(journalEntryLines.type, LineType.DEBIT),
        eq(journalEntryLines.currency, invoice.currency),
        eq(accountNodes.companyId, invoice.companyId),
        eq(accountNodes.subtype, AccountSubtype.ACCOUNTS_RECEIVABLE),
      ),
    );
  return rows.length === 1 ? rows[0] : undefined;
}

/**
 * Dr advance / Cr receivable. Foreign documents relieve the receivable at
 * its booking rate and the advance at its average carrying rate; the
 * difference is realized FX.
 */
function buildApplyLines(input: {
  amount: number;
  currency: string;
  functionalCurrency: string;
  advanceAccountId: string;
  receivableAccountId: string;
  /** Exact functional amount to clear when this closes the invoice. */
  receivableFunctionalUnits?: number;
  historicalRate: number | undefined;
  advanceRate: number | undefined;
}): AutoPostLine[] {
  const debit: AutoPostLine = {
    subtype: AccountSubtype.CUSTOMER_ADVANCE,
    accountNodeId: input.advanceAccountId,
    type: LineType.DEBIT,
    amount: input.amount,
    currency: input.currency,
  };
  const credit: AutoPostLine = {
    subtype: AccountSubtype.ACCOUNTS_RECEIVABLE,
    accountNodeId: input.receivableAccountId,
    type: LineType.CREDIT,
    amount: input.amount,
    currency: input.currency,
  };
  const foreign =
    input.currency.toUpperCase() !== input.functionalCurrency &&
    input.historicalRate !== undefined &&
    input.advanceRate !== undefined;
  if (
    !foreign ||
    input.historicalRate === undefined ||
    input.advanceRate === undefined
  ) {
    return [debit, credit];
  }

  const advanceUnits = Math.round(input.amount * input.advanceRate * 10_000);
  const receivableUnits =
    input.receivableFunctionalUnits ??
    Math.round(input.amount * input.historicalRate * 10_000);
  const lines: AutoPostLine[] = [
    {
      ...debit,
      functionalAmount: advanceUnits / 10_000,
      functionalCurrency: input.functionalCurrency,
      exchangeRate: input.advanceRate,
    },
    {
      ...credit,
      functionalAmount: receivableUnits / 10_000,
      functionalCurrency: input.functionalCurrency,
      exchangeRate: input.historicalRate,
    },
  ];
  const imbalance = advanceUnits - receivableUnits;
  if (imbalance !== 0) {
    const amount = Math.abs(imbalance) / 10_000;
    const pair = `${input.currency.toUpperCase()}/${input.functionalCurrency}`;
    lines.push({
      subtype:
        imbalance > 0
          ? AccountSubtype.FINANCIAL_INCOME
          : AccountSubtype.FINANCIAL_EXPENSE,
      type: imbalance > 0 ? LineType.CREDIT : LineType.DEBIT,
      amount,
      currency: input.functionalCurrency,
      functionalAmount: amount,
      functionalCurrency: input.functionalCurrency,
      exchangeRate: 1,
      description:
        imbalance > 0
          ? `Realized FX gain (${pair})`
          : `Realized FX loss (${pair})`,
    });
  }
  return lines;
}
