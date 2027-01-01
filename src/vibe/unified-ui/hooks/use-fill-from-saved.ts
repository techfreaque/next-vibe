"use client";

import { useEffect, useRef } from "react";
import type {
  FieldPath,
  FieldPathValue,
  FieldValues,
  UseFormReturn,
} from "react-hook-form";

/**
 * Starts a form from a saved record, once per record. The record can arrive
 * after the person has started to type, so a field they changed is left alone.
 */
export function useFillFromSaved<
  TValues extends FieldValues,
  TRecord extends { id: string },
>(
  form: Pick<UseFormReturn<TValues>, "setValue" | "getFieldState">,
  saved: TRecord | undefined,
  fillFields: (
    fill: <TName extends FieldPath<TValues>>(
      name: TName,
      value: FieldPathValue<TValues, TName>,
    ) => void,
    saved: TRecord,
  ) => void,
): void {
  const filledFor = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (!saved || filledFor.current === saved.id) {
      return;
    }
    filledFor.current = saved.id;
    fillFields((name, value) => {
      if (!form.getFieldState(name).isDirty) {
        form.setValue(name, value, { shouldDirty: false });
      }
    }, saved);
  }, [fillFields, form, saved]);
}
