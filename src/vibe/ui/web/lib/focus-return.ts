"use client";

import { useRef } from "react";

interface FocusEvents {
  onOpenAutoFocus?: (event: Event) => void;
  onCloseAutoFocus?: (event: Event) => void;
}

/**
 * Radix gives the focus back to the trigger of a dialog. One that opens from a
 * store or a menu has none, and the keyboard would start at the top of the
 * page again.
 */
export function useFocusReturn(
  { onOpenAutoFocus, onCloseAutoFocus }: FocusEvents,
  /** Start on the dialog itself instead of its first control. */
  startOnDialog = false,
): Required<FocusEvents> {
  const opener = useRef<HTMLElement | null>(null);
  return {
    onOpenAutoFocus: (event): void => {
      const { activeElement, body } = document;
      // An item of a menu is gone by then: its trigger names the menu.
      const menu = activeElement?.closest("[role=menu]");
      const from = menu
        ? document.getElementById(menu.getAttribute("aria-labelledby") ?? "")
        : activeElement;
      opener.current =
        from instanceof HTMLElement && from !== body ? from : null;
      onOpenAutoFocus?.(event);
      if (startOnDialog && event.target instanceof HTMLElement) {
        event.preventDefault();
        event.target.focus({ preventScroll: true });
      }
    },
    onCloseAutoFocus: (event): void => {
      onCloseAutoFocus?.(event);
      if (!event.defaultPrevented && opener.current?.isConnected) {
        event.preventDefault();
        opener.current.focus();
      }
    },
  };
}
