"use client";

import { Div } from "next-vibe/ui/components/div";
import { Label } from "next-vibe/ui/components/label";
import { useWidgetLocale } from "next-vibe/unified-ui/_shared/use-widget-context";
import { DecimalInput } from "next-vibe/unified-ui/widgets/form-fields/number-field/decimal-input";
import { type JSX, useId, useState } from "react";

/** Types an amount the way people write it; the asset API stores exact text. */
export function AssetAmountField({
  label,
  value,
  currency,
  invalid,
  onChange,
}: {
  label: string;
  value: string | undefined;
  currency: string | undefined;
  invalid: boolean;
  onChange: (value: string) => void;
}): JSX.Element {
  const id = useId();
  const locale = useWidgetLocale();
  const [unreadable, setUnreadable] = useState(false);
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
        suffix={currency}
        aria-invalid={invalid || unreadable}
        className={invalid || unreadable ? "border-destructive" : undefined}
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
    </Div>
  );
}
