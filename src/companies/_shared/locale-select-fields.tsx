"use client";

import { formatCountryDisplayName } from "next-vibe/core/i18n/core/display-names";
import { Div } from "next-vibe/ui/components/div";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "next-vibe/ui/components/form/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import {
  useWidgetDisabled,
  useWidgetForm,
  useWidgetLocale,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { scopedTranslation as unifiedInterfaceScopedTranslation } from "next-vibe/unified-ui/hooks/i18n";
import {
  buildIsoCountryOptions,
  CountryCombobox,
} from "next-vibe/unified-ui/widgets/form-fields/_shared/country-combobox";
import { type JSX, useMemo } from "react";

const MONTH_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;

const FALLBACK_CURRENCY_CODES = [
  "EUR",
  "USD",
  "GBP",
  "CHF",
  "PLN",
  "CZK",
  "HUF",
  "SEK",
  "NOK",
  "DKK",
  "RON",
  "BGN",
  "CAD",
  "AUD",
  "NZD",
  "MXN",
  "BRL",
  "ARS",
  "CLP",
  "COP",
  "PEN",
  "INR",
  "JPY",
  "CNY",
  "KRW",
  "HKD",
  "SGD",
  "TWD",
  "THB",
  "MYR",
  "IDR",
  "PHP",
  "VND",
  "ZAR",
  "TRY",
  "ILS",
  "AED",
  "SAR",
  "UAH",
  "ISK",
] as const;

/** As high as the label row of the other fields, so neighbours line up. */
function SelectLabel({ label }: { label: string }): JSX.Element {
  return (
    <Div className="flex min-h-6 items-center">
      <FormLabel className="leading-tight">{label}</FormLabel>
    </Div>
  );
}

function getSupportedCurrencyCodes(): readonly string[] {
  try {
    const supported = Intl.supportedValuesOf("currency");
    if (supported.length > 0) {
      return supported;
    }
  } catch {
    // Fallback if runtime lacks Intl.supportedValuesOf("currency").
  }
  return FALLBACK_CURRENCY_CODES;
}

function normalizeLocale(locale: string): string {
  return locale.replace(/-GLOBAL$/u, "");
}

function formatCurrencyLabel(code: string, locale: string): string {
  try {
    const names = new Intl.DisplayNames([normalizeLocale(locale)], {
      type: "currency",
    });
    const name = names.of(code);
    if (name && name !== code) {
      return `${code} · ${name}`;
    }
  } catch {
    // Fallback to ISO code if Intl.DisplayNames does not recognize code.
  }
  return code;
}

export function CompanyCountrySelect({
  fieldName,
  label,
  placeholder,
}: {
  fieldName: string;
  label: string;
  placeholder: string;
}): JSX.Element {
  const form = useWidgetForm();
  const locale = useWidgetLocale();
  const disabled = useWidgetDisabled();
  const { t: widgetT } = unifiedInterfaceScopedTranslation.scopedT(locale);

  const options = useMemo(() => buildIsoCountryOptions(locale), [locale]);

  return (
    <FormField
      control={form.control}
      name={fieldName}
      render={({ field }) => {
        const current =
          typeof field.value === "string" && field.value.trim()
            ? field.value.trim().toUpperCase()
            : "";
        const list =
          current && !options.some((opt) => opt.value === current)
            ? [
                {
                  value: current,
                  label: formatCountryDisplayName(current, locale),
                },
                ...options,
              ]
            : options;
        return (
          <FormItem className="flex min-w-0 flex-col gap-1.5 space-y-0">
            <SelectLabel label={label} />
            <CountryCombobox
              locale={locale}
              options={list}
              value={current}
              onChange={field.onChange}
              placeholder={placeholder}
              disabled={disabled}
              name={field.name}
              triggerRef={field.ref}
              useFormControl
            />
            <FormMessage t={widgetT} />
          </FormItem>
        );
      }}
    />
  );
}

export function CompanyCurrencySelect({
  fieldName,
  label,
  placeholder,
}: {
  fieldName: string;
  label: string;
  placeholder: string;
}): JSX.Element {
  const form = useWidgetForm();
  const locale = useWidgetLocale();
  const disabled = useWidgetDisabled();
  const { t: widgetT } = unifiedInterfaceScopedTranslation.scopedT(locale);

  const options = useMemo(
    () =>
      getSupportedCurrencyCodes()
        .map((code) => ({
          value: code,
          label: formatCurrencyLabel(code, locale),
        }))
        .toSorted((a, b) => a.value.localeCompare(b.value)),
    [locale],
  );

  return (
    <FormField
      control={form.control}
      name={fieldName}
      render={({ field }) => {
        const current =
          typeof field.value === "string" && field.value.trim()
            ? field.value.trim().toUpperCase()
            : "";
        const list =
          current && !options.some((opt) => opt.value === current)
            ? [
                { value: current, label: formatCurrencyLabel(current, locale) },
                ...options,
              ]
            : options;
        return (
          <FormItem className="flex min-w-0 flex-col gap-1.5 space-y-0">
            <SelectLabel label={label} />
            <FormControl>
              <Select
                value={current}
                disabled={disabled}
                onValueChange={(value) => field.onChange(value)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={placeholder} />
                </SelectTrigger>
                <SelectContent>
                  {list.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormControl>
            <FormMessage t={widgetT} />
          </FormItem>
        );
      }}
    />
  );
}

export function FiscalYearStartSelect({
  fieldName,
  label,
  placeholder,
}: {
  fieldName: string;
  label: string;
  placeholder: string;
}): JSX.Element {
  const form = useWidgetForm();
  const locale = useWidgetLocale();
  const disabled = useWidgetDisabled();
  const { t: widgetT } = unifiedInterfaceScopedTranslation.scopedT(locale);

  const months = useMemo(() => {
    const fmt = new Intl.DateTimeFormat(normalizeLocale(locale), {
      month: "long",
      timeZone: "UTC",
    });
    return MONTH_NUMBERS.map((month) => ({
      value: String(month),
      label: fmt.format(new Date(Date.UTC(2026, month - 1, 15))),
    }));
  }, [locale]);

  return (
    <FormField
      control={form.control}
      name={fieldName}
      render={({ field }) => {
        const current =
          typeof field.value === "number" && Number.isInteger(field.value)
            ? String(field.value)
            : typeof field.value === "string" && field.value.trim()
              ? field.value.trim()
              : "";
        return (
          <FormItem className="flex min-w-0 flex-col gap-1.5 space-y-0">
            <SelectLabel label={label} />
            <FormControl>
              <Div>
                <Select
                  value={current}
                  disabled={disabled}
                  onValueChange={(value) => field.onChange(Number(value))}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={placeholder} />
                  </SelectTrigger>
                  <SelectContent>
                    {months.map((m) => (
                      <SelectItem key={m.value} value={m.value}>
                        {m.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Div>
            </FormControl>
            <FormMessage t={widgetT} />
          </FormItem>
        );
      }}
    />
  );
}
