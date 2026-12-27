"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Check } from "next-vibe/ui/components/icons/Check";
import { Pencil } from "next-vibe/ui/components/icons/Pencil";
import { X } from "next-vibe/ui/components/icons/X";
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
import { type JSX, useId, useRef, useState } from "react";
import { z } from "zod";

import {
  type CustomColumn,
  customColumnSchema,
  type CustomColumnValue,
  customColumnValueSchema,
  customColumnValuesSchema,
  formatCustomColumnFilter,
  parseCustomColumnFilter,
} from "../../../core/definition/custom-columns";
import type { ResourceCustomColumns } from "../../../core/definition/resource-view";
import type { CountryLanguage } from "../../../core/i18n/core/config";
import { toIntlLocale } from "../../../core/i18n/core/language-utils";
import type { WidgetData } from "../../../core/utils/json";
import { parseError } from "../../../core/utils/parse-error";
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
  emptyLabel,
  disabled,
  onSave,
  onCancel,
}: {
  column: CustomColumn;
  value: string;
  locale: CountryLanguage;
  onChange: (value: string) => void;
  emptyLabel?: string;
  disabled?: boolean;
  onSave?: () => void;
  onCancel?: () => void;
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
      <Label htmlFor={id} className={onSave ? "sr-only" : "text-xs"}>
        {column.label}
      </Label>
      {choices ? (
        <Select
          value={value || ANY}
          disabled={disabled}
          onValueChange={(next: string) => onChange(next === ANY ? "" : next)}
        >
          <SelectTrigger id={id} className="h-9">
            <SelectValue>
              {choices.find((choice) => choice.value === value)?.label ??
                emptyLabel ??
                t("allViews")}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ANY}>{emptyLabel ?? t("allViews")}</SelectItem>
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
          disabled={disabled}
          onKeyDown={(event) => {
            if (event.key === "Enter" && onSave && !disabled) {
              event.preventDefault();
              onSave();
            }
            if (event.key === "Escape" && onCancel && !disabled) {
              event.preventDefault();
              onCancel();
            }
          }}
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
  save,
}: {
  column: CustomColumn;
  value: WidgetData;
  locale: CountryLanguage;
  emptyLabel: string;
  save?: (value: CustomColumnValue) => Promise<string | undefined>;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const [draft, setDraft] = useState<string>();
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  const parsedValue = customColumnValueSchema.safeParse(value);
  const raw =
    parsedValue.success && parsedValue.data !== null
      ? String(parsedValue.data)
      : "";
  const text = formatCustomValue(column, value, locale);
  const label = t("customFieldValue", { field: column.label });
  const commit = async (): Promise<void> => {
    if (!save || draft === undefined || inFlight.current) {
      return;
    }
    inFlight.current = true;
    setBusy(true);
    setError(undefined);
    try {
      const next =
        draft === ""
          ? null
          : column.kind === "number"
            ? Number(draft)
            : column.kind === "boolean"
              ? draft === "true"
              : draft;
      const failure = await save(next);
      if (failure) {
        setError(failure);
      } else {
        setDraft(undefined);
      }
    } catch (failure) {
      setError(parseError(failure).message);
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };

  if (save && draft !== undefined) {
    return (
      <Div
        className="min-w-[10rem]"
        role="presentation"
        onClick={(event) => event.stopPropagation()}
      >
        <Div className="flex items-center gap-1">
          <CustomFilterInput
            column={column}
            value={draft}
            locale={locale}
            onChange={setDraft}
            emptyLabel={emptyLabel}
            disabled={busy}
            onSave={() => void commit()}
            onCancel={() => setDraft(undefined)}
          />
          <Button
            size="icon"
            variant="ghost"
            disabled={busy}
            aria-label={t("saveInline")}
            onClick={() => void commit()}
          >
            <Check className="size-4" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            disabled={busy}
            aria-label={t("cancelInline")}
            onClick={() => setDraft(undefined)}
          >
            <X className="size-4" />
          </Button>
        </Div>
        {error && (
          <P
            className="whitespace-normal text-xs text-destructive"
            role="alert"
          >
            {error}
          </P>
        )}
      </Div>
    );
  }
  return (
    <Div className="flex min-w-0 items-center gap-1">
      <Span
        className={text === undefined ? "text-muted-foreground/60" : "truncate"}
      >
        {text ?? emptyLabel}
      </Span>
      {save && (
        <Button
          size="icon"
          variant="ghost"
          aria-label={label}
          onClick={(event) => {
            event.stopPropagation();
            setError(undefined);
            setDraft(raw);
          }}
        >
          <Pencil className="size-3.5" />
        </Button>
      )}
    </Div>
  );
}
