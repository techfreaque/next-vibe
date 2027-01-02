"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { type JSX, useEffect, useRef, useState } from "react";
import type { FieldErrors } from "react-hook-form";

import { scopedTranslation as productsTranslation } from "@/products/i18n";

import { DocumentDraftLines } from "./document-draft-lines";
import { DocumentVatPicker } from "./document-vat-picker";
import { newLineVatRate, useDocumentVatRates } from "./document-vat-rates";
import { type LineShape } from "./line-shape";
import type { ListPrice } from "./list-prices";
import { ProductPicker } from "./product-picker";

export interface ProductDocumentLine extends LineShape {
  /** The saved line this row changes; a new row has none. */
  id?: string;
  productId?: string;
  description: string;
  quantity: number;
  /** Undefined on a product line: the price list decides on save. */
  unitPrice?: number;
  discountPercent?: number;
  taxRate?: number;
}

type LineErrors = FieldErrors<ProductDocumentLine>;

/**
 * The lines of an order: typed freely or taken from the product list, whose
 * price applies while the price field is left empty.
 */
export function ProductDocumentLines({
  lines,
  errors,
  companyId,
  disabled = false,
  selling = false,
  discounts = selling,
  vatFree = false,
  maxLines = 200,
  startWithLine = true,
  shaped = false,
  listPrice,
  money,
  lineTotal,
  onChange,
}: {
  lines: readonly ProductDocumentLine[];
  errors?: readonly (LineErrors | undefined)[];
  companyId: string | undefined;
  disabled?: boolean;
  /** A sale has list prices; a purchase supplier prices. */
  selling?: boolean;
  /** Whether a line can carry its own discount. */
  discounts?: boolean;
  /** Reverse charge, export or exempt: every line stays at 0 %. */
  vatFree?: boolean;
  maxLines?: number;
  /** Opens with one empty line, ready to type. */
  startWithLine?: boolean;
  /** Quote, order and invoice lines can have position, unit and section. */
  shaped?: boolean;
  /** What a product line costs while its price field is empty. */
  listPrice?: ListPrice;
  money: (amount: number) => string;
  /** Gross total of a priced line. */
  lineTotal: (line: ProductDocumentLine & { unitPrice: number }) => number;
  onChange: (lines: ProductDocumentLine[], typed: boolean) => void;
}): JSX.Element {
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const { t } = productsTranslation.scopedT(locale);
  const vatRates = useDocumentVatRates(companyId, interactive && !disabled);
  // Lines carry no id until saved; their inputs keep half-typed text, so each
  // one needs a key that survives removing the line above it.
  const [keys, setKeys] = useState<readonly number[]>([]);
  const nextKey = Math.max(-1, ...keys) + 1;
  const rowKeys = [...lines.keys()].map(
    (index) => keys[index] ?? nextKey + index,
  );

  const patch = (index: number, change: Partial<ProductDocumentLine>): void => {
    onChange(
      lines.map((line, position) =>
        position === index ? { ...line, ...change } : line,
      ),
      true,
    );
  };

  const started = useRef(false);
  const latest = useRef({ lines, onChange });
  useEffect(() => {
    latest.current = { lines, onChange };
  });
  const usualRate = vatFree ? 0 : newLineVatRate(vatRates, []);
  const ratesReady = vatRates.length > 0;
  useEffect(() => {
    if (!interactive || !startWithLine) {
      return;
    }
    const current = latest.current;
    if (!started.current && current.lines.length === 0) {
      current.onChange(
        [{ description: "", quantity: 1, taxRate: usualRate }],
        false,
      );
    } else if (ratesReady) {
      const [first] = current.lines;
      if (
        current.lines.length === 1 &&
        (first.taxRate === undefined || (!first.description && !first.taxRate))
      ) {
        current.onChange([{ ...first, taxRate: usualRate }], false);
      }
    }
    started.current = true;
  }, [interactive, ratesReady, startWithLine, usualRate]);

  return (
    <DocumentDraftLines
      locale={locale}
      disabled={disabled}
      maxLines={maxLines}
      framed={false}
      labels={{
        title: t("documentLine.item"),
        description: t("documentLine.item"),
        descriptionPlaceholder: t("documentLine.itemExample"),
        quantity: t("documentLine.quantity"),
        unitPrice: t("documentLine.unitPrice"),
        discount: t("documentLine.discount"),
        taxRate: t("documentLine.taxRate"),
        total: t("documentLine.total"),
        add: t("documentLine.add"),
        remove: t("documentLine.remove"),
        empty: t("documentLine.empty"),
      }}
      rows={lines.map((line, index) => {
        const lineErrors = errors?.[index];
        const automatic =
          line.unitPrice === undefined ? listPrice?.(line) : undefined;
        const unitPrice = line.unitPrice ?? automatic ?? undefined;
        const total =
          unitPrice === undefined
            ? undefined
            : lineTotal({ ...line, unitPrice });
        const taxControl = (
          <DocumentVatPicker
            rates={vatRates}
            value={line.taxRate ?? 0}
            label={t("documentLine.taxRate")}
            manualLabel={t("documentLine.otherRate")}
            disabled={disabled || vatFree}
            invalid={Boolean(lineErrors?.taxRate)}
            onChange={(taxRate) => patch(index, { taxRate })}
          />
        );
        const descriptionExtra = interactive ? (
          <Div className="flex flex-wrap items-center gap-x-2">
            {line.productId && (
              <Span className="text-xs text-muted-foreground">
                {t("documentLine.linked")}
              </Span>
            )}
            {line.productId ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="-ml-2 h-7 px-2 text-xs text-primary"
                disabled={disabled}
                onClick={() =>
                  patch(index, {
                    productId: undefined,
                    unitPrice,
                  })
                }
              >
                {t("documentLine.unlink")}
              </Button>
            ) : (
              <ProductPicker
                companyId={companyId}
                disabled={disabled}
                showSalesPrice={selling}
                onSelect={(product) =>
                  patch(index, {
                    productId: product.id,
                    description: product.name,
                    unitPrice: undefined,
                    taxRate: vatFree
                      ? 0
                      : selling
                        ? (product.defaultTaxRate ?? line.taxRate)
                        : line.taxRate,
                  })
                }
              />
            )}
          </Div>
        ) : undefined;
        return {
          id: String(rowKeys[index]),
          description: line.description,
          quantity: line.quantity,
          unitPrice: line.unitPrice,
          automaticPrice:
            line.productId && line.unitPrice === undefined
              ? unitPrice === undefined
                ? t(
                    selling
                      ? "documentLine.listPrice"
                      : "documentLine.supplierPrice",
                  )
                : money(unitPrice)
              : undefined,
          discountPercent: line.discountPercent,
          taxRate: line.taxRate ?? 0,
          formattedTotal:
            total !== undefined && Number.isFinite(total) ? money(total) : "",
          taxControl,
          descriptionExtra,
          unit: line.unit,
          positionNumber: line.positionNumber,
          section: line.section,
          errors: {
            description: Boolean(lineErrors?.description),
            quantity: Boolean(lineErrors?.quantity),
            unitPrice:
              Boolean(lineErrors?.unitPrice) ||
              Boolean(line.productId && automatic === null),
            discount: Boolean(lineErrors?.discountPercent),
            taxRate: Boolean(lineErrors?.taxRate),
          },
        };
      })}
      onDescription={(index, description) => patch(index, { description })}
      onNumber={(index, key, value) =>
        patch(
          index,
          key === "quantity"
            ? { quantity: value }
            : key === "unitPrice"
              ? { unitPrice: value }
              : { taxRate: value },
        )
      }
      onClearPrice={(index) =>
        patch(index, {
          unitPrice: lines[index]?.productId ? undefined : Number.NaN,
        })
      }
      onDiscount={
        discounts
          ? (index, discountPercent) => patch(index, { discountPercent })
          : undefined
      }
      onShape={shaped ? patch : undefined}
      onAdd={() => {
        setKeys([...rowKeys, nextKey + lines.length]);
        onChange(
          [
            ...lines,
            {
              description: "",
              quantity: 1,
              taxRate: vatFree ? 0 : newLineVatRate(vatRates, lines),
              // The next line usually belongs to the same section.
              section: lines.at(-1)?.section,
            },
          ],
          true,
        );
      }}
      onRemove={(index) => {
        setKeys(rowKeys.toSpliced(index, 1));
        onChange(lines.toSpliced(index, 1), true);
      }}
    />
  );
}

