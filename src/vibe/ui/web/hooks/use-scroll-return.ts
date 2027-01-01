"use client";

import { useEffect } from "react";

import type { DivRefObject } from "../components/div";
import { getElementById } from "../lib/dom";
import {
  getCurrentPathname,
  getCurrentSearch,
  subscribeToBrowserHistory,
} from "../lib/location";

/** Position of each address this tab showed. */
const positions = new Map<string, number>();

const address = (): string => `${getCurrentPathname()}${getCurrentSearch()}`;

const INTENT_EVENTS = [
  "wheel",
  "touchstart",
  "pointerdown",
  "keydown",
] as const;

/** The rows that ask to be seen, until the person acts. */
const wanted = new Set<HTMLElement>();
let expectsRow = false;

/** A table and its phone layout both hold the row; only one of them is laid out. */
function showWantedRow(): boolean {
  for (const row of wanted) {
    if (!row.isConnected) {
      wanted.delete(row);
    } else if (row.getClientRects().length > 0) {
      row.scrollIntoView({ block: "center", behavior: "instant" });
      return true;
    }
  }
  return false;
}

/** The next row given to `keepInView` is shown, wherever the page stood before. */
export function expectRowInView(expected: boolean): void {
  expectsRow = expected;
  wanted.clear();
}

/** Ref of a row a form has just saved: it stays in view until the person acts. */
export function keepInView(row: HTMLElement | DivRefObject | null): void {
  if (expectsRow && row instanceof HTMLElement) {
    wanted.add(row);
    showWantedRow();
  }
}

/**
 * Back and Forward show a page where the person left it. Browsers do that for
 * the window only, not for a pane that scrolls inside it. `contentId` is the
 * element inside the pane.
 */
export function useScrollReturn(contentId: string): void {
  useEffect(() => {
    const content = getElementById(contentId);
    const pane = content?.parentElement;
    if (!content || !pane) {
      return undefined;
    }
    // Held until the person acts: the page grows while its data arrives.
    let held: number | undefined;
    const hold = (): void => {
      // A row just saved wins over the place the page was left at.
      if (showWantedRow()) {
        return;
      }
      if (held !== undefined && Math.abs(pane.scrollTop - held) > 1) {
        pane.scrollTop = held;
      }
    };
    const onScroll = (): void => {
      if (held === undefined && wanted.size === 0) {
        positions.set(address(), pane.scrollTop);
      } else {
        hold();
      }
    };
    const release = (): void => {
      held = undefined;
      expectRowInView(false);
    };
    const unsubscribe = subscribeToBrowserHistory((change) => {
      if (change === "traverse") {
        held = positions.get(address()) ?? 0;
        hold();
      } else {
        held = undefined;
        positions.set(address(), pane.scrollTop);
      }
    });
    // The box of `content` keeps the height of the pane, so its size says nothing.
    const observer = new MutationObserver(hold);
    observer.observe(content, { childList: true, subtree: true });
    pane.addEventListener("scroll", onScroll, { passive: true });
    for (const event of INTENT_EVENTS) {
      window.addEventListener(event, release, { passive: true });
    }
    return (): void => {
      unsubscribe();
      observer.disconnect();
      pane.removeEventListener("scroll", onScroll);
      for (const event of INTENT_EVENTS) {
        window.removeEventListener(event, release);
      }
    };
  }, [contentId]);
}
