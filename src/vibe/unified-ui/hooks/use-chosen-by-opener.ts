"use client";

import {
  useWidgetIsInteractive,
  useWidgetNavigation,
} from "../_shared/use-widget-context";

/**
 * True when the button that opened this form already chose `field`. The form
 * then does exactly that one thing and does not ask for the choice again, so
 * "Cancel" never opens a list in which "Approve" stands too.
 */
export function useChosenByOpener(field: string): boolean {
  const interactive = useWidgetIsInteractive();
  const data = useWidgetNavigation().current?.params.data;
  return (
    interactive &&
    data !== undefined &&
    field in data &&
    data[field] !== undefined
  );
}
