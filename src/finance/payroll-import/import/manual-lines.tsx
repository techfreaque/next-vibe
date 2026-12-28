"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Plus } from "next-vibe/ui/components/icons/Plus";
import { X } from "next-vibe/ui/components/icons/X";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { DecimalInput } from "next-vibe/unified-ui/widgets/form-fields/number-field/decimal-input";
import { type JSX, useState } from "react";

import { scopedTranslation } from "../i18n";
import {
  MANUAL_AMOUNTS,
  manualNet,
  type ManualRow,
  manualRowsText,
} from "./manual-rows";

const emptyRow = (id: number): ManualRow => ({
  id,
  employeeRef: "",
  costCentreCode: "",
});

/** Payroll typed by hand, one block per person. Net follows until it is typed. */
export function ManualPayrollLines({
  locale,
  currency,
  onChange,
}: {
  locale: CountryLanguage;
  currency?: string;
  onChange: (text: string) => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const [rows, setRows] = useState<ManualRow[]>(() => [emptyRow(1)]);
  const save = (next: ManualRow[]): void => {
    setRows(next);
    onChange(manualRowsText(next));
  };
  const patch = (id: number, change: Partial<ManualRow>): void =>
    save(rows.map((row) => (row.id === id ? { ...row, ...change } : row)));
  return (
    <Div className="flex flex-col gap-3">
      {rows.map((row, index) => (
        <Div
          key={row.id}
          className="grid grid-cols-2 gap-3 rounded-lg border p-3 @lg:grid-cols-5"
        >
          <Div className="col-span-2 flex flex-col gap-1.5 @lg:col-span-3">
            <Label htmlFor={`payroll-person-${row.id}`}>
              {t("import.manual.person")}
            </Label>
            <Input
              id={`payroll-person-${row.id}`}
              value={row.employeeRef}
              onChange={(event) =>
                patch(row.id, { employeeRef: event.target.value })
              }
            />
          </Div>
          <Div className="col-span-2 flex items-end gap-2">
            <Div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <Label htmlFor={`payroll-centre-${row.id}`}>
                {t("import.manual.costCentre")}
              </Label>
              <Input
                id={`payroll-centre-${row.id}`}
                value={row.costCentreCode}
                onChange={(event) =>
                  patch(row.id, { costCentreCode: event.target.value })
                }
              />
            </Div>
            {rows.length > 1 && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={t("import.manual.remove", { number: index + 1 })}
                onClick={() => save(rows.filter((item) => item.id !== row.id))}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </Div>
          {MANUAL_AMOUNTS.map((key) => {
            const id = `payroll-${key}-${row.id}`;
            const value =
              key === "netPayable"
                ? (row.netPayable ?? manualNet(row))
                : row[key];
            return (
              <Div key={key} className="flex min-w-0 flex-col gap-1.5">
                <Label htmlFor={id}>{t(`import.manual.${key}`)}</Label>
                <DecimalInput
                  id={id}
                  value={value}
                  locale={locale}
                  presentation="money"
                  currency={currency}
                  suffix={currency}
                  onChange={(next) => patch(row.id, { [key]: next })}
                  onClear={() => patch(row.id, { [key]: undefined })}
                />
              </Div>
            );
          })}
        </Div>
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="self-start"
        onClick={() =>
          save([...rows, emptyRow(Math.max(...rows.map((row) => row.id)) + 1)])
        }
      >
        <Plus className="h-4 w-4" />
        {t("import.manual.add")}
      </Button>
    </Div>
  );
}
