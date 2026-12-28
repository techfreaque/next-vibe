"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Plus } from "next-vibe/ui/components/icons/Plus";
import { Trash2 } from "next-vibe/ui/components/icons/Trash2";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetDisabled,
  useWidgetLocale,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { DecimalInput } from "next-vibe/unified-ui/widgets/form-fields/number-field/decimal-input";
import type { JSX } from "react";

import { ProductPicker } from "@/finance/product-picker";

/** One editable line of a requisition or RFQ (numbers as typed text). */
export interface EditableLine {
  description: string;
  quantity: number;
  unit?: string;
  estimatedUnitPrice?: number;
  productId?: string;
}

export interface LinesEditorLabels {
  item: string;
  quantity: string;
  unit: string;
  price: string;
  add: string;
  remove: string;
  fromProducts: string;
  total?: string;
}

/**
 * Line editor for request forms: description (typed or picked from the
 * products), quantity, unit and (when `withPrice`) an estimated unit price.
 * Stateless; the form owns the lines.
 */
export function LinesEditor({
  lines,
  onChange,
  labels,
  withPrice,
  companyId,
  currency,
  showMissing,
}: {
  lines: readonly EditableLine[];
  onChange: (lines: EditableLine[]) => void;
  labels: LinesEditorLabels;
  withPrice: boolean;
  companyId: string | undefined;
  currency?: string;
  /** Marks empty required inputs once the form was sent. */
  showMissing: boolean;
}): JSX.Element {
  const locale = useWidgetLocale();
  const disabled = useWidgetDisabled();
  const update = (index: number, patch: Partial<EditableLine>): void => {
    onChange(
      lines.map((line, position) =>
        position === index ? { ...line, ...patch } : line,
      ),
    );
  };
  const total = lines.reduce(
    (sum, line) => sum + line.quantity * (line.estimatedUnitPrice ?? 0),
    0,
  );
  return (
    <Div className="flex flex-col gap-3">
      {lines.map((line, index) => {
        // The first row carries the visible column names on wide screens.
        const label = index === 0 ? undefined : "@lg:sr-only";
        const noItem = showMissing && line.description.trim() === "";
        const noQuantity = showMissing && !(line.quantity > 0);
        return (
          <Div
            key={index}
            className="grid grid-cols-2 items-start gap-3 border-b pb-3 @lg:grid-cols-12"
          >
            <Div
              className={cn(
                "col-span-2 flex flex-col gap-1.5",
                withPrice ? "@lg:col-span-5" : "@lg:col-span-7",
              )}
            >
              <Label className={label}>{labels.item}</Label>
              <Input
                aria-label={`${labels.item} ${index + 1}`}
                aria-invalid={noItem}
                className={cn("h-10", noItem && "border-destructive")}
                disabled={disabled}
                value={line.description}
                onChangeText={(value): void =>
                  update(index, { description: value })
                }
              />
              {line.productId ? (
                <Span className="text-xs text-muted-foreground">
                  {labels.fromProducts}
                </Span>
              ) : (
                <Div>
                  <ProductPicker
                    companyId={companyId}
                    disabled={disabled}
                    onSelect={(product): void =>
                      update(index, {
                        productId: product.id,
                        description: product.name,
                      })
                    }
                  />
                </Div>
              )}
            </Div>
            <Div className="flex flex-col gap-1.5 @lg:col-span-2">
              <Label className={label}>{labels.quantity}</Label>
              <DecimalInput
                aria-label={`${labels.quantity} ${index + 1}`}
                aria-invalid={noQuantity}
                className={noQuantity ? "border-destructive" : undefined}
                disabled={disabled}
                locale={locale}
                presentation="quantity"
                value={line.quantity > 0 ? line.quantity : undefined}
                onChange={(value): void => update(index, { quantity: value })}
                onClear={(): void => update(index, { quantity: 0 })}
              />
            </Div>
            <Div className="flex flex-col gap-1.5 @lg:col-span-2">
              <Label className={label}>{labels.unit}</Label>
              <Input
                className="h-10"
                aria-label={`${labels.unit} ${index + 1}`}
                disabled={disabled}
                value={line.unit ?? ""}
                onChangeText={(value): void =>
                  update(index, { unit: value || undefined })
                }
              />
            </Div>
            {withPrice ? (
              <Div className="flex flex-col gap-1.5 @lg:col-span-2">
                <Label className={label}>{labels.price}</Label>
                <DecimalInput
                  aria-label={`${labels.price} ${index + 1}`}
                  disabled={disabled}
                  locale={locale}
                  presentation="money"
                  currency={currency}
                  value={line.estimatedUnitPrice}
                  onChange={(value): void =>
                    update(index, { estimatedUnitPrice: value })
                  }
                  onClear={(): void =>
                    update(index, { estimatedUnitPrice: undefined })
                  }
                />
              </Div>
            ) : null}
            <Div className={cn("flex", index === 0 ? "@lg:pt-5" : undefined)}>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`${labels.remove} ${index + 1}`}
                disabled={disabled || lines.length <= 1}
                onClick={(): void => onChange(lines.toSpliced(index, 1))}
              >
                <Trash2 className="size-4" />
              </Button>
            </Div>
          </Div>
        );
      })}
      <Div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled}
          onClick={(): void =>
            onChange([...lines, { description: "", quantity: 1 }])
          }
        >
          <Plus className="mr-1 size-4" />
          {labels.add}
        </Button>
        {withPrice && labels.total && total > 0 && Number.isFinite(total) ? (
          <Span className="text-sm font-medium">
            {`${labels.total}: ${currency ? formatMoney(total, currency, locale) : new Intl.NumberFormat(stableIntlLocale(locale), { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(total)}`}
          </Span>
        ) : null}
      </Div>
    </Div>
  );
}
