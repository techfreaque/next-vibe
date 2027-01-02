"use client";

import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { useWidgetForm } from "next-vibe/unified-ui/_shared/use-widget-context";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TimeFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/time-field/widget";
import { type JSX, type ReactNode, useEffect } from "react";

import {
  clockTime,
  hoursFromMinutes,
  workedMinutes,
} from "@/hr/shared/working-time";

import type createDefinition from "../create/definition";

type TimeChildren = Pick<
  (typeof createDefinition.POST)["fields"]["children"],
  "startTime" | "endTime" | "breakMinutes"
>;

/**
 * Once begin and end are set the hours follow from them. Undefined until then,
 * so that somebody can enter the hours themselves.
 */
export function useWorkedHours(): number | undefined {
  const form = useWidgetForm<typeof createDefinition.POST>();
  const [startTime, endTime, breakMinutes] = form.watch([
    "startTime",
    "endTime",
    "breakMinutes",
  ]);
  const start = clockTime(startTime);
  const end = clockTime(endTime);
  const minutes =
    start && end
      ? workedMinutes({
          startTime: start,
          endTime: end,
          breakMinutes: Number(breakMinutes) || 0,
        })
      : 0;
  const hours = minutes > 0 ? hoursFromMinutes(minutes) : undefined;

  useEffect(() => {
    if (hours !== undefined) {
      form.setValue("hours", hours, { shouldDirty: true });
    }
  }, [form, hours]);
  return hours;
}

/** The hours that follow from begin and end, in place of their input. */
export function WorkedHours({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  return (
    <Span className="self-center text-sm font-medium tabular-nums">
      {children}
    </Span>
  );
}

/** Begin, end and break. Two to a row on a phone: a time needs its clock button. */
export function WorkTimeFields({
  fields,
}: {
  fields: TimeChildren;
}): JSX.Element {
  return (
    <Div className="grid min-w-0 grid-cols-2 gap-3 @lg:col-span-2 @lg:grid-cols-3">
      <TimeFieldWidget fieldName="startTime" field={fields.startTime} />
      <TimeFieldWidget fieldName="endTime" field={fields.endTime} />
      <Div className="col-span-2 @lg:col-span-1">
        <NumberFieldWidget
          fieldName="breakMinutes"
          field={fields.breakMinutes}
        />
      </Div>
    </Div>
  );
}

/** What the recorded day misses under the country's rules. */
export function WorkingTimeNotes({
  title,
  notes,
}: {
  title: string;
  notes: readonly string[] | undefined;
}): JSX.Element | null {
  // One line per note, in the browser as in the terminal.
  return notes && notes.length > 0 ? (
    <ResultBanner
      variant="warning"
      title={title}
      message={notes.join("\n")}
      className="whitespace-pre-line"
    />
  ) : null;
}
