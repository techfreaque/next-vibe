"use client";

import { getLanguageFromLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Label } from "next-vibe/ui/components/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import {
  useWidgetLocale,
  useWidgetTranslation,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminFormSection } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { type JSX, useId, useState } from "react";

import {
  hasPayrollCsvFields,
  PAYROLL_CSV_FIELDS,
  payrollCsvLabels,
} from "../csv-columns";
import type { inspectPayrollCsv } from "../parser";
import type definition from "./definition";

export function PayrollCsvMapping({
  csv,
  onApply,
}: {
  csv: NonNullable<ReturnType<typeof inspectPayrollCsv>>;
  onApply: (value: string) => void;
}): JSX.Element {
  const locale = useWidgetLocale();
  const t = useWidgetTranslation<typeof definition.POST>();
  const id = useId();
  const [assignments, setAssignments] = useState(csv.fields);
  const labels = payrollCsvLabels[getLanguageFromLocale(locale)];

  return (
    <AdminFormSection title={t("import.widget.mapColumns")}>
      <Div className="grid gap-3 @md:grid-cols-2">
        {PAYROLL_CSV_FIELDS.map((field, index) => {
          const label = labels[index];
          const chosen = assignments.indexOf(field);
          const inputId = `${id}-${field}`;
          return (
            <Div key={field} className="flex min-w-0 flex-col gap-1">
              <Label htmlFor={inputId}>{label}</Label>
              <Select
                value={chosen < 0 ? "-" : String(chosen)}
                onValueChange={(value) =>
                  setAssignments((current) =>
                    current.map((assigned, at) =>
                      String(at) === value
                        ? field
                        : assigned === field
                          ? undefined
                          : assigned,
                    ),
                  )
                }
              >
                <SelectTrigger id={inputId} className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="-">
                    {t("import.widget.noColumn")}
                  </SelectItem>
                  {csv.headers.map((header, at) => (
                    <SelectItem
                      key={at}
                      value={String(at)}
                      disabled={
                        assignments[at] !== undefined &&
                        assignments[at] !== field
                      }
                    >
                      {t("import.widget.sourceColumn", {
                        index: at + 1,
                        header,
                      })}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Div>
          );
        })}
      </Div>
      <Button
        type="button"
        variant="outline"
        className="self-start"
        disabled={!hasPayrollCsvFields(assignments)}
        onClick={() =>
          onApply(
            assignments.map((field) => field ?? "").join(csv.separator) +
              "\n" +
              csv.body,
          )
        }
      >
        {t("import.widget.useColumns")}
      </Button>
    </AdminFormSection>
  );
}
