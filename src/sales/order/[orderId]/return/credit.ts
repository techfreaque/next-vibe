/**
 * Credit notes for returned goods: finds the invoices that billed them, newest
 * first, and credits the returned quantity at the price that was invoiced.
 */

import "server-only";

import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { lineShape } from "@/finance/line-shape";
import { CreditNoteCreateRepository } from "@/payment/credit-note/create/repository";
import { paymentInvoiceLines, paymentInvoices } from "@/payment/db";
import { InvoiceStatus } from "@/payment/enum";
import { calculateInvoiceLine } from "@/payment/invoice/line/shared/amounts";
import { TaxCalculator } from "@/tax/calculator";
import { getLineSettlementPolicy } from "@/tax/line-settlement";

import { salesOrderInvoices, type SalesOrderLine } from "../../../db";
import { SalesOrderInvoiceKind } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import { fromUnits, type SalesTransaction } from "../../shared/orders";

const lineUnitsSchema = z.record(z.string(), z.number().int());
const invoicedSchema = z.object({ salesOrderLineUnits: lineUnitsSchema });
const creditedSchema = z.object({
  originalInvoiceId: z.uuid(),
  returnedLineUnits: lineUnitsSchema,
});

export async function creditReturnedGoods(
  tx: SalesTransaction,
  params: {
    companyId: string;
    orderId: string;
    returnId: string;
    reason: string;
    lines: readonly SalesOrderLine[];
    /** Quantity to credit per order line, in ten-thousandths. */
    units: ReadonlyMap<string, number>;
    userId: string;
    logger: EndpointLogger;
    locale: CountryLanguage;
  },
): Promise<ResponseType<{ id: string; number: string; amount: number }[]>> {
  const { t } = scopedTranslation.scopedT(params.locale);
  const refused = (
    message: Parameters<typeof t>[0],
  ): ResponseType<{ id: string; number: string; amount: number }[]> =>
    fail({ message: t(message), errorType: ErrorResponseTypes.CONFLICT });
  const invoices = await tx
    .select({
      id: paymentInvoices.id,
      status: paymentInvoices.status,
      currency: paymentInvoices.currency,
      metadata: paymentInvoices.metadata,
    })
    .from(salesOrderInvoices)
    .innerJoin(
      paymentInvoices,
      eq(paymentInvoices.id, salesOrderInvoices.invoiceId),
    )
    .where(
      and(
        eq(salesOrderInvoices.orderId, params.orderId),
        eq(salesOrderInvoices.kind, SalesOrderInvoiceKind.REGULAR),
        inArray(paymentInvoices.status, [
          InvoiceStatus.DRAFT,
          InvoiceStatus.OPEN,
          InvoiceStatus.PAID,
        ]),
      ),
    )
    .orderBy(desc(salesOrderInvoices.createdAt));
  const issued = invoices.filter(
    ({ status }) => status !== InvoiceStatus.DRAFT,
  );
  if (!issued.length) {
    return refused(
      invoices.length ? "errors.returnDraftInvoice" : "errors.returnNoInvoice",
    );
  }
  const invoiceIds = issued.map(({ id }) => id);
  const [billedLines, earlier] = await Promise.all([
    tx
      .select()
      .from(paymentInvoiceLines)
      .where(inArray(paymentInvoiceLines.invoiceId, invoiceIds))
      .orderBy(asc(paymentInvoiceLines.sortOrder)),
    tx
      .select({ metadata: paymentInvoices.metadata })
      .from(paymentInvoices)
      .where(
        and(
          eq(paymentInvoices.companyId, params.companyId),
          eq(paymentInvoices.status, InvoiceStatus.OPEN),
          inArray(
            sql<string>`${paymentInvoices.metadata}->>'originalInvoiceId'`,
            invoiceIds,
          ),
        ),
      ),
  ]);
  const creditedBefore = (invoiceId: string, lineId: string): number =>
    earlier.reduce((sum, { metadata }) => {
      const note = creditedSchema.safeParse(metadata);
      return note.success && note.data.originalInvoiceId === invoiceId
        ? sum + (note.data.returnedLineUnits[lineId] ?? 0)
        : sum;
    }, 0);

  const left = new Map(params.units);
  const creditNotes: { id: string; number: string; amount: number }[] = [];
  for (const invoice of issued) {
    const billed = invoicedSchema.safeParse(invoice.metadata);
    if (!billed.success) {
      continue;
    }
    const settlement = getLineSettlementPolicy(
      invoice.currency,
      invoice.metadata,
    );
    const used = new Set<string>();
    const settledLines = [];
    const returnedLineUnits: Record<string, number> = {};
    for (const line of params.lines) {
      const before = creditedBefore(invoice.id, line.id);
      const units = Math.min(
        left.get(line.id) ?? 0,
        (billed.data.salesOrderLineUnits[line.id] ?? 0) - before,
      );
      if (units <= 0) {
        continue;
      }
      const source = billedLines.find(
        (candidate) =>
          candidate.invoiceId === invoice.id &&
          !used.has(candidate.id) &&
          candidate.taxRate === line.taxRate &&
          (line.productId
            ? candidate.productId === line.productId
            : candidate.description === line.description),
      );
      if (!source) {
        continue;
      }
      used.add(source.id);
      // Up to here minus up to before: partial returns add up to the invoice.
      const upTo = (value: number): { taxAmount: number; lineTotal: number } =>
        value > 0
          ? calculateInvoiceLine(
              {
                quantity: fromUnits(value),
                unitPrice: source.unitPrice,
                taxRate: source.taxRate,
              },
              settlement,
            )
          : { taxAmount: 0, lineTotal: 0 };
      const now = upTo(before + units);
      const earlierAmounts = upTo(before);
      settledLines.push({
        description: source.description,
        quantity: fromUnits(units),
        unitPrice: source.unitPrice,
        taxRate: source.taxRate,
        taxAmount: TaxCalculator.roundToFour(
          now.taxAmount - earlierAmounts.taxAmount,
        ),
        lineTotal: TaxCalculator.roundToFour(
          now.lineTotal - earlierAmounts.lineTotal,
        ),
        productId: source.productId,
        revenueAccountId: source.revenueAccountId,
        dimensionId: source.dimensionId,
        ...lineShape(source),
      });
      returnedLineUnits[line.id] = units;
      left.set(line.id, (left.get(line.id) ?? 0) - units);
    }
    if (!settledLines.length) {
      continue;
    }
    const note = await CreditNoteCreateRepository.issueCreditNote(
      tx,
      params.userId,
      {
        companyId: params.companyId,
        invoiceId: invoice.id,
        reason: params.reason,
        settledLines,
        metadata: { salesReturnId: params.returnId, returnedLineUnits },
      },
      params.logger,
      params.locale,
    );
    if (!note.success) {
      return note;
    }
    creditNotes.push({
      id: note.data.creditNote.id,
      number: note.data.creditNote.invoiceNumber ?? "",
      amount: -Number(note.data.creditNote.amount),
    });
  }
  // Nothing is half credited: the rest sits on a draft or was changed by hand.
  return [...left.values()].some((units) => units > 0)
    ? refused(
        invoices.length > issued.length
          ? "errors.returnDraftInvoice"
          : "errors.returnNoInvoice",
      )
    : success(creditNotes);
}
