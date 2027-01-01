/**
 * Records a manual payment against an open receivable. Partial payments keep
 * the invoice open; a small residual can be written off and an over-payment
 * can be kept as a customer advance for later invoices. A payment in another
 * currency settles the invoice at the payment-date (or entered) rate; the
 * receivable clears at its booked value and the difference posts as realized
 * FX gain or loss.
 */

import "server-only";

import { createHash } from "node:crypto";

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
import {
  postedTaxParts,
  type TaxPart,
} from "@/chart-of-accounts/shared/tax-accounts";
import { getInvoiceOpenBalanceParts } from "@/finance/document-balance";
import { getDocumentAccess } from "@/finance/document-company-scope";
import {
  fxPaymentNote,
  type FxPaymentPlan,
  isCentAmount,
  planFxPayment,
} from "@/payment/fx-payment-plan";
import { invoiceCustomerKey } from "@/payment/invoice/[invoiceId]/apply-advance/advances";
import {
  buildSettlementLines,
  decimalToUnits,
  exceedsWriteOffLimit,
  findAdvanceAccount,
  findWriteOffAccount,
  remainingControlFunctionalUnits,
} from "@/payment/settlement";
import { getCountryProfile } from "@/tax/compliance/profiles";

import {
  paymentInvoiceLines,
  paymentInvoiceReceipts,
  paymentInvoices,
} from "../../../db";
import { InvoiceStatus, ManualPaymentMethod } from "../../../enum";
import type {
  InvoiceRecordPaymentRequestOutput,
  InvoiceRecordPaymentResponseOutput,
  InvoiceRecordPaymentUrlPathParams,
} from "./definition";
import { scopedTranslation } from "./i18n";

