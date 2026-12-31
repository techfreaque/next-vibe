import * as RadioGroupPrimitive from "@rn-primitives/radio-group";
import * as React from "react";
import { Text, View } from "react-native";

import { cn } from "../../../unified-ui/_shared/cn";
import type {
  ChoiceCardOption,
  ChoiceCardsProps,
  ChoiceRowProps,
} from "../../web/components/choice-cards";
import { styledNative } from "../utils/style-converter";

export type {
  ChoiceCardOption,
  ChoiceCardsProps,
  ChoiceRowProps,
} from "../../web/components/choice-cards";

const StyledView = styledNative(View);
const StyledText = styledNative(Text);
const StyledRoot = styledNative(RadioGroupPrimitive.Root);
const StyledItem = styledNative(RadioGroupPrimitive.Item);
const StyledIndicator = styledNative(RadioGroupPrimitive.Indicator);

/** A choice with content of its own, inside a `RadioGroup`. */
export function ChoiceRow<TValue extends string>({
  id,
  value,
  className,
  children,
}: ChoiceRowProps<TValue>): React.JSX.Element {
  return (
    <StyledItem
      nativeID={id}
      value={value}
      className={cn("flex-row items-center", className)}
    >
      <StyledIndicator className="absolute inset-0 border-2 border-primary bg-primary/5" />
      {children}
    </StyledItem>
  );
}

/** One choice of several, each a card. A single option is shown as text. */
export function ChoiceCards<TValue extends string>({
  id,
  label,
  "aria-labelledby": labelledBy,
  value,
  options,
  onChange,
  disabled,
}: ChoiceCardsProps<TValue>): React.JSX.Element {
  const labelId = `${id}-label`;
  const only = options.length === 1 ? options[0] : undefined;
  return (
    <StyledView className="flex-col gap-2">
      {label && (
        <StyledText
          nativeID={labelId}
          className="text-sm font-medium text-foreground"
        >
          {label}
        </StyledText>
      )}
      {only ? (
        <ChoiceText option={only} />
      ) : (
        <StyledRoot
          aria-labelledby={label ? labelId : labelledBy}
          value={value ?? ""}
          onValueChange={(next) => {
            const option = options.find((item) => item.value === next);
            if (option) {
              onChange(option.value);
            }
          }}
          disabled={disabled}
          className="flex-col gap-2"
        >
          {options.map((option) => {
            const selected = option.value === value;
            const off = disabled || option.disabled;
            return (
              <StyledItem
                key={option.value}
                value={option.value}
                disabled={off}
                aria-label={option.title}
                // Two pixels of border with one pixel less padding: the text
                // stays where it is.
                className={cn(
                  "min-h-11 rounded-md",
                  selected
                    ? "border-2 border-primary bg-primary/5 px-[11px] py-[9px]"
                    : "border border-input bg-background px-3 py-2.5",
                  selected && off && "border-primary/40",
                )}
              >
                <ChoiceText option={option} selected={selected} off={off} />
              </StyledItem>
            );
          })}
        </StyledRoot>
      )}
    </StyledView>
  );
}

function ChoiceText<TValue extends string>({
  option: { title, hint, aside, disabled, disabledReason },
  selected = false,
  off = false,
}: {
  option: ChoiceCardOption<TValue>;
  selected?: boolean;
  off?: boolean;
}): React.JSX.Element {
  const line = (disabled && disabledReason) || hint;
  return (
    <StyledView className="flex-row items-start gap-3">
      <StyledView className="min-w-0 flex-1 flex-col gap-0.5">
        <StyledText
          className={cn(
            "text-sm",
            off ? "text-muted-foreground" : "text-foreground",
            selected && "font-medium",
          )}
        >
          {title}
        </StyledText>
        {line && (
          <StyledText className="text-sm text-muted-foreground">
            {line}
          </StyledText>
        )}
      </StyledView>
      {aside}
    </StyledView>
  );
}
