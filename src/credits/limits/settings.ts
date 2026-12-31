import "server-only";

import { isNull } from "drizzle-orm";
import { usesHostedModulePolicy } from "next-vibe/core/installation-modules/hosted";
import { isCreditSalesOn } from "next-vibe/core/installation-modules/store.server";
import {
  FALLBACK_TIME_ZONE,
  normalizeTimeZone,
} from "next-vibe/core/utils/time-zone";
import { db } from "next-vibe/database";

import { creditLimits, creditLimitSettings } from "./db";
import { LimitMode, type LimitModeValue, LimitWindow } from "./enum";

type Reader = Pick<typeof db, "select">;

/** What holds for the whole installation. Everything else belongs to a person. */
export interface LimitSettings {
  mode: typeof LimitModeValue;
  /** Null until an administrator saves one. */
  savedTimeZone: string | null;
  timeZone: string;
  /** What applies to people without a value of their own. Null = no limit. */
  defaults: { day: number | null; week: number | null; month: number | null };
  /** unbottled.ai sells credits: no limits, and nothing to set. */
  locked: boolean;
}

/** Buying or asking, for callers that need no more: one read instead of three. */
export async function readLimitMode(
  reader: Reader = db,
): Promise<LimitSettings["mode"]> {
  return usesHostedModulePolicy() || (await isCreditSalesOn(reader))
    ? LimitMode.BUY
    : LimitMode.ASK;
}

export async function readLimitSettings(
  reader: Reader = db,
): Promise<LimitSettings> {
  if (usesHostedModulePolicy()) {
    return {
      mode: LimitMode.BUY,
      savedTimeZone: null,
      timeZone: FALLBACK_TIME_ZONE,
      defaults: { day: null, week: null, month: null },
      locked: true,
    };
  }
  const [saved] = await reader.select().from(creditLimitSettings);
  const rows = await reader
    .select()
    .from(creditLimits)
    .where(isNull(creditLimits.userId));
  const amountOf = (window: (typeof rows)[number]["window"]): number | null =>
    rows.find((row) => row.window === window)?.amount ?? null;
  return {
    mode: await readLimitMode(reader),
    savedTimeZone: saved?.timeZone ?? null,
    timeZone: normalizeTimeZone(saved?.timeZone),
    defaults: {
      day: amountOf(LimitWindow.DAY),
      week: amountOf(LimitWindow.WEEK),
      month: amountOf(LimitWindow.MONTH),
    },
    locked: false,
  };
}
