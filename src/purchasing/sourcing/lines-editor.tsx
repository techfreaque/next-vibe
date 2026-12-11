"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Plus } from "next-vibe/ui/components/icons/Plus";
import { Trash2 } from "next-vibe/ui/components/icons/Trash2";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import type { JSX } from "react";

/** One editable line of a requisition or RFQ (numbers as typed text). */
export interface EditableLine {
  description: string;
  quantity: number;
  unit?: string;
  estimatedUnitPrice?: number;
}

export interface LinesEditorLabels {
  item: string;
  quantity: string;
  unit: string;
  price: string;
  add: string;
  remove: string;
}

function parseNumber(value: string): number | undefined {
  const parsed = Number(value.replace(",", "."));
  return value.trim() !== "" && Number.isFinite(parsed) ? parsed : undefined;
}

/**
 * Line editor for request forms: description, quantity, unit and (when
 * `withPrice`) an estimated unit price. Stateless; the form owns the lines.
 */
export function LinesEditor({
  lines,
  onChange,
  labels,
  withPrice,
}: {
  lines: readonly EditableLine[];
  onChange: (lines: EditableLine[]) => void;
  labels: LinesEditorLabels;
  withPrice: boolean;
}): JSX.Element {
  const update = (index: number, patch: Partial<EditableLine>): void => {
    onChange(
      lines.map((line, position) =>
        position === index ? { ...line, ...patch } : line,
      ),
    );
  };
  return (
    <Div className="flex flex-col gap-3">
      {lines.map((line, index) => (
        <Div
          key={index}
          className="grid gap-3 rounded-lg border p-3 @md:grid-cols-5"
        >
          <Div className="flex flex-col gap-1 @md:col-span-2">
            <Label>{labels.item}</Label>
            <Input
              value={line.description}
              onChangeText={(value): void =>
                update(index, { description: value })
              }
            />
          </Div>
          <Div className="flex flex-col gap-1">
            <Label>{labels.quantity}</Label>
            <Input
              keyboardType="decimal-pad"
              value={String(line.quantity)}
              onChangeText={(value): void =>
                update(index, { quantity: parseNumber(value) ?? 0 })
              }
            />
          </Div>
          <Div className="flex flex-col gap-1">
            <Label>{labels.unit}</Label>
            <Input
              value={line.unit ?? ""}
              onChangeText={(value): void =>
                update(index, { unit: value || undefined })
              }
            />
          </Div>
          {withPrice ? (
            <Div className="flex flex-col gap-1">
              <Label>{labels.price}</Label>
              <Input
                keyboardType="decimal-pad"
                value={
                  line.estimatedUnitPrice === undefined
                    ? ""
                    : String(line.estimatedUnitPrice)
                }
                onChangeText={(value): void =>
                  update(index, { estimatedUnitPrice: parseNumber(value) })
                }
              />
            </Div>
          ) : null}
          <Div className="flex items-end">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={lines.length <= 1}
              onClick={(): void => onChange(lines.toSpliced(index, 1))}
            >
              <Trash2 className="mr-1 h-4 w-4" />
              {labels.remove}
            </Button>
          </Div>
        </Div>
      ))}
      <Div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={(): void =>
            onChange([...lines, { description: "", quantity: 1 }])
          }
        >
          <Plus className="mr-1 h-4 w-4" />
          {labels.add}
        </Button>
      </Div>
    </Div>
  );
}
