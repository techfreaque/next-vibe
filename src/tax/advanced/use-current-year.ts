"use client";

import { useWidgetForm } from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEffect } from "react";

/** Starts an empty year field with this year. */
export function useCurrentYear(name: string): void {
  const form = useWidgetForm();
  useEffect(() => {
    if (form && form.getValues(name) === undefined) {
      form.setValue(name, new Date().getFullYear());
    }
  }, [form, name]);
}