/** What the lines come to; lines without a known price are left out. */
export function documentLineTotals(
  lines: readonly ProductDocumentLine[],
  amounts: (line: ProductDocumentLine & { unitPrice: number }) => {
    lineTotal: number;
    taxAmount: number;
  },
  listPrice?: ListPrice,
): {
  gross: number;
  tax: number;
  waitsForPrice: boolean;
  /** A product has no list price: saving needs a typed one. */
  missesPrice: boolean;
} {
  let gross = 0;
  let tax = 0;
  let waitsForPrice = false;
  let missesPrice = false;
  for (const line of lines) {
    const unitPrice = line.unitPrice ?? listPrice?.(line);
    if (unitPrice === undefined || unitPrice === null) {
      waitsForPrice ||=
        Boolean(line.productId) && line.quantity > 0 && unitPrice === undefined;
      missesPrice ||= Boolean(line.productId) && unitPrice === null;
      continue;
    }
    const amount = amounts({ ...line, unitPrice });
    if (Number.isFinite(amount.lineTotal)) {
      gross += Math.round(amount.lineTotal * 10_000);
      tax += Math.round(amount.taxAmount * 10_000);
    }
  }
  return {
    gross: gross / 10_000,
    tax: tax / 10_000,
    waitsForPrice,
    missesPrice,
  };
}
