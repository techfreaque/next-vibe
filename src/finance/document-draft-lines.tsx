"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Plus } from "next-vibe/ui/components/icons/Plus";
import { Trash2 } from "next-vibe/ui/components/icons/Trash2";
import { Input } from "next-vibe/ui/components/input";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { DecimalInput } from "next-vibe/unified-ui/widgets/form-fields/number-field/decimal-input";
import { type JSX, type ReactNode, useId, useState } from "react";

import { scopedTranslation as productsTranslation } from "@/products/i18n";

import type { LineShape } from "./line-shape";
import { LineShapeFields } from "./line-shape-fields";

export type DraftNumberKey = "quantity" | "unitPrice" | "taxRate";
/** Reading order of the fields, for the messages below a line. */
type LineKey = DraftNumberKey | "description" | "discount";

interface DraftLine extends LineShape {
  id: string;
  description: string;
  quantity: number;
  /** Undefined: the price comes from a price list when the document is saved. */
  unitPrice: number | undefined;
  /** Percent, 10 for ten percent; only with `onDiscount`. */
  discountPercent?: number;
  taxRate: number;
  formattedTotal: string;
  errors?: Partial<Record<LineKey, boolean>>;
  taxControl?: ReactNode;
  /** The price that applies while the price field is empty. */
  automaticPrice?: string;
  /** Shown under the description, for example the linked product. */
  descriptionExtra?: ReactNode;
}
interface DraftLineLabels {
  title: string;
  description: string;
  /** Example text inside an empty description. */
  descriptionPlaceholder?: string;
  quantity: string;
  unitPrice: string;
  /** Shown while the unit price is left to the price list. */
  automaticPrice?: string;
  discount?: string;
  taxRate: string;
  total: string;
  add: string;
  remove: string;
  empty: string;
}

