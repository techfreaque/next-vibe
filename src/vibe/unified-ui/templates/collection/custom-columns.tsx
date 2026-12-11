"use client";

import { Div } from "next-vibe/ui/components/div";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { type JSX, useId } from "react";
import { z } from "zod";

import {
  type CustomColumn,
  customColumnSchema,
  customColumnValuesSchema,
  formatCustomColumnFilter,
  parseCustomColumnFilter,
} from "../../../core/definition/custom-columns";
import type { ResourceCustomColumns } from "../../../core/definition/resource-view";
import type { CountryLanguage } from "../../../core/i18n/core/config";
import { toIntlLocale } from "../../../core/i18n/core/language-utils";
import type { WidgetData } from "../../../core/utils/json";
import { scopedTranslation } from "./i18n";
import { readResourceField, type ResourceRecord } from "./projection";

/** Radix selects need a non-empty value for "no filter". */
const ANY = "__any";

/** The company's custom field definitions a list response carries. */
export function readCustomColumns(
  spec: ResourceCustomColumns | undefined,
  result: ResourceRecord | undefined,
): CustomColumn[] {
  if (!spec) {
    return [];
  }
  return (
    z
      .array(customColumnSchema)
      .safeParse(readResourceField(result, spec.fields)).data ?? []
  );
}

/** One row's custom field value. */
export function readCustomValue(
  spec: ResourceCustomColumns,
  row: ResourceRecord,
  key: string,
): WidgetData {
  const values = customColumnValuesSchema.safeParse(
    readResourceField(row, spec.values),
  ).data;
  return values && Object.hasOwn(values, key) ? values[key] : null;
}

/** Column id of a custom field: the row values path plus its key. */
export function customColumnId(
  spec: ResourceCustomColumns,
  column: CustomColumn,
): string {
  return `${spec.values}.${column.key}`;
}

/** A custom field value as plain text in the viewer's locale. */
export function formatCustomValue(
  column: CustomColumn,
  value: WidgetData,
  locale: CountryLanguage,
): string | undefined {
  if (value === null || value === undefined || value === "") {
    return undefined;
  }
  const { t } = scopedTranslation.scopedT(locale);
  if (typeof value === "boolean") {
    return t(value ? "yes" : "no");
  }
  if (typeof value === "number") {
    return new Intl.NumberFormat(toIntlLocale(locale)).format(value);
  }
  if (
    column.kind === "date" &&
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/u.test(value)
  ) {
    return new Intl.DateTimeFormat(toIntlLocale(locale), {
      dateStyle: "medium",
      timeZone: "UTC",
    }).format(new Date(`${value}T00:00:00Z`));
  }
  return typeof value === "string" ? value : undefined;
}

/** The request's custom filters as key to value. */
export function readCustomFilters(
  spec: ResourceCustomColumns | undefined,
  request: ResourceRecord | undefined,
): Record<string, string> {
  const value = spec?.filter
    ? readResourceField(request, spec.filter)
    : undefined;
  const list = z.array(z.string()).safeParse(value).data ?? [];
  return Object.fromEntries(
    list.flatMap((entry) => {
      const parsed = parseCustomColumnFilter(entry);
      return parsed ? [[parsed.key, parsed.value]] : [];
    }),
  );
}

/** Key to value filters as the request's "key=value" list (none: undefined). */
export function toCustomFilterList(
  filters: Readonly<Record<string, string>>,
): string[] | undefined {
  const list = Object.entries(filters)
    .filter(([, value]) => value.trim() !== "")
    .map(([key, value]) => formatCustomColumnFilter(key, value.trim()));
  return list.length > 0 ? list : undefined;
}

/** A filter chip text: "Label: value" with yes/no and dates localized. */
export function customFilterLabel(
  column: CustomColumn,
  value: string,
  locale: CountryLanguage,
): string {
  const shown =
    column.kind === "boolean"
      ? formatCustomValue(column, value === "true", locale)
      : column.kind === "number" && Number.isFinite(Number(value))
        ? formatCustomValue(column, Number(value), locale)
        : formatCustomValue(column, value, locale);
  return `${column.label}: ${shown ?? value}`;
}

function CustomFilterInput({
  column,
  value,
  locale,
  onChange,
}: {
  column: CustomColumn;
  value: string;
  locale: CountryLanguage;
  onChange: (value: string) => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const id = useId();
  const label = t("customFieldValue", { field: column.label });
  const choices =
    column.kind === "boolean"
      ? [
          { value: "true", label: t("yes") },
          { value: "false", label: t("no") },
        ]
      : column.kind === "choice"
        ? column.options.map((option) => ({ value: option, label: option }))
        : undefined;
  return (
    <Div className="flex min-w-0 flex-col gap-1">
      <Label htmlFor={id} className="text-xs">
        {column.label}
      </Label>
      {choices ? (
        <Select
          value={value || ANY}
          onValueChange={(next: string) => onChange(next === ANY ? "" : next)}
        >
          <SelectTrigger id={id} className="h-9">
            <SelectValue>
              {choices.find((choice) => choice.value === value)?.label ??
                t("allViews")}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ANY}>{t("allViews")}</SelectItem>
            {choices.map((choice) => (
              <SelectItem key={choice.value} value={choice.value}>
                {choice.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : (
        <Input
          id={id}
          type={
            column.kind === "number"
              ? "number"
              : column.kind === "date"
                ? "date"
                : "text"
          }
          aria-label={label}
          className="h-9"
          value={value}
          onChangeText={onChange}
        />
      )}
    </Div>
  );
}

/** Filter inputs for the company's custom fields in the filter panel. */
export function CustomColumnFilters({
  columns,
  draft,
  locale,
  onChange,
}: {
  columns: readonly CustomColumn[];
  draft: Readonly<Record<string, string>>;
  locale: CountryLanguage;
  onChange: (key: string, value: string) => void;
}): JSX.Element | null {
  const { t } = scopedTranslation.scopedT(locale);
  if (columns.length === 0) {
    return null;
  }
  return (
    <Div className="flex min-w-0 flex-col gap-3" data-custom-filters="">
      <P className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {t("customFieldsFilter")}
      </P>
      {columns.map((column) => (
        <CustomFilterInput
          key={column.key}
          column={column}
          value={draft[column.key] ?? ""}
          locale={locale}
          onChange={(value) => onChange(column.key, value)}
        />
      ))}
    </Div>
  );
}

/** A custom field cell: the formatted value or the empty marker. */
export function CustomColumnCell({
  column,
  value,
  locale,
  emptyLabel,
}: {
  column: CustomColumn;
  value: WidgetData;
  locale: CountryLanguage;
  emptyLabel: string;
}): JSX.Element {
  const text = formatCustomValue(column, value, locale);
  if (text === undefined) {
    return <Span className="text-muted-foreground/60">{emptyLabel}</Span>;
  }
  return (
    <Span
      className={
        column.kind === "number" || column.kind === "date"
          ? "tabular-nums whitespace-nowrap"
          : undefined
      }
    >
      {text}
    </Span>
  );
}
