"use client";

import { useWidgetLocale } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX, ReactNode } from "react";

import { DocumentTotalBar } from "@/finance/document-form";
import type { ListPrice } from "@/finance/list-prices";
import {
  documentLineTotals,
  type ProductDocumentLine,
} from "@/finance/product-document-lines";
import { scopedTranslation as productsTranslation } from "@/products/i18n";
import { TaxCalculator } from "@/tax/calculator";

import { scopedTranslation } from "../i18n";

/** The amounts a purchase order line is saved with. */
export function purchaseLinePreview(
  line: ProductDocumentLine & { unitPrice: number },
): { lineTotal: number; taxAmount: number } {
  const { taxAmount, total } = TaxCalculator.calculateLineItemTax({
    quantity: line.quantity,
    unitPrice: line.unitPrice,
    taxRate: line.taxRate ?? 0,
  });
  return { lineTotal: total, taxAmount };
}

/** A purchase order knows no line discount. */
export function purchaseLine(line: ProductDocumentLine): {
  productId?: string;
  description: string;
  quantity: number;
  unitPrice?: number;
  taxRate: number;
} {
  return {
    productId: line.productId,
    description: line.description,
    quantity: line.quantity,
    unitPrice: line.unitPrice,
    taxRate: line.taxRate ?? 0,
  };
}

export function PurchaseLinesTotalBar({
  lines,
  money,
  listPrice,
  children,
}: {
  lines: readonly ProductDocumentLine[];
  money: (amount: number) => string;
  listPrice: ListPrice;
  children: ReactNode;
}): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = productsTranslation.scopedT(locale);
  const { t: purchase } = scopedTranslation.scopedT(locale);
  const totals = documentLineTotals(lines, purchaseLinePreview, listPrice);
  const incomplete = lines.some(
    (line) =>
      Boolean(line.description || line.productId) &&
      !Number.isFinite(line.unitPrice ?? listPrice(line) ?? Number.NaN),
  );
  return (
    <DocumentTotalBar
      label={t("documentLine.total")}
      total={incomplete ? "—" : money(totals.gross)}
      breakdown={
        incomplete
          ? purchase("deliveryProgress.priceIncomplete")
          : [
              `${t("documentLine.net")} ${money(totals.gross - totals.tax)}`,
              `${t("documentLine.taxRate")} ${money(totals.tax)}`,
            ].join(" · ")
      }
    >
      {children}
    </DocumentTotalBar>
  );
}
