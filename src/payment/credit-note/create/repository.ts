/**
 * Issues a credit note against a posted company invoice.
 */

import "server-only";

import { and, eq, isNull, sql } from "drizzle-orm";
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
import { z } from "zod";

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
import { accountingDay } from "@/chart-of-accounts/shared/journal-validation";
import {
  companyBookingDay,
  type LedgerTransaction,
  lockLedgerCompany,
} from "@/chart-of-accounts/shared/ledger-write";
import {
  loadTaxAccounts,
  splitTax,
} from "@/chart-of-accounts/shared/tax-accounts";
import {
  getInvoiceOpenBalanceParts,
  readCustomerCreditCents,
} from "@/finance/document-balance";
import { getDocumentAccess } from "@/finance/document-company-scope";
import { nextCompanyInvoiceSequence } from "@/finance/document-number";
import { type LineShape, lineShape } from "@/finance/line-shape";
import { readLegalSnapshot } from "@/tax/compliance/legal-snapshot";
import { getLineSettlementPolicy } from "@/tax/line-settlement";
import { CompanyTaxRegime } from "@/tax/regime/enum";

import { paymentInvoiceLines, paymentInvoices } from "../../db";
import { InvoiceStatus } from "../../enum";
import {
  type DimensionShare,
  dimensionSharesByLine,
  groupRevenue,
  splitProportionally,
  tagPostedLines,
} from "../../invoice/line/shared/accounting";
import { calculateInvoiceLine } from "../../invoice/line/shared/amounts";
import { creditForCorrectedPrice } from "./amount-lines";
import type {
  CreditNoteCreateRequestOutput,
  CreditNoteCreateResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";

/** One line to credit, with positive amounts settled to the cent. */
interface CreditedLine extends LineShape {
  description: string;
  quantity: number;
  unitPrice: number;
  taxRate: number;
  taxAmount: number;
  /** Including VAT. */
  lineTotal: number;
  productId: string | null;
  revenueAccountId: string | null;
  dimensionId: string | null;
}

function sumByRate(
  lines: readonly { taxRate: number; taxAmount: number; lineTotal: number }[],
  sign: 1 | -1,
): Map<number, { net: number; vat: number }> {
  const totals = new Map<number, { net: number; vat: number }>();
  for (const line of lines) {
    const vat = sign * Math.round(line.taxAmount * 100);
    const gross = sign * Math.round(line.lineTotal * 100);
    const current = totals.get(line.taxRate) ?? { net: 0, vat: 0 };
    current.vat += vat;
    current.net += gross - vat;
    totals.set(line.taxRate, current);
  }
  return totals;
}

export class CreditNoteCreateRepository {
  static async createCreditNote(
    userId: string,
    data: CreditNoteCreateRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<CreditNoteCreateResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      if (data.lineItems?.length === 0 && !data.correction) {
        return fail({
          message: t("post.errors.creditLines"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const scope = { companyId: data.companyId };
      if (!(await getDocumentAccess(userId, scope))?.canManage) {
        return fail({
          message: t("post.errors.forbidden.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      return await db.transaction((tx) =>
        CreditNoteCreateRepository.issueCreditNote(
          tx,
          userId,
          data,
          logger,
          locale,
        ),
      );
    } catch (error) {
      logger.error("Failed to create credit note", parseError(error));
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Issue the credit note inside the caller's transaction, so returned goods
   * and their credit are booked together or not at all. `settledLines` are
   * lines of the invoice whose amounts the caller already worked out.
   */
  static async issueCreditNote(
    tx: LedgerTransaction,
    userId: string,
    data: CreditNoteCreateRequestOutput & {
      settledLines?: readonly CreditedLine[];
      metadata?: Record<string, string | Record<string, number>>;
    },
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CreditNoteCreateResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const scope = { companyId: data.companyId };
    await lockLedgerCompany(tx, data.companyId);
    const [original] = await tx
      .select()
      .from(paymentInvoices)
      .where(
        and(
          eq(paymentInvoices.id, data.invoiceId),
          eq(paymentInvoices.companyId, data.companyId),
        ),
      )
      .limit(1)
      .for("update");

    if (!original) {
      return fail({
        message: t("post.errors.notFound.title"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    }

    if (!(await getDocumentAccess(userId, scope, tx))?.canManage) {
      return fail({
        message: t("post.errors.forbidden.title"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }

    const originalGrossCents = Math.round(Number(original.amount) * 100);
    if (
      originalGrossCents <= 0 ||
      (original.status !== InvoiceStatus.OPEN &&
        original.status !== InvoiceStatus.PAID)
    ) {
      return fail({
        message: t("post.errors.conflict.title"),
        errorType: ErrorResponseTypes.CONFLICT,
      });
    }

    const originalLines = await tx
      .select()
      .from(paymentInvoiceLines)
      .where(eq(paymentInvoiceLines.invoiceId, original.id))
      .orderBy(paymentInvoiceLines.sortOrder, paymentInvoiceLines.id);
    const originalVatCents = Math.round(
      originalLines.reduce(
        (total, line) => total + Math.round(line.taxAmount * 10_000),
        0,
      ) / 100,
    );
    const originalNetCents = originalGrossCents - originalVatCents;
    const lineSettlement = getLineSettlementPolicy(
      original.currency,
      original.metadata,
    );
    const rates = new Set(originalLines.map((line) => line.taxRate));

    const issuedCreditScope = and(
      eq(paymentInvoices.companyId, data.companyId),
      eq(paymentInvoices.currency, original.currency),
      eq(paymentInvoices.status, InvoiceStatus.OPEN),
      sql`${paymentInvoices.amount} < 0`,
      sql`${paymentInvoices.metadata}->>'originalInvoiceId' = ${original.id}`,
    );
    let settledLines = data.settledLines;
    if (data.correction) {
      const line = originalLines.find(
        ({ id }) => id === data.correction?.lineId,
      );
      const difference =
        line &&
        creditForCorrectedPrice(
          line,
          data.correction.unitPrice,
          lineSettlement,
        );
      if (!line || !difference || data.settledLines || data.lineItems?.length) {
        return fail({
          message: t("post.errors.invalidCorrection"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const [previousCorrection] = await tx
        .select({ id: paymentInvoices.id })
        .from(paymentInvoices)
        .where(
          and(
            issuedCreditScope,
            sql`${paymentInvoices.metadata}->>'correctedLineId' = ${line.id}`,
          ),
        )
        .limit(1);
      if (previousCorrection) {
        return fail({
          message: t("post.errors.alreadyCorrected"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      settledLines = [{ ...line, ...difference }];
    }
    const partial = Boolean(settledLines ?? data.lineItems?.length);
    const creditLines = settledLines
      ? settledLines.map((line) => ({
          description: line.description,
          quantity: line.quantity,
          unitPrice: -line.unitPrice,
          taxRate: line.taxRate,
          taxAmount: -line.taxAmount,
          lineTotal: -line.lineTotal,
          productId: line.productId,
          revenueAccountId: line.revenueAccountId,
          dimensionId: line.dimensionId,
          ...lineShape(line),
        }))
      : data.lineItems?.length
        ? data.lineItems.map((line) => {
            const amount = calculateInvoiceLine(
              {
                quantity: line.quantity,
                unitPrice: Math.abs(line.unitPrice),
                taxRate: line.taxRate / 100,
              },
              lineSettlement,
            );
            return {
              ...amount,
              description: line.description,
              unitPrice: -amount.unitPrice,
              taxAmount: -amount.taxAmount,
              lineTotal: -amount.lineTotal,
              productId: null,
              revenueAccountId: null,
              dimensionId: null,
            };
          })
        : originalLines.map((line) => ({
            description: line.description,
            quantity: line.quantity,
            unitPrice: -line.unitPrice,
            taxRate: line.taxRate,
            taxAmount: -line.taxAmount,
            lineTotal: -line.lineTotal,
            productId: line.productId,
            revenueAccountId: line.revenueAccountId,
            dimensionId: line.dimensionId,
            ...lineShape(line),
          }));

    const grossCents = Math.round(
      creditLines.reduce(
        (total, line) => total - Math.round(line.lineTotal * 10_000),
        0,
      ) / 100,
    );
    const vatCents = Math.round(
      creditLines.reduce(
        (total, line) => total - Math.round(line.taxAmount * 10_000),
        0,
      ) / 100,
    );
    const netCents = grossCents - vatCents;
    if (
      !Number.isSafeInteger(grossCents) ||
      !Number.isSafeInteger(vatCents) ||
      grossCents <= 0 ||
      netCents < 0 ||
      vatCents < 0 ||
      creditLines.some(
        (line) =>
          line.quantity <= 0 || line.lineTotal > 0 || !rates.has(line.taxRate),
      )
    ) {
      return fail({
        message: t("post.errors.creditLines"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    const issuedCredits = tx
      .select({
        grossCents: sql<string>`-${paymentInvoices.amount} * 100`.as(
          "gross_cents",
        ),
        vatCents:
          sql<string>`round(coalesce(sum(-${paymentInvoiceLines.taxAmount}), 0) * 100)`.as(
            "vat_cents",
          ),
      })
      .from(paymentInvoices)
      .leftJoin(
        paymentInvoiceLines,
        eq(paymentInvoiceLines.invoiceId, paymentInvoices.id),
      )
      .where(issuedCreditScope)
      .groupBy(paymentInvoices.id, paymentInvoices.amount)
      .as("issued_credits");
    const [prior] = await tx
      .select({
        grossCents:
          sql<number>`coalesce(sum(${issuedCredits.grossCents}), 0)`.mapWith(
            Number,
          ),
        vatCents:
          sql<number>`coalesce(sum(${issuedCredits.vatCents}), 0)`.mapWith(
            Number,
          ),
      })
      .from(issuedCredits);
    const priorGross = prior?.grossCents ?? 0;
    const priorVat = prior?.vatCents ?? 0;
    if (
      grossCents + priorGross > originalGrossCents ||
      vatCents + priorVat > originalVatCents ||
      netCents + priorGross - priorVat > originalNetCents
    ) {
      return fail({
        message: t("post.errors.creditLimit"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    if (lineSettlement) {
      // New invoices have settled cents per line. Apply caps per stored
      // VAT rate as well as on the whole document, including prior credits.
      const previousByRate = await tx
        .select({
          taxRate: paymentInvoiceLines.taxRate,
          lineTotal:
            sql<number>`coalesce(sum(-${paymentInvoiceLines.lineTotal}), 0)`.mapWith(
              Number,
            ),
          taxAmount:
            sql<number>`coalesce(sum(-${paymentInvoiceLines.taxAmount}), 0)`.mapWith(
              Number,
            ),
        })
        .from(paymentInvoiceLines)
        .innerJoin(
          paymentInvoices,
          eq(paymentInvoiceLines.invoiceId, paymentInvoices.id),
        )
        .where(issuedCreditScope)
        .groupBy(paymentInvoiceLines.taxRate);
      const available = sumByRate(originalLines, 1);
      const requested = sumByRate(creditLines, -1);
      const previous = sumByRate(previousByRate, 1);
      for (const [rate, current] of requested) {
        const alreadyCredited = previous.get(rate);
        const capacity = available.get(rate);
        if (
          !capacity ||
          current.net + (alreadyCredited?.net ?? 0) > capacity.net ||
          current.vat + (alreadyCredited?.vat ?? 0) > capacity.vat
        ) {
          return fail({
            message: t("post.errors.creditLimit"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
      }
    }

    const now = new Date();
    const today = await companyBookingDay(tx, data.companyId, now);
    const originalPosting = original.journalEntryId
      ? await tx
          .select({
            id: journalEntryLines.id,
            accountId: journalEntryLines.accountId,
            amount: journalEntryLines.amount,
            type: journalEntryLines.type,
            subtype: accountNodes.subtype,
            date: journalEntries.date,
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
              eq(journalEntries.id, original.journalEntryId),
              eq(journalEntries.companyId, data.companyId),
              eq(journalEntries.sourceType, JournalSourceType.AR_INVOICE),
              eq(journalEntries.sourceId, original.id),
              eq(journalEntries.status, JournalEntryStatus.POSTED),
              isNull(journalEntries.reversedById),
              isNull(journalEntries.reversalOfId),
              eq(accountNodes.companyId, data.companyId),
              eq(journalEntryLines.currency, original.currency),
            ),
          )
          .orderBy(journalEntryLines.sortOrder, journalEntryLines.id)
      : [];
    const receivable = originalPosting.find(
      (line) =>
        line.type === LineType.DEBIT &&
        line.subtype === AccountSubtype.ACCOUNTS_RECEIVABLE,
    );
    // The issue posting holds one revenue credit per (revenue account,
    // dimension) group and one VAT credit per tax account.
    const revenueLines = originalPosting.filter(
      (line) =>
        line.type === LineType.CREDIT &&
        line.subtype !== AccountSubtype.VAT_PAYABLE &&
        line.subtype !== AccountSubtype.ACCOUNTS_RECEIVABLE,
    );
    const revenueCents = revenueLines.map((line) =>
      Math.round(line.amount * 100),
    );
    const vatLines = originalPosting.filter(
      (line) =>
        line.type === LineType.CREDIT &&
        line.subtype === AccountSubtype.VAT_PAYABLE,
    );
    if (
      !receivable ||
      accountingDay(receivable.date) > today ||
      receivable.amount !== originalGrossCents / 100 ||
      revenueLines.some(
        (line, index) =>
          line.amount <= 0 || line.amount !== (revenueCents[index] ?? 0) / 100,
      ) ||
      revenueCents.reduce((total, cents) => total + cents, 0) !==
        originalNetCents ||
      originalNetCents > 0 !== revenueLines.length > 0 ||
      vatLines.reduce(
        (total, line) => total + Math.round(line.amount * 100),
        0,
      ) !== originalVatCents ||
      originalPosting.length !== 1 + revenueLines.length + vatLines.length
    ) {
      return fail({
        message: t("post.errors.originalPosting"),
        errorType: ErrorResponseTypes.CONFLICT,
      });
    }

    const creditNoteId = crypto.randomUUID();
    const currency = original.currency;
    const postingLines: AutoPostLine[] = [
      {
        subtype: AccountSubtype.ACCOUNTS_RECEIVABLE,
        accountNodeId: receivable.accountId,
        type: LineType.CREDIT,
        amount: grossCents / 100,
        currency,
      },
    ];
    // Credit revenue back to the original revenue lines with the
    // dimension tags they carry, also tags added later through
    // dimension allocation (not only line-level dimensions).
    const originalShares = await dimensionSharesByLine(
      tx,
      data.companyId,
      revenueLines.map((line) => line.id),
    );
    const dimensionTags = new Map<number, DimensionShare[]>();
    const taxAccounts = await loadTaxAccounts(tx, data.companyId);
    const issued = readLegalSnapshot(original.metadata);
    const revenueParts =
      netCents > 0
        ? creditRevenueParts({
            // Grouped like the issue posting: see invoice/[invoiceId]/send.
            originalLines: originalLines.map((line) => ({
              ...line,
              revenueAccountId:
                line.revenueAccountId ??
                taxAccounts?.sale({
                  rate: line.taxRate,
                  treatment: issued?.treatment,
                  smallBusiness:
                    issued?.regime === CompanyTaxRegime.DE_SMALL_BUSINESS,
                }).revenue ??
                null,
            })),
            creditLines,
            partial,
            revenueCents,
            originalNetCents,
            netCents,
          })
        : [];
    for (const [index, line] of revenueLines.entries()) {
      const cents = revenueParts[index] ?? 0;
      if (cents <= 0) {
        continue;
      }
      const shares = originalShares.get(line.id);
      if (shares?.length) {
        dimensionTags.set(postingLines.length, shares);
      }
      postingLines.push({
        subtype: line.subtype,
        accountNodeId: line.accountId,
        type: LineType.DEBIT,
        amount: cents / 100,
        currency,
      });
    }
    const taxParts = creditLines.map((line) => ({
      accountNodeId: taxAccounts?.sale({
        rate: line.taxRate,
        treatment: issued?.treatment,
      }).tax,
      weight: -Math.round(line.taxAmount * 10_000),
    }));
    // Each rate goes back to the account it was booked to. Where that is not
    // known, the credit follows the shares of the original.
    const byRate = taxParts.every(
      ({ accountNodeId, weight }) =>
        weight === 0 ||
        vatLines.some(({ accountId }) => accountId === accountNodeId),
    );
    for (const { accountNodeId, part } of splitTax(
      byRate
        ? taxParts
        : vatLines.map(({ accountId, amount }) => ({
            accountNodeId: accountId,
            weight: Math.round(amount * 100),
          })),
      vatCents,
    )) {
      postingLines.push({
        subtype: AccountSubtype.VAT_PAYABLE,
        accountNodeId,
        type: LineType.DEBIT,
        amount: part / 100,
        currency,
      });
    }

    const invoiceSequenceNumber = await nextCompanyInvoiceSequence(
      tx,
      data.companyId,
    );
    const invoiceNumber = `CN-${String(invoiceSequenceNumber).padStart(6, "0")}`;
    const journalEntryId = await postJournalEntry(
      {
        companyId: data.companyId,
        date: today,
        description: `AR credit note: ${invoiceNumber}`,
        sourceType: JournalSourceType.AR_INVOICE,
        sourceId: creditNoteId,
        postedByUserId: userId,
        lines: postingLines,
        logger,
      },
      tx,
    );
    if (!journalEntryId) {
      return fail({
        message: t("post.errors.posting"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    await tagPostedLines(tx, {
      companyId: data.companyId,
      journalEntryId,
      userId,
      tags: dimensionTags,
    });

    const amount = (-grossCents / 100).toFixed(2);
    const metadata = z
      .object({
        customerId: z.string().optional(),
        customerName: z.string().optional(),
        customerEmail: z.email().optional().catch(undefined),
        taxExemptionNotice: z.string().optional(),
      })
      .safeParse(original.metadata);
    const legal = readLegalSnapshot(original.metadata);
    await tx.insert(paymentInvoices).values({
      id: creditNoteId,
      userId,
      companyId: data.companyId,
      partnerId: original.partnerId,
      providerInvoiceId: `CN-${data.companyId.slice(0, 8)}-${String(invoiceSequenceNumber).padStart(6, "0")}`,
      invoiceNumber,
      invoiceSequenceNumber,
      currency,
      status: InvoiceStatus.OPEN,
      amount,
      notes: data.reason,
      metadata: {
        originalInvoiceId: original.id,
        originalInvoiceNumber:
          original.invoiceNumber ?? original.providerInvoiceId,
        correctedLineId: data.correction?.lineId,
        customerEmail: metadata.data?.customerEmail,
        legal: legal ?? undefined,
        reason: data.reason,
        customerId: metadata.success ? metadata.data.customerId : undefined,
        customerName: metadata.success ? metadata.data.customerName : undefined,
        taxExemptionNotice: metadata.success
          ? metadata.data.taxExemptionNotice
          : undefined,
        lineSettlement,
        ...data.metadata,
      },
      journalEntryId,
      createdAt: now,
      updatedAt: now,
    });
    await tx.insert(paymentInvoiceLines).values(
      creditLines.map((line, sortOrder) => ({
        ...line,
        invoiceId: creditNoteId,
        sortOrder,
      })),
    );

    logger.debug("Credit note issued", {
      creditNoteId,
      originalInvoiceId: original.id,
      amount,
      journalEntryId,
    });
    const customerCredit =
      (await readCustomerCreditCents(tx, {
        id: original.id,
        companyId: data.companyId,
        currency,
      })) / 100;
    const balance = getInvoiceOpenBalanceParts(tx, data.companyId, currency);
    const [remainingBalance] =
      original.status === InvoiceStatus.OPEN
        ? await tx
            .select({ amount: balance.openAmount })
            .from(paymentInvoices)
            .leftJoin(balance.payments, balance.paymentJoin)
            .leftJoin(balance.credits, balance.creditJoin)
            .where(eq(paymentInvoices.id, original.id))
        : [];
    return success({
      success: true,
      message: null,
      customerCredit,
      originalAmountDue: Number(remainingBalance?.amount ?? 0),
      creditNote: {
        id: creditNoteId,
        invoiceNumber,
        invoiceId: original.id,
        companyId: data.companyId,
        currency,
        status: InvoiceStatus.OPEN,
        amount,
        reason: data.reason,
        createdAt: now,
        updatedAt: now,
      },
    });
  }
}

/** Net of a line in 1/10,000 units, unsigned. */
function netUnits(line: { lineTotal: number; taxAmount: number }): number {
  return Math.abs(
    Math.round(line.lineTotal * 10_000) - Math.round(line.taxAmount * 10_000),
  );
}

/**
 * Revenue debit per original revenue posting line. A partial credit note
 * names its tax rates: each rate's net goes back only to the revenue groups
 * whose original lines carry that rate (a returned 19% item never reduces
 * the 7% service revenue). Falls back to a plain proportional split when
 * the posted revenue lines cannot be traced to the invoice lines.
 */
function creditRevenueParts(params: {
  originalLines: readonly {
    revenueAccountId: string | null;
    dimensionId: string | null;
    lineTotal: number;
    taxAmount: number;
    taxRate: number;
  }[];
  creditLines: readonly {
    lineTotal: number;
    taxAmount: number;
    taxRate: number;
  }[];
  partial: boolean;
  revenueCents: readonly number[];
  originalNetCents: number;
  netCents: number;
}): number[] {
  const proportional = splitProportionally(
    params.revenueCents,
    params.netCents,
  );
  if (!params.partial) {
    return proportional;
  }
  const groups = groupRevenue(
    params.originalLines.map((line) => ({
      accountId: line.revenueAccountId,
      dimensionId: line.dimensionId,
      lineTotal: line.lineTotal,
      taxAmount: line.taxAmount,
    })),
    params.originalNetCents,
  );
  if (
    !groups ||
    groups.length !== params.revenueCents.length ||
    groups.some((group, index) => group.cents !== params.revenueCents[index])
  ) {
    return proportional;
  }
  const groupOf = (line: {
    revenueAccountId: string | null;
    dimensionId: string | null;
  }): number =>
    groups.findIndex(
      (group) =>
        group.accountId === line.revenueAccountId &&
        group.dimensionId === line.dimensionId,
    );
  const rates = [...new Set(params.creditLines.map((line) => line.taxRate))];
  const rateCents = splitProportionally(
    rates.map((rate) =>
      params.creditLines
        .filter((line) => line.taxRate === rate)
        .reduce((sum, line) => sum + netUnits(line), 0),
    ),
    params.netCents,
  );
  const parts = groups.map(() => 0);
  for (const [rateIndex, rate] of rates.entries()) {
    const weights = groups.map(() => 0);
    for (const line of params.originalLines) {
      const index = groupOf(line);
      if (line.taxRate === rate && index >= 0) {
        weights[index] = (weights[index] ?? 0) + netUnits(line);
      }
    }
    if (weights.every((weight) => weight === 0)) {
      return proportional;
    }
    splitProportionally(weights, rateCents[rateIndex] ?? 0).forEach(
      (cents, index) => {
        parts[index] = (parts[index] ?? 0) + cents;
      },
    );
  }
  return parts;
}
