import { useTranslation } from "next-vibe/core/i18n/core/client";
import * as React from "react";
import { View } from "react-native";

import { cn } from "../../../unified-ui/_shared/cn";
import { scopedTranslation } from "../../../unified-ui/hooks/i18n";
import type { NumberInputProps } from "../../web/components/number-input";
import { applyStyleType } from "../../web/utils/style-type";
import { convertCSSToViewStyle, styledNative } from "../utils/style-converter";
import { Button } from "./button";
import { Minus, Plus } from "./icons";
import { Input } from "./input";

const StyledView = styledNative(View);

export type { NumberInputProps };

export function NumberInput({
  value = 0,
  onChange,
  onClear,
  onBlur,
  min = 0,
  max = 10,
  step = 1,
  disabled = false,
  className,
  style,
  locale,
  ...inputProps
}: NumberInputProps): React.JSX.Element {
  const { locale: currentLocale } = useTranslation();
  const { t } = scopedTranslation.scopedT(locale ?? currentLocale);
  const currentValue = value ?? min;
  const nativeStyle = style ? convertCSSToViewStyle(style) : undefined;

  const handleDecrement = (): void => {
    const newValue = Math.max(min, currentValue - step);
    onChange?.(newValue);
  };

  const handleIncrement = (): void => {
    const newValue = Math.min(max, currentValue + step);
    onChange?.(newValue);
  };

  const handleInputChange = (text: string): void => {
    if (text === "" || text === "-") {
      // An empty clearable input holds no value; otherwise fall back to min.
      if (onClear) {
        onClear();
        return;
      }
      onChange?.(min);
      return;
    }
    const numValue = Number(text);
    if (!Number.isNaN(numValue)) {
      const clampedValue = Math.max(min, Math.min(max, numValue));
      onChange?.(clampedValue);
    }
  };

  const isDecrementDisabled = disabled || currentValue <= min;
  const isIncrementDisabled = disabled || currentValue >= max;

  return (
    <StyledView
      {...applyStyleType({
        nativeStyle,
        className: cn("flex-row items-center gap-3", className),
      })}
    >
      <Button
        variant="outline"
        size="sm"
        aria-label={t("widgets.formFields.common.decreaseValue")}
        onClick={handleDecrement}
        disabled={isDecrementDisabled}
      >
        <Minus size={16} />
      </Button>
      <Input<"number">
        {...inputProps}
        keyboardType="numeric"
        value={currentValue}
        onChangeText={handleInputChange}
        onBlur={onBlur}
        editable={!disabled}
        className="text-center w-20"
      />
      <Button
        variant="outline"
        size="sm"
        aria-label={t("widgets.formFields.common.increaseValue")}
        onClick={handleIncrement}
        disabled={isIncrementDisabled}
      >
        <Plus size={16} />
      </Button>
    </StyledView>
  );
}
