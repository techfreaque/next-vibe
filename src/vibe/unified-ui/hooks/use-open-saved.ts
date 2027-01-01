"use client";

import { toast } from "next-vibe/ui/hooks/use-toast";
import { useEffect, useEffectEvent, useRef, useState } from "react";

import { usePickerCallback } from "../_shared/picker-context";
import {
  useWidgetContext,
  useWidgetIsInteractive,
  useWidgetNavigation,
  useWidgetResponseOnly,
} from "../_shared/use-widget-context";

/**
 * Opens a record as soon as its "New" form has saved it. `open` should replace
 * the form, so that Back leads to the list and not to an empty form. A short
 * notice says that it was saved, in the words of the endpoint.
 *
 * Nothing happens where the result belongs to somebody else: in a chat, in a
 * picker, or in a view whose opener said what comes after saving.
 */
export function useOpenSaved(
  savedId: string | null | undefined,
  open: (id: string) => void,
): void {
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const picking = usePickerCallback() !== undefined;
  const { current } = useWidgetNavigation();
  const claimed =
    picking ||
    Boolean(
      current?.replaceOnSuccess ??
      current?.popNavigationOnSuccess ??
      current?.onSuccessCallback,
    );
  // A result that was there from the start is being shown, not saved.
  const [startedEmpty] = useState(!savedId);
  const opened = useRef(false);
  const { endpoint, t } = useWidgetContext();
  const confirmSaved = useEffectEvent((): void => {
    toast({ title: t(endpoint.successTypes.title) });
  });
  useEffect(() => {
    if (
      savedId &&
      startedEmpty &&
      interactive &&
      !responseOnly &&
      !claimed &&
      !opened.current
    ) {
      opened.current = true;
      confirmSaved();
      open(savedId);
    }
  }, [claimed, interactive, open, responseOnly, savedId, startedEmpty]);
}
