"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Minus } from "next-vibe/ui/components/icons/Minus";
import { Plus } from "next-vibe/ui/components/icons/Plus";
import { Input, type InputRefObject } from "next-vibe/ui/components/input";
import { Span } from "next-vibe/ui/components/span";
import { type JSX, type Ref, useEffect, useId, useRef, useState } from "react";

import { cn } from "../../../_shared/cn";
import { scopedTranslation as unifiedTranslation } from "../../../hooks/i18n";
import { scopedTranslation } from "../i18n";
import {
  decimalInputText,
  type DecimalPresentation,
  isPercentPresentation,
  parseDecimalInput,
  percentInputChoices,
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
  stepper?: { min: number; max: number; step: number };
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
  stepper,
  className,
  ref,
  ...inputProps
}: DecimalInputProps): JSX.Element {
  const [draft, setDraft] = useState<string>();
  const [focused, setFocused] = useState(false);
  const invalid = Number.isNaN(value);
  const percent = isPercentPresentation(presentation);
  const unit = percent ? "%" : suffix;
  const choices =
    invalid && draft !== undefined
      ? percentInputChoices(draft, locale, presentation)
      : undefined;
  const choiceId = useId();
  const { t } = scopedTranslation.scopedT(locale);
  const { t: unifiedT } = unifiedTranslation.scopedT(locale);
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
  const choosePercent = (amount: number): void => {
    setDraft(undefined);
    onChange(amount);
  };
  const stepValue = typeof value === "number" ? value : Number.NaN;
  const moveValue = (direction: -1 | 1): void => {
    if (stepper) {
      choosePercent(
        Math.min(
          stepper.max,
          Math.max(stepper.min, stepValue + direction * stepper.step),
        ),
      );
    }
  };
  return (
    <Div className="min-w-0">
      <Div className="flex min-w-0 items-center">
        {stepper && (
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="h-8 w-7 shrink-0"
            aria-label={unifiedT("widgets.formFields.common.decreaseValue")}
            disabled={
              inputProps.disabled ||
              !Number.isFinite(stepValue) ||
              stepValue <= stepper.min
            }
            onClick={() => moveValue(-1)}
          >
            <Minus className="h-4 w-4" />
          </Button>
        )}
        <Div className="relative min-w-0 flex-1">
          <Input
            {...inputProps}
            aria-invalid={
              (invalid && Boolean(draft?.trim())) || inputProps["aria-invalid"]
            }
            aria-describedby={
              choices
                ? [inputProps["aria-describedby"], choiceId]
                    .filter(Boolean)
                    .join(" ")
                : inputProps["aria-describedby"]
            }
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
              percent ? "pr-7" : unit && "pr-12",
              className,
            )}
            value={
              (focused || invalid ? draft : undefined) ??
              decimalInputText(value, locale, presentation, focused, currency)
            }
            placeholder={inputProps.placeholder ?? (percent ? "19" : undefined)}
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
              onChange(
                percentInputChoices(text, locale, presentation)
                  ? Number.NaN
                  : parseDecimalInput(text, locale, presentation),
              );
            }}
          />
          {unit && (
            <Span
              className={cn(
                "pointer-events-none absolute inset-y-0 flex items-center text-xs text-muted-foreground",
                percent ? "right-2" : "right-3",
              )}
            >
              {unit}
            </Span>
          )}
        </Div>
        {stepper && (
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="h-8 w-7 shrink-0"
            aria-label={unifiedT("widgets.formFields.common.increaseValue")}
            disabled={
              inputProps.disabled ||
              !Number.isFinite(stepValue) ||
              stepValue >= stepper.max
            }
            onClick={() => moveValue(1)}
          >
            <Plus className="h-4 w-4" />
          </Button>
        )}
      </Div>
      {choices && (
        <Div className="mt-1 flex flex-col gap-1">
          <Span id={choiceId} className="text-sm">
            {t("choosePercent")}
          </Span>
          <Div className="flex flex-wrap gap-1">
            {[choices.points, choices.fraction].map((amount) => (
              <Button
                key={amount}
                type="button"
                size="sm"
                variant="outline"
                disabled={inputProps.disabled}
                onClick={() => choosePercent(amount)}
              >
                {decimalInputText(amount, locale, presentation, false)} %
              </Button>
            ))}
          </Div>
        </Div>
      )}
    </Div>
  );
}
