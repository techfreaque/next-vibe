"use client";

import { Button } from "next-vibe/ui/components/button";
import { DatePicker } from "next-vibe/ui/components/date-picker";
import { Div } from "next-vibe/ui/components/div";
import { Plus } from "next-vibe/ui/components/icons/Plus";
import { Trash2 } from "next-vibe/ui/components/icons/Trash2";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { useWidgetLocale } from "next-vibe/unified-ui/_shared/use-widget-context";
import { parseFormDate } from "next-vibe/unified-ui/widgets/form-fields/_shared/date-value";
import { isoDayFromPickerDate } from "next-vibe/unified-ui/widgets/form-fields/text-field/iso-date";
import type { JSX } from "react";

/** One agreed price as edited in a form. */
export interface EditablePrice {
  description: string;
  unit?: string;
  unitPrice: number;
  productId?: string;
}

/** One milestone as edited in a form. */
export interface EditableMilestone {
  title: string;
  dueDate?: string;
  amount?: number;
}

function parseNumber(value: string): number | undefined {
  const parsed = Number(value.replace(",", "."));
  return value.trim() !== "" && Number.isFinite(parsed) ? parsed : undefined;
}

function RowShell({
  children,
  removeLabel,
  onRemove,
}: {
  children: JSX.Element[];
  removeLabel: string;
  onRemove: () => void;
}): JSX.Element {
  return (
    <Div className="grid gap-3 rounded-lg border p-3 @md:grid-cols-5">
      {children}
      <Div className="flex items-end">
        <Button type="button" variant="ghost" size="sm" onClick={onRemove}>
          <Trash2 className="mr-1 h-4 w-4" />
          {removeLabel}
        </Button>
      </Div>
    </Div>
  );
}

function AddButton({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}): JSX.Element {
  return (
    <Div>
      <Button type="button" variant="outline" size="sm" onClick={onClick}>
        <Plus className="mr-1 h-4 w-4" />
        {label}
      </Button>
    </Div>
  );
}

/** Agreed prices: item, unit and unit price. Stateless; the form owns them. */
export function PricesEditor({
  prices,
  onChange,
  labels,
}: {
  prices: readonly EditablePrice[];
  onChange: (prices: EditablePrice[]) => void;
  labels: {
    item: string;
    unit: string;
    price: string;
    add: string;
    remove: string;
  };
}): JSX.Element {
  const update = (index: number, patch: Partial<EditablePrice>): void => {
    onChange(
      prices.map((price, position) =>
        position === index ? { ...price, ...patch } : price,
      ),
    );
  };
  return (
    <Div className="flex flex-col gap-3">
      {prices.map((price, index) => (
        <RowShell
          key={index}
          removeLabel={labels.remove}
          onRemove={(): void => onChange(prices.toSpliced(index, 1))}
        >
          <Div className="flex flex-col gap-1 @md:col-span-2">
            <Label>{labels.item}</Label>
            <Input
              value={price.description}
              onChangeText={(value): void =>
                update(index, { description: value })
              }
            />
          </Div>
          <Div className="flex flex-col gap-1">
            <Label>{labels.unit}</Label>
            <Input
              value={price.unit ?? ""}
              onChangeText={(value): void =>
                update(index, { unit: value || undefined })
              }
            />
          </Div>
          <Div className="flex flex-col gap-1">
            <Label>{labels.price}</Label>
            <Input
              keyboardType="decimal-pad"
              value={String(price.unitPrice)}
              onChangeText={(value): void =>
                update(index, { unitPrice: parseNumber(value) ?? 0 })
              }
            />
          </Div>
        </RowShell>
      ))}
      <AddButton
        label={labels.add}
        onClick={(): void =>
          onChange([...prices, { description: "", unitPrice: 0 }])
        }
      />
    </Div>
  );
}

/** Milestones: title, due date and amount. Stateless; the form owns them. */
export function MilestonesEditor({
  milestones,
  onChange,
  labels,
}: {
  milestones: readonly EditableMilestone[];
  onChange: (milestones: EditableMilestone[]) => void;
  labels: {
    title: string;
    dueDate: string;
    amount: string;
    add: string;
    remove: string;
  };
}): JSX.Element {
  const locale = useWidgetLocale();
  const update = (index: number, patch: Partial<EditableMilestone>): void => {
    onChange(
      milestones.map((milestone, position) =>
        position === index ? { ...milestone, ...patch } : milestone,
      ),
    );
  };
  return (
    <Div className="flex flex-col gap-3">
      {milestones.map((milestone, index) => (
        <RowShell
          key={index}
          removeLabel={labels.remove}
          onRemove={(): void => onChange(milestones.toSpliced(index, 1))}
        >
          <Div className="flex flex-col gap-1 @md:col-span-2">
            <Label>{labels.title}</Label>
            <Input
              value={milestone.title}
              onChangeText={(value): void => update(index, { title: value })}
            />
          </Div>
          <Div className="flex flex-col gap-1">
            <Label>{labels.dueDate}</Label>
            <DatePicker
              aria-label={labels.dueDate}
              locale={locale}
              value={parseFormDate(milestone.dueDate)}
              onChange={(value) =>
                update(index, { dueDate: isoDayFromPickerDate(value) })
              }
            />
          </Div>
          <Div className="flex flex-col gap-1">
            <Label>{labels.amount}</Label>
            <Input
              keyboardType="decimal-pad"
              value={
                milestone.amount === undefined ? "" : String(milestone.amount)
              }
              onChangeText={(value): void =>
                update(index, { amount: parseNumber(value) })
              }
            />
          </Div>
        </RowShell>
      ))}
      <AddButton
        label={labels.add}
        onClick={(): void => onChange([...milestones, { title: "" }])}
      />
    </Div>
  );
}
