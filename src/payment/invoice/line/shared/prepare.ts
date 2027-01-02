/**
 * One invoice line, checked and priced: the same rules whether it comes from a
 * new invoice, an edited draft or a line added on its own.
 */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import type { LedgerTransaction } from "@/chart-of-accounts/shared/ledger-write";
import { type LineShape, lineShape } from "@/finance/line-shape";
import { estimateProductScope } from "@/payment/estimate/shared/draft";
import { resolveUnitPrice } from "@/sales/pricelist/shared/pricing";
import type { LINE_SETTLEMENT_V1 } from "@/tax/line-settlement";

import { type InvoiceLineAccountingT, scopedTranslation } from "../i18n";
import { validateLineAccounting } from "./accounting";
import { calculateInvoiceLine } from "./amounts";

const LIMIT = 100_000_000;

export interface InvoiceLineInput extends LineShape {
  description: string;
  productId?: string | null;
  quantity: number;
  /** Undefined on a product line: the customer's price list decides. */
  unitPrice?: number;
  taxRate: number;
  revenueAccountId?: string | null;
  dimensionId?: string | null;
}

export type PreparedInvoiceLine = ReturnType<typeof calculateInvoiceLine> &
  Required<LineShape> & {
    description: string;
    productId: string | null;
    revenueAccountId: string | null;
    dimensionId: string | null;
  };

export async function prepareInvoiceLine(
  tx: LedgerTransaction,
  invoice: {
    companyId: string | null;
    userId: string;
    partnerId: string | null;
    currency: string;
    lineSettlement: typeof LINE_SETTLEMENT_V1 | undefined;
  },
  line: InvoiceLineInput,
  locale: CountryLanguage,
): Promise<
  | { line: PreparedInvoiceLine; issue?: undefined }
  | { issue: ReturnType<InvoiceLineAccountingT> }
> {
  const { t } = scopedTranslation.scopedT(locale);
  const { companyId } = invoice;
  const accountingIssue = await validateLineAccounting(
    tx,
    {
      companyId,
      revenueAccountId: line.revenueAccountId,
      dimensionId: line.dimensionId,
    },
    locale,
  );
  if (accountingIssue) {
    return { issue: accountingIssue };
  }
  // Checked before any price is read, so no other company's price shows.
  if (
    line.productId &&
    (!companyId ||
      !(await estimateProductScope(tx, companyId, invoice.userId, [
        line.productId,
      ])))
  ) {
    return { issue: t("errors.product") };
  }
  const unitPrice =
    line.unitPrice ??
    (line.productId && companyId
      ? (
          await resolveUnitPrice(tx, {
            companyId,
            userId: invoice.userId,
            partnerId: invoice.partnerId,
            productId: line.productId,
            quantity: line.quantity,
            currency: invoice.currency,
          })
        )?.unitPrice
      : undefined);
  if (unitPrice === undefined) {
    return { issue: t("errors.noPrice", { item: line.description }) };
  }
  const amounts = calculateInvoiceLine(
    { quantity: line.quantity, unitPrice, taxRate: line.taxRate },
    invoice.lineSettlement,
  );
  if (
    amounts.quantity <= 0 ||
    amounts.quantity >= LIMIT ||
    amounts.unitPrice >= LIMIT ||
    !Number.isFinite(amounts.lineTotal) ||
    amounts.lineTotal >= LIMIT
  ) {
    return { issue: t("errors.amount") };
  }
  return {
    line: {
      ...amounts,
      ...lineShape(line),
      description: line.description,
      productId: line.productId ?? null,
      revenueAccountId: line.revenueAccountId ?? null,
      dimensionId: line.dimensionId ?? null,
    },
  };
}
