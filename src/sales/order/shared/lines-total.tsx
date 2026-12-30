"use client";

import {
  formatMoney,
  formatMoneyAmount,
} from "next-vibe/unified-ui/_shared/format-money";
import { useWidgetLocale } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX, ReactNode } from "react";

import { DocumentTotalBar } from "@/finance/document-form";
import type { ListPrice } from "@/finance/list-prices";
import {
  documentLineTotals,
  type ProductDocumentLine,
} from "@/finance/product-document-lines";
import { calculateInvoiceLine } from "@/payment/invoice/line/shared/amounts";
import { scopedTranslation as productsTranslation } from "@/products/i18n";
import { TaxCalculator } from "@/tax/calculator";
import {
  LINE_SETTLEMENT_V1,
  supportsLineCentSettlement,
} from "@/tax/line-settlement";

/** Discount first, then VAT on the discounted price, as the order is saved. */
export function salesLinePreview(
  line: ProductDocumentLine & { unitPrice: number },
  currency: string | undefined,
): { lineTotal: number; taxAmount: number } {
  return calculateInvoiceLine(
    {
      quantity: line.quantity,
      unitPrice: TaxCalculator.roundToFour(
        (line.unitPrice * (100 - (line.discountPercent ?? 0))) / 100,
      ),
      taxRate: line.taxRate ?? 0,
    },
    currency && supportsLineCentSettlement(currency)
      ? LINE_SETTLEMENT_V1
      : undefined,
  );
}

/** A sales line always carries its discount and tax rate. */
export function salesLine(
  line: ProductDocumentLine,
): ProductDocumentLine & { discountPercent: number; taxRate: number } {
  return {
    ...line,
    discountPercent: line.discountPercent ?? 0,
    taxRate: line.taxRate ?? 0,
  };
}

export function SalesLinesTotalBar({
  lines,
  currency,
  listPrice,
  children,
  placement,
}: {
  lines: readonly ProductDocumentLine[];
  currency: string | undefined;
  /** What product lines cost while their price field is empty. */
  listPrice?: ListPrice;
  children: ReactNode;
  placement?: "before" | "after";
}): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = productsTranslation.scopedT(locale);
  const money = (amount: number): string =>
    currency
      ? formatMoney(amount, currency, locale)
      : formatMoneyAmount(amount, locale);
  const totals = documentLineTotals(
    lines,
    (line) => salesLinePreview(line, currency),
    listPrice,
  );
  const incomplete = totals.missesPrice || totals.waitsForPrice;
  const breakdown = totals.missesPrice
    ? t("documentLine.noListPrice")
    : totals.waitsForPrice
      ? t(
          listPrice?.loading
            ? "documentLine.pricesLoading"
            : "documentLine.pricesOnSave",
        )
      : [
          `${t("documentLine.net")} ${money(totals.gross - totals.tax)}`,
          `${t("documentLine.taxRate")} ${money(totals.tax)}`,
        ].join(" · ");
  return (
    <DocumentTotalBar
      placement={placement}
      label={t("documentLine.total")}
      total={incomplete ? "…" : money(totals.gross)}
      breakdown={breakdown}
    >
      {children}
    </DocumentTotalBar>
  );
}
