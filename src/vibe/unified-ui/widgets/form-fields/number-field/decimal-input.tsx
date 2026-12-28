"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Div } from "next-vibe/ui/components/div";
import { Input, type InputRefObject } from "next-vibe/ui/components/input";
import { Span } from "next-vibe/ui/components/span";
import { type JSX, type Ref, useEffect, useRef, useState } from "react";

import { cn } from "../../../_shared/cn";
import {
  decimalInputText,
  type DecimalPresentation,
  parseDecimalInput,
} from "./decimal-value";

interface DecimalInputProps {
  value: number | string | null | undefined;
  locale: CountryLanguage;
  presentation: DecimalPresentation;
  onChange: (value: number) => void;
  onClear?: () => void;
  onBlur?: () => void;
  suffix?: string;
  currency?: string | null;
  disabled?: boolean;
  name?: string;
  id?: string;
  ref?: Ref<InputRefObject>;
  className?: string;
  placeholder?: string;
  "aria-label"?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}

export function DecimalInput({
  value,
  locale,
  presentation,
  onChange,
  onClear,
  onBlur,
  suffix,
  currency,
  className,
  ref,
  ...inputProps
}: DecimalInputProps): JSX.Element {
  const [draft, setDraft] = useState<string>();
  const [focused, setFocused] = useState(false);
  const invalid = Number.isNaN(value);
  const input = useRef<InputRefObject | null>(null);
  // Focus swaps the display text ("22.50" -> "22.5"), which drops the
  // selection a Tab or a select-all made: select the edit text again so
  // typing replaces the number instead of appending to it.
  const reformatsOnFocus =
    decimalInputText(value, locale, presentation, true, currency) !==
    decimalInputText(value, locale, presentation, false, currency);
  const selectOnFocus = focused && reformatsOnFocus && draft === undefined;
  useEffect(() => {
    // Only while nothing was typed yet; later keystrokes keep the caret.
    if (selectOnFocus) {
      input.current?.select?.();
    }
  }, [selectOnFocus]);
  return (
    <Div className="relative min-w-0">
      <Input
        {...inputProps}
        ref={(node: InputRefObject | null) => {
          input.current = node;
          if (typeof ref === "function") {
            ref(node);
          } else if (ref) {
            ref.current = node;
          }
        }}
        type="text"
        keyboardType="decimal-pad"
        className={cn(
          "h-10 w-full text-right tabular-nums",
          suffix && "pr-12",
          className,
        )}
        value={
          (focused || invalid ? draft : undefined) ??
          decimalInputText(value, locale, presentation, focused, currency)
        }
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false);
          if (!invalid) {
            setDraft(undefined);
          }
          onBlur?.();
        }}
        onChangeText={(text) => {
          setDraft(text);
          if (onClear && text.trim() === "") {
            onClear();
            return;
          }
          onChange(parseDecimalInput(text, locale, presentation));
        }}
      />
      {suffix && (
        <Span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs text-muted-foreground">
          {suffix}
        </Span>
      )}
    </Div>
  );
}
