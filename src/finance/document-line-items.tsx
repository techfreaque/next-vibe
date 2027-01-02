"use client";

import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import {
  RecordTable,
  type RecordTableProps,
} from "next-vibe/ui/components/record-table";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { formatQuantity } from "next-vibe/unified-ui/_shared/format-money";
import { useWidgetLocale } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX, ReactNode } from "react";

import {
  lineQuantity,
  type LineShape,
  lineTitle,
  sectionStarts,
} from "./line-shape";

interface DocumentLineItem extends LineShape {
  id: string;
  description: string;
  /** Quiet second line, such as the account the line is booked on. */
  detail?: string;
  note?: string;
  quantity: number;
  unitPrice: number;
  taxAmount: number;
  lineTotal: number;
}

export function DocumentLineItems({
  title,
  lines,
  labels,
  money,
  action,
  sums,
}: {
  title: string;
  lines: DocumentLineItem[];
  labels: {
    description?: string;
    quantity: string;
    unitPrice: string;
    tax: string;
    total: string;
  };
  money: (amount: number) => string;
  action?: { label: string; render: (line: DocumentLineItem) => ReactNode };
  /** The calculation below the lines: net, VAT, total, paid, still open. */
  sums?: readonly {
    key: string;
    label: string;
    value: string;
    strong?: boolean;
  }[];
}): JSX.Element {
  const locale = useWidgetLocale();
  const headings = sectionStarts(lines);
  const columns: RecordTableProps["columns"] = [
    { id: "description", label: labels.description ?? title },
    { id: "quantity", label: labels.quantity, numeric: true },
    { id: "unitPrice", label: labels.unitPrice, numeric: true },
    { id: "tax", label: labels.tax, numeric: true },
    { id: "total", label: labels.total, numeric: true },
    ...(action ? [{ id: "action", label: action.label }] : []),
  ];

  return (
    <SectionGroup title={title}>
      <RecordTable
        label={title}
        plain
        columns={columns}
        rows={lines.map((line, index) => {
          const name = (
            <Span className="font-medium [overflow-wrap:anywhere]">
              {lineTitle(line)}
            </Span>
          );
          const heading = headings[index];
          const description = heading ? (
            <Div className="flex min-w-0 flex-col gap-1">
              <Span className="text-xs font-semibold text-muted-foreground">
                {heading}
              </Span>
              {name}
            </Div>
          ) : (
            name
          );
          const total = (
            <Span className="font-medium">{money(line.lineTotal)}</Span>
          );
          return {
            id: line.id,
            cells: {
              description:
                line.note || line.detail ? (
                  <Div className="flex min-w-0 flex-col gap-0.5">
                    {description}
                    {line.detail && (
                      <Span className="text-xs text-muted-foreground">
                        {line.detail}
                      </Span>
                    )}
                    {line.note && (
                      <Span className="text-xs text-warning">{line.note}</Span>
                    )}
                  </Div>
                ) : (
                  description
                ),
              quantity: lineQuantity(
                formatQuantity(line.quantity, locale),
                line.unit,
                locale,
              ),
              unitPrice: money(line.unitPrice),
              tax: money(line.taxAmount),
              total,
              action: action?.render(line),
            },
          };
        })}
        compact={
          <Div className="flex min-w-0 flex-col gap-2">
            {lines.map((line, index) => (
              <Div
                key={line.id}
                className="flex min-w-0 flex-col gap-2 rounded-md border p-3"
              >
                {headings[index] && (
                  <P className="text-xs font-semibold text-muted-foreground">
                    {headings[index]}
                  </P>
                )}
                <P className="text-sm font-medium [overflow-wrap:anywhere]">
                  {lineTitle(line)}
                </P>
                {line.detail && (
                  <P className="text-xs text-muted-foreground">{line.detail}</P>
                )}
                {line.note && (
                  <P className="text-xs text-warning">{line.note}</P>
                )}
                <DetailGrid className="grid-cols-2">
                  <DetailField
                    label={labels.quantity}
                    value={lineQuantity(
                      formatQuantity(line.quantity, locale),
                      line.unit,
                      locale,
                    )}
                  />
                  <DetailField
                    label={labels.unitPrice}
                    value={money(line.unitPrice)}
                  />
                  <DetailField
                    label={labels.tax}
                    value={money(line.taxAmount)}
                  />
                  <DetailField
                    label={labels.total}
                    value={money(line.lineTotal)}
                  />
                </DetailGrid>
                {action?.render(line)}
              </Div>
            ))}
          </Div>
        }
      />
      {!!sums?.length && (
        <Div className="flex w-full flex-col gap-2 pt-1 text-sm @md:ml-auto @md:max-w-xs">
          {sums.map((sum) => (
            <Div
              key={sum.key}
              className={
                sum.strong
                  ? "flex justify-between gap-4 border-t pt-2 text-base font-semibold"
                  : "flex justify-between gap-4"
              }
            >
              <Span className={sum.strong ? "" : "text-muted-foreground"}>
                {sum.label}
              </Span>
              <Span className="whitespace-nowrap tabular-nums">
                {sum.value}
              </Span>
            </Div>
          ))}
        </Div>
      )}
    </SectionGroup>
  );
}
