"use client";

import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import * as React from "react";

import { cn } from "../../../unified-ui/_shared/cn";

export interface ChoiceCardOption<TValue extends string> {
  value: TValue;
  title: string;
  hint?: string;
  /** Something short at the right edge, such as a badge or a price. */
  aside?: React.ReactNode;
  disabled?: boolean;
  /** Why it cannot be chosen. Takes the place of the hint while disabled. */
  disabledReason?: string;
}

export interface ChoiceCardsProps<TValue extends string> {
  /** Prefix of the element ids. */
  id: string;
  /** The question above the cards. Left out where `aria-labelledby` names it. */
  label?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  value: TValue | null | undefined;
  options: readonly ChoiceCardOption<TValue>[];
  onChange: (value: TValue) => void;
  disabled?: boolean;
  required?: boolean;
  /** Up to three cards side by side where the container has room. */
  columns?: boolean;
}

export interface ChoiceRowProps<TValue extends string> {
  id?: string;
  value: TValue;
  className?: string;
  children: React.ReactNode;
}

const FOCUS =
  "focus-visible:outline-2 focus-visible:-outline-offset-5 focus-visible:outline-ring";
// An inset ring, so that the text does not move.
const CHOSEN =
  "data-[state=checked]:bg-primary/5 data-[state=checked]:ring-inset data-[state=checked]:ring-primary";

/**
 * A choice with content of its own in a list whose rows touch. Goes into a
 * `RadioGroup` and is marked like a chosen card. Its corners are the parent's.
 */
export function ChoiceRow<TValue extends string>({
  id,
  value,
  className,
  children,
}: ChoiceRowProps<TValue>): React.JSX.Element {
  return (
    <RadioGroupPrimitive.Item
      id={id}
      value={value}
      className={cn(
        "flex w-full cursor-pointer items-center rounded-[inherit] text-start transition-colors hover:bg-accent/40 data-[state=checked]:ring-2",
        FOCUS,
        CHOSEN,
        className,
      )}
    >
      {children}
    </RadioGroupPrimitive.Item>
  );
}

/** One choice of several, each a card. A single option is shown as text. */
export function ChoiceCards<TValue extends string>({
  id,
  label,
  "aria-labelledby": labelledBy,
  "aria-describedby": describedBy,
  value,
  options,
  onChange,
  disabled,
  required,
  columns = false,
}: ChoiceCardsProps<TValue>): React.JSX.Element {
  const labelId = `${id}-label`;
  const only = options.length === 1 ? options[0] : undefined;
  return (
    <div className="flex min-w-0 flex-col gap-2">
      {label && (
        <span id={labelId} className="text-sm font-medium">
          {label}
        </span>
      )}
      {only ? (
        <div className="flex items-start gap-3 text-sm leading-5">
          <ChoiceText option={only} />
        </div>
      ) : (
        <RadioGroupPrimitive.Root
          aria-labelledby={label ? labelId : labelledBy}
          aria-describedby={describedBy}
          value={value ?? ""}
          onValueChange={(next) => {
            const option = options.find((item) => item.value === next);
            if (option) {
              onChange(option.value);
            }
          }}
          disabled={disabled}
          required={required}
          className={cn(
            "grid gap-2",
            columns &&
              (options.length === 2 ? "@sm:grid-cols-2" : "@sm:grid-cols-3"),
          )}
        >
          {options.map((option) => {
            const optionId = `${id}-${option.value}`;
            const line = lineOf(option);
            return (
              <RadioGroupPrimitive.Item
                key={option.value}
                id={optionId}
                value={option.value}
                disabled={option.disabled}
                aria-labelledby={`${optionId}-title`}
                aria-describedby={line ? `${optionId}-hint` : undefined}
                className={cn(
                  "flex min-h-11 w-full cursor-pointer items-start gap-3 rounded-md border border-input bg-background px-3 py-3 text-start text-sm leading-5 text-foreground shadow-sm transition-colors hover:bg-accent/50 disabled:cursor-not-allowed disabled:text-muted-foreground disabled:shadow-none disabled:hover:bg-background data-[state=checked]:border-primary data-[state=checked]:font-medium data-[state=checked]:ring-1 disabled:data-[state=checked]:border-primary/40 disabled:data-[state=checked]:ring-primary/40 sm:min-h-9",
                  FOCUS,
                  CHOSEN,
                  line ? "sm:py-2.5" : "sm:py-1.5",
                )}
              >
                <ChoiceText option={option} id={optionId} />
              </RadioGroupPrimitive.Item>
            );
          })}
        </RadioGroupPrimitive.Root>
      )}
    </div>
  );
}

function lineOf<TValue extends string>({
  hint,
  disabled,
  disabledReason,
}: ChoiceCardOption<TValue>): string | undefined {
  return (disabled && disabledReason) || hint;
}

function ChoiceText<TValue extends string>({
  option,
  id,
}: {
  option: ChoiceCardOption<TValue>;
  id?: string;
}): React.JSX.Element {
  const { title, aside } = option;
  const line = lineOf(option);
  return (
    <>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span id={id && `${id}-title`} className="wrap-anywhere">
          {title}
        </span>
        {line && (
          <span
            id={id && `${id}-hint`}
            className="font-normal text-muted-foreground"
          >
            {line}
          </span>
        )}
      </span>
      {aside && <span className="shrink-0 font-normal">{aside}</span>}
    </>
  );
}
