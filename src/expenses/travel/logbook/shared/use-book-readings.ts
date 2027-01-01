"use client";

import { useEffect, useRef } from "react";
import type { UseFormReturn } from "react-hook-form";
import { z } from "zod";

const READINGS = ["odometerStart", "odometerEnd"] as const;

export interface DriveReadings {
  odometerStart?: number;
  odometerEnd?: number;
}

type ReadingsForm = Pick<
  UseFormReturn,
  "setValue" | "getValues" | "getFieldState" | "resetField"
>;

/** Empties both readings, also prefilled ones: they belong to another car. */
export function clearReadings(form: ReadingsForm): void {
  for (const name of READINGS) {
    // `resetField` alone would bring a prefilled reading back.
    form.resetField(name);
    form.setValue(name, undefined);
  }
}

/**
 * Keeps both readings at what the book says for the chosen day, until the
 * person types one. Where the book knows nothing, an earlier suggestion goes:
 * it belonged to another day.
 */
export function useBookReadings(
  form: ReadingsForm,
  suggested: DriveReadings | undefined,
): void {
  const filled = useRef<DriveReadings>({});
  const known = suggested !== undefined;
  const { odometerStart, odometerEnd } = suggested ?? {};
  useEffect(() => {
    if (!known) {
      return;
    }
    const next = { odometerStart, odometerEnd };
    for (const name of READINGS) {
      const current = z
        .number()
        .optional()
        .catch(undefined)
        .parse(form.getValues(name));
      if (
        form.getFieldState(name).isDirty ||
        (current !== undefined && current !== filled.current[name])
      ) {
        continue;
      }
      filled.current[name] = next[name];
      // `resetField` would bring the first suggestion back for `undefined`.
      form.setValue(name, next[name]);
    }
  }, [form, known, odometerEnd, odometerStart]);
}
