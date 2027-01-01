"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { AllowanceRefusal } from "next-vibe/core/route/response.schema";
import {
  useRenderedAt,
  useViewerTimeZone,
} from "next-vibe/unified-ui/hooks/viewer-time-zone";
import { useSyncExternalStore } from "react";

import { describeFreeUse, formatWait, type FreeUseNotice } from "./notice";

const MINUTE_MS = 60_000;

const never = (): (() => void) => () => undefined;

function everySecond(onChange: () => void): () => void {
  const timer = setInterval(onChange, 1000);
  return (): void => clearInterval(timer);
}

/** Changes once a minute, so a waiting notice renders no more often than that. */
function minutesUntil(opensAt: number, now = Date.now()): number {
  const wait = opensAt - now;
  if (wait <= 0) {
    return 0;
  }
  return wait < MINUTE_MS ? 0.5 : Math.ceil(wait / MINUTE_MS);
}

interface NoticeOptions {
  inChat?: boolean;
  balance?: number;
}

export function useFreeUseNotice(
  allowance: AllowanceRefusal,
  locale: CountryLanguage,
  options?: NoticeOptions,
): { notice: FreeUseNotice; formatAt: (date: Date) => string };
export function useFreeUseNotice(
  allowance: AllowanceRefusal | undefined,
  locale: CountryLanguage,
  options?: NoticeOptions,
): { notice: FreeUseNotice | null; formatAt: (date: Date) => string };
/** The notice in the reader's zone. It counts down by the minute and flips when the wait ends. */
export function useFreeUseNotice(
  allowance: AllowanceRefusal | undefined,
  locale: CountryLanguage,
  options: NoticeOptions = {},
): {
  notice: FreeUseNotice | null;
  formatAt: (date: Date) => string;
} {
  const { timeZone } = useViewerTimeZone();
  const renderedAt = useRenderedAt();
  const opensAt = allowance ? new Date(allowance.resetsAt).getTime() : 0;
  const minutesLeft = useSyncExternalStore(
    opensAt > 0 ? everySecond : never,
    () => minutesUntil(opensAt),
    () => minutesUntil(opensAt, renderedAt ?? undefined),
  );
  const now = new Date(opensAt - minutesLeft * MINUTE_MS);
  return {
    notice: allowance
      ? describeFreeUse({ allowance, locale, timeZone, now, ...options })
      : null,
    formatAt: (date) => formatWait(date, now, locale, timeZone),
  };
}