export function DocumentDraftLines({
  rows,
  labels,
  locale,
  disabled = false,
  maxLines,
  framed = true,
  onDescription,
  onNumber,
  onClearPrice,
  onDiscount,
  onShape,
  onAdd,
  onRemove,
}: {
  rows: readonly DraftLine[];
  labels: DraftLineLabels;
  locale: CountryLanguage;
  disabled?: boolean;
  maxLines: number;
  /** False when the surrounding form is the only surface. */
  framed?: boolean;
  onDescription: (index: number, text: string) => void;
  onNumber: (index: number, key: DraftNumberKey, value: number) => void;
  /** Lets an emptied price fall back to the price list. */
  onClearPrice?: (index: number) => void;
  /** Adds a discount column. */
  onDiscount?: (index: number, percent: number) => void;
  /** Adds position, unit and section to every line, once asked for. */
  onShape?: (index: number, change: LineShape) => void;
  onAdd: () => void;
  onRemove: (index: number) => void;
}): JSX.Element {
  const errorId = useId();
  const { t } = productsTranslation.scopedT(locale);
  const [shapeAsked, setShapeAsked] = useState(false);
  // A document that has them shows them; others stay as short as before.
  const shaped =
    onShape !== undefined &&
    (shapeAsked ||
      rows.some((row) => row.unit ?? row.positionNumber ?? row.section));
  const keys: readonly (DraftNumberKey | "discount")[] = onDiscount
    ? ["quantity", "unitPrice", "discount", "taxRate"]
    : ["quantity", "unitPrice", "taxRate"];
  // Wide: one header over plain rows. Narrow: every row carries its labels.
  const grid = onDiscount
    ? "@2xl:grid-cols-[minmax(10rem,3fr)_minmax(4.5rem,0.7fr)_minmax(6.5rem,1fr)_minmax(4.5rem,0.7fr)_minmax(7.5rem,1.1fr)_minmax(6rem,1fr)_2.5rem]"
    : "@2xl:grid-cols-[minmax(10rem,3fr)_minmax(4.5rem,0.7fr)_minmax(6.5rem,1fr)_minmax(7.5rem,1.1fr)_minmax(6rem,1fr)_2.5rem]";
  const lines = (
    <Div className="flex min-w-0 flex-col gap-3">
      {rows.length > 0 && (
        <Div className="flex min-w-0 flex-col">
          <Div
            aria-hidden="true"
            className={`hidden gap-2 border-b pb-2 text-xs font-medium text-muted-foreground @2xl:grid ${grid}`}
          >
            <Span>{labels.description}</Span>
            <Span className="text-right">{labels.quantity}</Span>
            <Span className="text-right">{labels.unitPrice}</Span>
            {onDiscount && (
              <Span className="text-right">{labels.discount}</Span>
            )}
            <Span>{labels.taxRate}</Span>
            <Span className="text-right">{labels.total}</Span>
            <Span />
          </Div>
          {rows.map((row, index) => (
            <Div
              key={row.id}
              className="flex min-w-0 flex-col gap-1 border-b py-3 @2xl:py-2"
            >
              <Div
                className={`grid min-w-0 grid-cols-2 items-start gap-2 ${grid}`}
              >
                <Div className="col-span-2 flex min-w-0 flex-col gap-1 @2xl:col-span-1">
                  <Span className="text-xs font-medium text-muted-foreground @2xl:hidden">
                    {labels.description}
                  </Span>
                  <Input
                    className="h-10"
                    aria-label={labels.description}
                    aria-invalid={Boolean(row.errors?.description)}
                    aria-describedby={
                      row.errors?.description
                        ? `${errorId}-${row.id}`
                        : undefined
                    }
                    placeholder={labels.descriptionPlaceholder}
                    value={row.description}
                    disabled={disabled}
                    onChangeText={(value) => onDescription(index, value)}
                  />
                  {row.errors?.description && (
                    <P
                      id={`${errorId}-${row.id}`}
                      className="text-xs text-destructive"
                    >
                      {t("documentLine.invalid.description")}
                    </P>
                  )}
                  {row.descriptionExtra}
                </Div>
                {keys.map((key) => (
                  <Div key={key} className="flex min-w-0 flex-col gap-1">
                    <Span className="text-xs font-medium text-muted-foreground @2xl:hidden">
                      {labels[key]}
                    </Span>
                    {key === "taxRate" && row.taxControl ? (
                      row.taxControl
                    ) : key === "discount" ? (
                      <DecimalInput
                        className="h-10"
                        aria-label={labels.discount}
                        presentation="percent-points"
                        value={row.discountPercent ?? 0}
                        locale={locale}
                        disabled={disabled}
                        aria-invalid={Boolean(row.errors?.discount)}
                        aria-describedby={
                          row.errors?.discount
                            ? `${errorId}-${row.id}-discount`
                            : undefined
                        }
                        onChange={(value) =>
                          onDiscount?.(index, Math.round(value * 100) / 100)
                        }
                      />
                    ) : (
                      <DecimalInput
                        className="h-10"
                        aria-label={labels[key]}
                        presentation={
                          key === "taxRate"
                            ? "percent"
                            : key === "unitPrice"
                              ? "money"
                              : "quantity"
                        }
                        value={row[key]}
                        placeholder={
                          key === "unitPrice" && row.unitPrice === undefined
                            ? (row.automaticPrice ?? labels.automaticPrice)
                            : undefined
                        }
                        onClear={
                          key === "unitPrice" && onClearPrice
                            ? (): void => onClearPrice(index)
                            : undefined
                        }
                        locale={locale}
                        disabled={disabled}
                        aria-invalid={Boolean(row.errors?.[key])}
                        aria-describedby={
                          row.errors?.[key]
                            ? `${errorId}-${row.id}-${key}`
                            : undefined
                        }
                        onChange={(value) => onNumber(index, key, value)}
                      />
                    )}
                    {row.errors?.[key] && (
                      <P
                        id={`${errorId}-${row.id}-${key}`}
                        className="text-xs text-destructive"
                      >
                        {t(`documentLine.invalid.${key}`)}
                      </P>
                    )}
                  </Div>
                ))}
                <Div className="flex min-w-0 flex-col gap-1 @2xl:items-end">
                  <Span className="text-xs font-medium text-muted-foreground @2xl:hidden">
                    {labels.total}
                  </Span>
                  <Span className="flex h-10 items-center text-sm font-semibold tabular-nums">
                    {row.formattedTotal}
                  </Span>
                </Div>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  aria-label={labels.remove}
                  title={labels.remove}
                  disabled={disabled}
                  onClick={() => onRemove(index)}
                  className="col-span-2 -mt-12 justify-self-end text-muted-foreground @2xl:col-span-1 @2xl:mt-0"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </Div>
              {shaped && (
                <LineShapeFields
                  value={row}
                  locale={locale}
                  disabled={disabled}
                  onChange={(change) => onShape(index, change)}
                />
              )}
            </Div>
          ))}
        </Div>
      )}
      {rows.length === 0 && (
        <P className="text-sm text-muted-foreground">{labels.empty}</P>
      )}
      <Button
        type="button"
        size="sm"
        variant={framed ? "outline" : "ghost"}
        className={framed ? "self-start" : "-ml-2 self-start text-primary"}
        disabled={disabled || rows.length >= maxLines}
        onClick={onAdd}
      >
        <Plus className="h-4 w-4" />
        {labels.add}
      </Button>
      {onShape && !shaped && (
        <Button
          type="button"
          size="sm"
          variant="ghost"
          className="-ml-2 self-start text-muted-foreground"
          disabled={disabled}
          onClick={() => setShapeAsked(true)}
        >
          {t("documentLine.shape")}
        </Button>
      )}
    </Div>
  );
  return framed ? (
    <SectionGroup title={labels.title}>{lines}</SectionGroup>
  ) : (
    lines
  );
}
