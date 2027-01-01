"use client";

import type { ControllerProps, FieldPath, FieldValues } from "react-hook-form";
import { useFormContext, useWatch } from "react-hook-form";

/**
 * A `Controller` shows the value a field started with again once code empties
 * the field. The box then says something the form no longer holds.
 */
export function useEmptiedField<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  name,
  control,
  defaultValue,
  render,
}: ControllerProps<TFieldValues, TName>): ControllerProps<
  TFieldValues,
  TName
>["render"] {
  const { getValues } = useFormContext<TFieldValues>();
  // Renders the field again when it is emptied: the Controller sees no change.
  useWatch({ control, name, exact: true });
  return (props) => {
    const value = getValues(name);
    return render(
      value === undefined && defaultValue === undefined
        ? { ...props, field: { ...props.field, value } }
        : props,
    );
  };
}
