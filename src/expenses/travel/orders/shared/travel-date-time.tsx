"use client";

import { FieldDataType } from "next-vibe/core/definition/enums";
import { DatePicker } from "next-vibe/ui/components/date-picker";
import { Div } from "next-vibe/ui/components/div";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "next-vibe/ui/components/form/form";
import { Input } from "next-vibe/ui/components/input";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetDisabled,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { FieldValue } from "next-vibe/unified-ui/widgets/form-fields/_shared/field-value";
import { pickerDateFromUtcDay } from "next-vibe/unified-ui/widgets/form-fields/date-field/calendar-date";
import { type JSX, useState } from "react";

import { scopedTranslation, type TravelTranslationKey } from "../../i18n";
import type settle from "../[orderId]/settle/definition";
import type create from "../create/definition";
import { CLOCK, clockFromTyped } from "./clock";

type TravelDateField =
  | (typeof create.POST)["fields"]["children"]["departAt" | "returnAt"]
  | (typeof settle.POST)["fields"]["children"]["returnAt"];

/**
 * Half a date cannot stand in the form, so the boxes keep what was typed. It
 * counts only while the form still holds what the boxes wrote: once something
 * else sets the field, the boxes show that, never a time that is not saved.
 */
interface TypedMoment {
  day: Date | undefined;
  time: string;
  written: Date | undefined;
}

/** What is still missing, or undefined when day and time are complete. */
function missingPart(
  hasDay: boolean,
  clock: string,
): TravelTranslationKey | undefined {
  if (clock && !CLOCK.test(clock)) {
    return "create.badTime";
  }
  if (!hasDay) {
    return clock ? "create.needDate" : "create.needDateAndTime";
  }
  return clock ? undefined : "create.needTime";
}

export function TravelDateTime({
  fieldName,
  field,
}: {
  fieldName: "departAt" | "returnAt";
  field: TravelDateField;
}): JSX.Element {
  const form = useWidgetForm();
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const interactive = useWidgetIsInteractive();
  const disabled = useWidgetDisabled();
  const [typed, setTyped] = useState<TypedMoment>();
  const [typing, setTyping] = useState(false);
  if (!interactive) {
    return (
      <FieldValue
        label={t(field.label)}
        fieldType={FieldDataType.DATETIME}
        field={field}
      />
    );
  }

  return (
    <FormField
      control={form.control}
      name={fieldName}
      render={({ field: input, fieldState }) => {
        const value =
          input.value instanceof Date || typeof input.value === "string"
            ? new Date(input.value)
            : undefined;
        const saved =
          value && Number.isFinite(value.getTime()) ? value : undefined;
        const { day, time } =
          typed && typed.written?.getTime() === saved?.getTime()
            ? typed
            : {
                day: pickerDateFromUtcDay(saved),
                time: saved ? saved.toISOString().slice(11, 16) : "",
              };
        const update = (date: Date | undefined, clock: string): void => {
          const written =
            date && CLOCK.test(clock)
              ? new Date(
                  Date.UTC(
                    date.getFullYear(),
                    date.getMonth(),
                    date.getDate(),
                    Number(clock.slice(0, 2)),
                    Number(clock.slice(3)),
                  ),
                )
              : undefined;
          setTyped({ day: date, time: clock, written });
          input.onChange(written);
        };
        const label = t(field.label);
        const missing = missingPart(day !== undefined, time);
        const showMissing =
          missing === "create.badTime" ? !typing : Boolean(fieldState.error);

        return (
          <FormItem className="min-w-0 space-y-1.5">
            <FormLabel className="flex min-h-6 items-center gap-1.5">
              {label}
              {"theme" in field && field.theme?.style === "asterisk" && (
                <Span className="font-bold text-info">*</Span>
              )}
            </FormLabel>
            <Div className="flex min-w-0 gap-2">
              <FormControl>
                <DatePicker
                  className="min-w-0 flex-1"
                  ref={input.ref}
                  name={input.name}
                  locale={locale}
                  aria-label={label}
                  placeholder={t("trip.chooseDate")}
                  disabled={disabled}
                  value={day}
                  onBlur={input.onBlur}
                  onChange={(date) => update(date, time)}
                />
              </FormControl>
              <Input
                className="h-10 w-24 shrink-0"
                aria-label={t("create.clock", { label })}
                placeholder={t("create.time")}
                disabled={disabled}
                maxLength={5}
                value={time}
                onBlur={() => {
                  setTyping(false);
                  const clock = clockFromTyped(time);
                  if (clock !== time) {
                    update(day, clock);
                  }
                  input.onBlur();
                }}
                onChange={(event) => {
                  setTyping(true);
                  update(day, event.target.value);
                }}
              />
            </Div>
            {missing && showMissing ? (
              <Div
                data-field-error=""
                className="text-xs font-medium text-destructive"
              >
                {t(missing)}
              </Div>
            ) : missing ? null : (
              <FormMessage t={t} />
            )}
          </FormItem>
        );
      }}
    />
  );
}
