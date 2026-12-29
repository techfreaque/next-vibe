"use client";

import { addDocumentListener, getElementById } from "next-vibe/ui/lib/dom";
import { getCurrentUrl } from "next-vibe/ui/lib/location";
import { useEffect } from "react";

/** Query of the Plans page: open the crypto step of the pack right away. */
export const PAY_WITH_CRYPTO = "pay=crypto";

/** Content above settles within this time (notices, the retry box). */
const SETTLE_MS = [0, 150, 400, 800, 1500, 2500];

/**
 * Links like `#change-plan` have to end with that part in view. The browser
 * jumps once, before the blocks above have their height; this repeats the
 * jump until they do, and stops at the first touch, wheel or key.
 */
export function useLandOnHash(active: boolean): void {
  useEffect(() => {
    const id = new URL(getCurrentUrl()).hash.slice(1);
    if (!active || !id) {
      return undefined;
    }
    const timers = SETTLE_MS.map((delay) =>
      setTimeout(() => getElementById(id)?.scrollIntoView(), delay),
    );
    const stop = (): void => timers.forEach(clearTimeout);
    const removers = (
      ["wheel", "touchstart", "keydown", "pointerdown"] as const
    ).map((event) => addDocumentListener(event, stop));
    return (): void => {
      stop();
      removers.forEach((remove) => remove());
    };
  }, [active]);
}
