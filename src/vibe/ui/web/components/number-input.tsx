/**
 * Number Input Component
 * A number input with increment/decrement buttons
 */

"use client";

import { useTranslation } from "next-vibe/core/i18n/core/client";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Minus } from "next-vibe/ui/components/icons/Minus";
import { Plus } from "next-vibe/ui/components/icons/Plus";
import type { JSX, Ref } from "react";
import { useEffect, useRef } from "react";

import { cn } from "../../../unified-ui/_shared/cn";
import { scopedTranslation } from "../../../unified-ui/hooks/i18n";
import type { StyleType } from "../utils/style-type";
import { Button } from "./button";
import {
  Input,
  type InputChangeEvent,
  type InputProps,
  type InputRefObject,
} from "./input";

export type NumberInputProps = {
  /** Undefined shows an empty input when `onClear` is given. */
  value?: number;
  onChange?: (value: number) => void;
  /**
   * Called when the user empties the input. Without it an empty input falls
   * back to `min` (or 0); with it the field stays empty and holds no value.
   */
  onClear?: () => void;
  onBlur?: () => void;
  min?: number;
  max?: number;
  step?: number;
  allowDecimals?: boolean;
  disabled?: boolean;
  name?: string;
  locale?: CountryLanguage;
  ref?: Ref<InputRefObject>;
} & Pick<
  InputProps<"number">,
  "id" | "aria-label" | "aria-describedby" | "aria-invalid"
> &
  StyleType;

export function NumberInput(props: NumberInputProps): JSX.Element {
  const {
    value: rawValue,
    onChange,
    onClear,
    onBlur,
    min,
    max,
    step = 1,
    allowDecimals = false,
    disabled = false,
    className,
    style,
    locale,
    ...inputProps
  } = props;
  const { locale: currentLocale } = useTranslation();
  const { t } = scopedTranslation.scopedT(locale ?? currentLocale);
  // A clearable input may start and stay empty; the steppers then start
  // from `min` (or 0) instead of inventing a value up front.
  const empty =
    onClear !== undefined && (rawValue === undefined || Number.isNaN(rawValue));
  const value = empty ? (min ?? 0) : (rawValue ?? 0);

  // Call onChange with initial value on mount to register the field
  const hasRegistered = useRef(false);
  useEffect(() => {
    if (!hasRegistered.current) {
      hasRegistered.current = true;
      if (!empty) {
        onChange?.(value);
      }
    }
  }, [onChange, value, empty]);

  const handleDecrement = (): void => {
    if (empty) {
      onChange?.(value);
      return;
    }
    const newValue =
      min === undefined ? value - step : Math.max(min, value - step);
    onChange?.(newValue);
  };

  const handleIncrement = (): void => {
    if (empty) {
      onChange?.(value);
      return;
    }
    const newValue =
      max === undefined ? value + step : Math.min(max, value + step);
    onChange?.(newValue);
  };

  const handleInputChange = (e: InputChangeEvent<"number">): void => {
    const inputValue = e.target.value;
    if (onClear && inputValue !== 0 && !inputValue) {
      onClear();
      return;
    }
    // Form fields validate bounds on submit. Clamping each keystroke makes
    // values like years impossible to type one digit at a time.
    if (onClear) {
      onChange?.(inputValue);
      return;
    }
    if (inputValue === 0 || !inputValue) {
      onChange?.(min ?? 0);
      return;
    }
    if (min === undefined && max === undefined) {
      onChange?.(inputValue);
      return;
    }
    if (min !== undefined && inputValue < min) {
      onChange?.(min);
      return;
    }
    if (max !== undefined && inputValue > max) {
      onChange?.(max);
      return;
    }
    onChange?.(inputValue);
  };

  return (
    <div
      className={cn(
        "flex min-w-0 items-center justify-between border-input rounded",
        className,
      )}
      style={style}
    >
      <Button
        type="button"
        variant="ghost"
        size="sm"
        aria-label={t("widgets.formFields.common.decreaseValue")}
        onClick={handleDecrement}
        disabled={disabled || (min !== undefined ? value <= min : false)}
        tabIndex={-1}
        className="shrink-0 border-r rounded-r-none"
      >
        <Minus className="h-4 w-4" />
      </Button>
      <Input
        type="number"
        {...inputProps}
        value={empty ? Number.NaN : value}
        onChange={handleInputChange}
        onBlur={onBlur}
        min={min}
        max={max}
        step={allowDecimals && props.step === undefined ? "any" : step}
        disabled={disabled}
        className="min-w-0 flex-1 text-center border-none"
      />
      <Button
        type="button"
        variant="ghost"
        size="sm"
        aria-label={t("widgets.formFields.common.increaseValue")}
        onClick={handleIncrement}
        disabled={disabled || (max !== undefined ? value >= max : false)}
        tabIndex={-1}
        className="shrink-0 border-l rounded-l-none"
      >
        <Plus className="h-4 w-4" />
      </Button>
    </div>
  );
}
