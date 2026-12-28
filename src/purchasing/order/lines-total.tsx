"use client";

import { useWidgetLocale } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX, ReactNode } from "react";

import { DocumentTotalBar } from "@/finance/document-form";
import {
  documentLineTotals,
  type ProductDocumentLine,
} from "@/finance/product-document-lines";
import { scopedTranslation as productsTranslation } from "@/products/i18n";
import { TaxCalculator } from "@/tax/calculator";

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
  children,
}: {
  lines: readonly ProductDocumentLine[];
  money: (amount: number) => string;
  children: ReactNode;
}): JSX.Element {
  const { t } = productsTranslation.scopedT(useWidgetLocale());
  const totals = documentLineTotals(lines, purchaseLinePreview);
  return (
    <DocumentTotalBar
      label={t("documentLine.total")}
      total={money(totals.gross)}
      breakdown={[
        `${t("documentLine.net")} ${money(totals.gross - totals.tax)}`,
        `${t("documentLine.taxRate")} ${money(totals.tax)}`,
        ...(totals.waitsForPrice
          ? [t("documentLine.supplierPricesOnSave")]
          : []),
      ].join(" · ")}
    >
      {children}
    </DocumentTotalBar>
  );
}
