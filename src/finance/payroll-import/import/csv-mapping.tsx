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
import { P } from "next-vibe/ui/components/typography";
import {
  useWidgetLocale,
  useWidgetTranslation,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminFormSection } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { type JSX, useId, useState } from "react";

import {
  missingPayrollCsvAmounts,
  missingPayrollCsvFields,
  PAYROLL_CSV_COLUMNS,
  type PayrollCsvField,
  payrollCsvLabels,
} from "../csv-columns";
import { applyPayrollCsvMapping, type inspectPayrollCsv } from "../parser";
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
  const labels: readonly string[] =
    payrollCsvLabels[getLanguageFromLocale(locale)];
  const labelFor = (field: PayrollCsvField): string =>
    field === "employeeName"
      ? t("statement.nameColumn")
      : field === "employeeRef"
        ? t("statement.personColumn")
        : (labels[PAYROLL_CSV_COLUMNS.indexOf(field)] ?? "");
  const missing = missingPayrollCsvFields(assignments);
  const originalMissing = missingPayrollCsvFields(csv.fields);
  const originalOmitted = missingPayrollCsvAmounts(csv.fields);
  const hasUnknown = csv.fields.includes(undefined);
  const optional = (["employeeName", "costCentreCode"] as const).filter(
    (field) => !csv.fields.includes(field),
  );
  const editable = hasUnknown
    ? [...originalMissing, ...originalOmitted, ...optional]
    : [];
  const omitted = missingPayrollCsvAmounts(assignments);

  return (
    <AdminFormSection
      title={t(
        hasUnknown ? "import.widget.mapColumns" : "payments.reviewColumns",
      )}
    >
      {originalMissing.length > 0 && !hasUnknown && (
        <P className="text-sm text-destructive">
          {t("payments.missingColumns", {
            columns: originalMissing.map(labelFor).join(", "),
          })}
        </P>
      )}
      <Div className="grid gap-3 @md:grid-cols-2">
        {editable.map((field) => {
          const label = labelFor(field);
          const chosen = assignments.indexOf(field);
          const inputId = `${id}-${field}`;
          return (
            <Div key={field} className="flex min-w-0 flex-col gap-1">
              <Label htmlFor={inputId}>{label}</Label>
              {missing.includes(field) && (
                <P className="text-sm text-destructive">
                  {t("statement.columnRequired")}
                </P>
              )}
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
                  {csv.headers.map(
                    (header, at) =>
                      csv.fields[at] === undefined && (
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
                      ),
                  )}
                </SelectContent>
              </Select>
            </Div>
          );
        })}
      </Div>
      {omitted.length > 0 && missing.length === 0 && (
        <P className="text-sm text-muted-foreground">
          {t("statement.zeroColumns", {
            columns: omitted.map(labelFor).join(", "),
          })}
        </P>
      )}
      {(hasUnknown || missing.length === 0) && (
        <Button
          type="button"
          className="h-auto min-h-9 self-start whitespace-normal text-left"
          disabled={missing.length > 0}
          onClick={() => onApply(applyPayrollCsvMapping(csv, assignments))}
        >
          {t(
            omitted.length > 0
              ? "statement.acceptZeroColumns"
              : "import.widget.useColumns",
          )}
        </Button>
      )}
    </AdminFormSection>
  );
}
