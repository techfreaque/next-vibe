"use client";

import { Div } from "next-vibe/ui/components/div";
import { Label } from "next-vibe/ui/components/label";
import { Span } from "next-vibe/ui/components/span";
import { moneyCurrencyUnit } from "next-vibe/unified-ui/_shared/format-money";
import { useWidgetLocale } from "next-vibe/unified-ui/_shared/use-widget-context";
import { DecimalInput } from "next-vibe/unified-ui/widgets/form-fields/number-field/decimal-input";
import { type JSX, useId, useState } from "react";

/** Types an amount the way people write it; the asset API stores exact text. */
export function AssetAmountField({
  label,
  value,
  currency,
  invalid,
  errorMessage,
  onChange,
}: {
  label: string;
  value: string | undefined;
  currency: string | undefined;
  invalid: boolean;
  errorMessage: string;
  onChange: (value: string) => void;
}): JSX.Element {
  const id = useId();
  const locale = useWidgetLocale();
  const [unreadable, setUnreadable] = useState(false);
  const error = invalid || unreadable;
  return (
    <Div className="flex min-w-0 flex-col gap-2">
      <Label htmlFor={id} className="flex min-h-5 items-center">
        {label}
      </Label>
      <DecimalInput
        id={id}
        locale={locale}
        presentation="money"
        currency={currency}
        suffix={moneyCurrencyUnit(currency, locale)}
        aria-invalid={error}
        aria-describedby={error ? `${id}-error` : undefined}
        className={error ? "border-destructive" : undefined}
        value={unreadable ? Number.NaN : value ? Number(value) : undefined}
        onClear={() => {
          setUnreadable(false);
          onChange("");
        }}
        onChange={(amount) => {
          setUnreadable(Number.isNaN(amount));
          onChange(Number.isNaN(amount) ? "" : String(amount));
        }}
      />
      {error && (
        <Span id={`${id}-error`} className="text-sm text-destructive">
          {errorMessage}
        </Span>
      )}
    </Div>
  );
}
