"use client";

import { useEffect, useRef } from "react";

import { usePickerCallback } from "../_shared/picker-context";
import { useWidgetNavigation } from "../_shared/use-widget-context";
import { markJustSaved, useJustSaved } from "./use-just-saved";

/**
 * A list opened to choose from also creates: the record saved from it is the
 * one meant, so it is picked and the person is back in their form.
 */
export function useCreateInPicker(
  rows: readonly { id: string; name: string }[],
): () => void {
  const onPick = usePickerCallback<{ id: string; name: string }>();
  const { pop } = useWidgetNavigation();
  const savedId = useJustSaved();
  const creating = useRef(false);
  const saved = onPick ? rows.find(({ id }) => id === savedId) : undefined;
  useEffect(() => {
    if (creating.current && onPick && saved) {
      creating.current = false;
      onPick({ id: saved.id, name: saved.name });
      pop();
    }
  }, [onPick, pop, saved]);
  return () => {
    creating.current = true;
    markJustSaved(undefined);
  };
}
