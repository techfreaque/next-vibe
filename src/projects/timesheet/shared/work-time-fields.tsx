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
 * Begin, end and break of an entry. Once begin and end are set the hours
 * follow from them, so the hours input gives way to the result.
 */
export function WorkTimeFields({
  fields,
  hoursInput,
  hoursLabel,
}: {
  fields: TimeChildren;
  hoursInput: ReactNode;
  hoursLabel: (hours: number) => string;
}): JSX.Element {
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
      : null;
  const hours =
    minutes !== null && minutes > 0 ? hoursFromMinutes(minutes) : null;

  useEffect(() => {
    if (hours !== null) {
      form.setValue("hours", hours, { shouldDirty: true });
    }
  }, [form, hours]);

  return (
    <>
      <Div className="grid min-w-0 grid-cols-3 gap-3 @lg:col-span-2">
        <TimeFieldWidget fieldName="startTime" field={fields.startTime} />
        <TimeFieldWidget fieldName="endTime" field={fields.endTime} />
        <NumberFieldWidget
          fieldName="breakMinutes"
          field={fields.breakMinutes}
        />
      </Div>
      {hours === null ? (
        hoursInput
      ) : (
        <Span className="self-center text-sm font-medium tabular-nums">
          {hoursLabel(hours)}
        </Span>
      )}
    </>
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
  return notes && notes.length > 0 ? (
    <ResultBanner variant="warning" title={title}>
      {notes.map((note) => (
        <Span key={note} className="block w-full text-xs">
          {note}
        </Span>
      ))}
    </ResultBanner>
  ) : null;
}