export class InvoiceRecordPaymentRepository {
  static async recordPayment(
    userId: string,
    urlPathParams: InvoiceRecordPaymentUrlPathParams,
    data: InvoiceRecordPaymentRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<InvoiceRecordPaymentResponseOutput>> {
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
      if (
        (data.amount !== undefined && !isCentAmount(data.amount)) ||
        (data.paymentAmount !== undefined && !isCentAmount(data.paymentAmount))
      ) {
        return fail({
          message: t("post.errors.paymentPrecision"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      if (data.amount === undefined && data.paymentAmount === undefined) {
        return fail({
          message: t("post.errors.amountRequired"),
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
      const amountCents =
        data.amount === undefined ? undefined : Math.round(data.amount * 100);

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
      const hasSettlementOptions =
        wantsWriteOff || data.overpaymentAsAdvance === true;

      const requestedPaidAt = data.paidAt ? new Date(data.paidAt) : undefined;
      if (requestedPaidAt && !Number.isFinite(requestedPaidAt.getTime())) {
        return fail({
          message: t("post.errors.validation.title"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const [observedInvoice] = await db
        .select({
          companyId: paymentInvoices.companyId,
          userId: paymentInvoices.userId,
        })
        .from(paymentInvoices)
        .where(eq(paymentInvoices.id, urlPathParams.invoiceId))
        .limit(1);
      if (!observedInvoice) {
        return fail({
          message: t("post.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      if (!(await getDocumentAccess(userId, observedInvoice))?.canManage) {
        return fail({
          message: t("post.errors.forbidden.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      return await db.transaction(async (tx) => {
        const companyRow = observedInvoice.companyId
          ? await lockLedgerCompany(tx, observedInvoice.companyId)
          : undefined;

        const [invoice] = await tx
          .select()
          .from(paymentInvoices)
          .where(eq(paymentInvoices.id, urlPathParams.invoiceId))
          .limit(1)
          .for("update");
        if (!invoice) {
          return fail({
            message: t("post.errors.notFound.title"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        if (
          invoice.companyId !== observedInvoice.companyId ||
          !(await getDocumentAccess(userId, invoice, tx))?.canManage
        ) {
          return fail({
            message: t("post.errors.forbidden.title"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }
        const receiptIdentity = data.receiptKey
          ? {
              scopeId: invoice.companyId ?? invoice.id,
              isCompanyScope: invoice.companyId !== null,
              receiptKey: data.receiptKey,
              requestDigest: createHash("sha256")
                .update(
                  JSON.stringify([
                    hasSettlementOptions ? "v2" : "v1",
                    invoice.id,
                    amountCents ?? null,
                    data.method,
                    requestedPaidAt?.toISOString() ?? null,
                    data.accountNodeId?.toLowerCase() ?? null,
                    // v1 digests stay valid for plain receipts.
                    ...(hasSettlementOptions
                      ? [
                          data.writeOffAccountId?.toLowerCase() ?? null,
                          data.writeOffReason ?? null,
                          data.overpaymentAsAdvance === true,
                        ]
                      : []),
                    // Only payments in another currency carry these.
                    ...(data.paymentCurrency
                      ? [
                          "fx",
                          data.paymentCurrency,
                          data.paymentAmount ?? null,
                          data.exchangeRate ?? null,
                        ]
                      : []),
                  ]),
                )
                .digest("hex"),
            }
          : undefined;
        if (receiptIdentity) {
          const [prior] = await tx
            .select({
              invoiceId: paymentInvoiceReceipts.invoiceId,
              requestDigest: paymentInvoiceReceipts.requestDigest,
              response: paymentInvoiceReceipts.response,
            })
            .from(paymentInvoiceReceipts)
            .where(
              and(
                eq(paymentInvoiceReceipts.scopeId, receiptIdentity.scopeId),
                eq(
                  paymentInvoiceReceipts.isCompanyScope,
                  receiptIdentity.isCompanyScope,
                ),
                eq(
                  paymentInvoiceReceipts.receiptKey,
                  receiptIdentity.receiptKey,
                ),
              ),
            )
            .limit(1);

          if (prior) {
            if (
              prior.invoiceId !== invoice.id ||
              prior.requestDigest !== receiptIdentity.requestDigest
            ) {
              return fail({
                message: t("post.errors.receiptKeyConflict"),
                errorType: ErrorResponseTypes.CONFLICT,
              });
            }
            return success(prior.response);
          }
        }

        if (
          invoice.status !== InvoiceStatus.OPEN ||
          Number(invoice.amount) <= 0
        ) {
          return fail({
            message: t("post.errors.paymentStatus"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }

        const paidAt = requestedPaidAt ?? new Date();
        const invoiceCurrency = invoice.currency.toUpperCase();
        const functionalCurrency = (
          companyRow?.currency ?? "EUR"
        ).toUpperCase();

        let fxPlan: FxPaymentPlan | undefined;
        if (invoice.companyId) {
          const planned = await planFxPayment(tx, {
            companyId: invoice.companyId,
            documentCurrency: invoiceCurrency,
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
          fxPlan = planned.kind === "plan" ? planned.plan : undefined;
        } else if (
          data.paymentCurrency &&
          data.paymentCurrency.toUpperCase() !== invoiceCurrency
        ) {
          return fail({
            message: t("post.errors.ledgerRequired"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }

        const paymentAmountCents =
          data.paymentAmount === undefined
            ? undefined
            : Math.round(data.paymentAmount * 100);
        // Same currency: amount and paymentAmount are the same number.
        const expectedCents = fxPlan?.documentCents ?? paymentAmountCents;
        const paidCents = expectedCents ?? amountCents ?? 0;
        if (
          amountCents !== undefined &&
          expectedCents !== undefined &&
          amountCents !== expectedCents
        ) {
          return fail({
            message: t("post.errors.amountMismatch", {
              amount: (expectedCents / 100).toFixed(2),
              currency: invoiceCurrency,
            }),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }

        let openCents = Math.round(Number(invoice.amount) * 100);
        if (invoice.companyId) {
          const { payments, credits, paymentJoin, creditJoin, openAmount } =
            getInvoiceOpenBalanceParts(tx, invoice.companyId, invoice.currency);
          const [balance] = await tx
            .select({ openAmount })
            .from(paymentInvoices)
            .leftJoin(payments, paymentJoin)
            .leftJoin(credits, creditJoin)
            .where(eq(paymentInvoices.id, invoice.id));
          openCents = Math.round(Number(balance?.openAmount ?? 0) * 100);
        }

        if (!invoice.companyId && hasSettlementOptions) {
          return fail({
            message: t("post.errors.ledgerRequired"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        if (
          (paidCents > openCents && !data.overpaymentAsAdvance) ||
          (!invoice.companyId && paidCents !== openCents)
        ) {
          return fail({
            message: t(
              invoice.companyId
                ? "post.errors.overpayment"
                : "post.errors.fullPayment",
            ),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        if (wantsWriteOff && paidCents >= openCents) {
          return fail({
            message: t("post.errors.writeOffNothingLeft"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        // Amount relieved on the receivable by this receipt.
        let settledCents = Math.min(paidCents, openCents);

        let journalEntryId: string | null = null;
        if (invoice.companyId) {
          const receivableLines = invoice.journalEntryId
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
                    eq(journalEntries.id, invoice.journalEntryId),
                    eq(journalEntries.companyId, invoice.companyId),
                    eq(journalEntries.sourceType, JournalSourceType.AR_INVOICE),
                    eq(journalEntries.sourceId, invoice.id),
                    eq(journalEntries.status, JournalEntryStatus.POSTED),
                    eq(journalEntryLines.type, LineType.DEBIT),
                    eq(journalEntryLines.currency, invoice.currency),
                    eq(accountNodes.companyId, invoice.companyId),
                    eq(
                      accountNodes.subtype,
                      AccountSubtype.ACCOUNTS_RECEIVABLE,
                    ),
                  ),
                )
            : [];
          const [receivable] = receivableLines;
          if (
            receivableLines.length !== 1 ||
            receivable?.amount !== Number(invoice.amount)
          ) {
            return fail({
              message: t("post.errors.issuancePosting"),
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
                  eq(accountNodes.companyId, invoice.companyId),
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
            if (!account || account.id === receivable.accountId) {
              return fail({
                message: t("post.errors.paymentAccount"),
                errorType: ErrorResponseTypes.VALIDATION_ERROR,
              });
            }
          }

          const bankOrCashSubtype =
            data.method === ManualPaymentMethod.CASH
              ? AccountSubtype.CASH
              : AccountSubtype.BANK;

          let writeOff:
            | {
                accountId: string;
                units: number;
                description: string;
                taxUnits: number;
                taxParts?: readonly TaxPart[];
              }
            | undefined;
          let advance:
            | { accountId: string; units: number; description: string }
            | undefined;
          if (data.writeOffAccountId && data.writeOffReason) {
            const residualCents = openCents - paidCents;
            if (
              exceedsWriteOffLimit(
                residualCents,
                Math.round(Number(invoice.amount) * 100),
              )
            ) {
              return fail({
                message: t("post.errors.writeOffLimit"),
                errorType: ErrorResponseTypes.VALIDATION_ERROR,
              });
            }
            const writeOffAccountId = await findWriteOffAccount(
              tx,
              invoice.companyId,
              data.writeOffAccountId,
            );
            if (!writeOffAccountId) {
              return fail({
                message: t("post.errors.writeOffAccount"),
                errorType: ErrorResponseTypes.VALIDATION_ERROR,
              });
            }
            // The residual lowers the taxable amount (e.g. DE § 17 UStG):
            // its VAT share comes back out of output VAT.
            let taxUnits = 0;
            if (
              getCountryProfile(companyRow?.country).settlementVatCorrection
            ) {
              const [mix] = await tx
                .select({
                  tax: sql<number>`coalesce(sum(${paymentInvoiceLines.taxAmount}), 0)`.mapWith(
                    Number,
                  ),
                  gross:
                    sql<number>`coalesce(sum(${paymentInvoiceLines.lineTotal}), 0)`.mapWith(
                      Number,
                    ),
                })
                .from(paymentInvoiceLines)
                .where(eq(paymentInvoiceLines.invoiceId, invoice.id));
              if (mix && mix.tax > 0 && mix.gross > mix.tax) {
                taxUnits =
                  Math.round((residualCents * mix.tax) / mix.gross) * 100;
              }
            }
            writeOff = {
              accountId: writeOffAccountId,
              units: residualCents * 100,
              description: `Write-off: ${data.writeOffReason}`,
              taxUnits,
              taxParts: await postedTaxParts(
                tx,
                {
                  companyId: invoice.companyId,
                  journalEntryId: invoice.journalEntryId,
                },
                AccountSubtype.VAT_PAYABLE,
              ),
            };
            settledCents = openCents;
          }
          if (paidCents > openCents) {
            if (!invoiceCustomerKey(invoice)) {
              return fail({
                message: t("post.errors.advanceCustomer"),
                errorType: ErrorResponseTypes.VALIDATION_ERROR,
              });
            }
            const advanceAccountId = await findAdvanceAccount(
              tx,
              invoice.companyId,
              AccountSubtype.CUSTOMER_ADVANCE,
            );
            if (!advanceAccountId) {
              return fail({
                message: t("post.errors.advanceAccount"),
                errorType: ErrorResponseTypes.VALIDATION_ERROR,
              });
            }
            advance = {
              accountId: advanceAccountId,
              units: (paidCents - openCents) * 100,
              description: `Customer advance from invoice ${invoice.invoiceNumber ?? invoice.id}`,
            };
          }

          let historicalRate: number | undefined;
          let settlementRate: number | undefined;
          if (invoiceCurrency !== functionalCurrency) {
            historicalRate =
              receivable.exchangeRate ??
              (receivable.functionalAmount && receivable.amount > 0
                ? receivable.functionalAmount / receivable.amount
                : undefined);
            if (fxPlan) {
              settlementRate = fxPlan.settlementRate;
            } else {
              const current = await requireExchangeRate(
                tx,
                invoiceCurrency,
                functionalCurrency,
                paidAt,
                invoice.companyId,
              );
              if (!current.rate) {
                return missingRate(current.missing);
              }
              settlementRate = current.rate.rate;
            }
            if (historicalRate === undefined) {
              if (fxPlan) {
                return fail({
                  message: t("post.errors.issuancePosting"),
                  errorType: ErrorResponseTypes.CONFLICT,
                });
              }
              settlementRate = undefined;
            }
          } else if (fxPlan) {
            historicalRate = 1;
            settlementRate = fxPlan.settlementRate;
          }

          // A receipt that closes a foreign invoice clears exactly what is
          // still booked on it, so part-payment rounding ends in FX.
          const controlFunctionalUnits =
            historicalRate !== undefined &&
            settlementRate !== undefined &&
            settledCents === openCents &&
            receivable.functionalAmount !== null
              ? await remainingControlFunctionalUnits(tx, {
                  side: "AR",
                  companyId: invoice.companyId,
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

          const paymentLines = buildSettlementLines({
            side: "AR",
            currency: invoice.currency,
            functionalCurrency,
            controlAccountId: receivable.accountId,
            bankOrCashSubtype,
            bankOrCashAccountId: data.accountNodeId,
            cashUnits: paidCents * 100,
            controlUnits: settledCents * 100,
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
                  description: fxPaymentNote(fxPlan, invoiceCurrency),
                }
              : undefined,
          });
          if (!paymentLines) {
            return fail({
              message: t("post.errors.paymentPosting"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }

          journalEntryId = await postJournalEntry(
            {
              logger,
              companyId: invoice.companyId,
              date: paidAt,
              description: `AR payment: ${invoice.invoiceNumber ?? invoice.id}`,
              sourceType: JournalSourceType.AR_PAYMENT,
              sourceId: invoice.id,
              postedByUserId: userId,
              lines: paymentLines,
            },
            tx,
          );

          if (!journalEntryId) {
            return fail({
              message: t("post.errors.paymentPosting"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
        }

        const settled = settledCents === openCents;
        await tx
          .update(paymentInvoices)
          .set({
            status: settled ? InvoiceStatus.PAID : InvoiceStatus.OPEN,
            paidAt: settled ? paidAt : invoice.paidAt,
            updatedAt: new Date(),
          })
          .where(eq(paymentInvoices.id, invoice.id));

        const response = {
          success: true,
          message: null,
        } satisfies (typeof paymentInvoiceReceipts.$inferSelect)["response"];
        if (receiptIdentity) {
          await tx.insert(paymentInvoiceReceipts).values({
            ...receiptIdentity,
            invoiceId: invoice.id,
            journalEntryId,
            response,
          });
        }

        logger.debug("Manual payment recorded", {
          invoiceId: invoice.id,
          amount: paidCents / 100,
          paymentCurrency: fxPlan?.paymentCurrency,
          paymentAmount: data.paymentAmount,
          exchangeRate: fxPlan?.rate,
          method: data.method,
          settled,
          writeOff: data.writeOffAccountId !== undefined,
          advance: paidCents > openCents,
        });

        return success(response);
      });
    } catch (error) {
      logger.error("Failed to record manual payment", parseError(error));
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
