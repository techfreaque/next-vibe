import "server-only";

import { existsSync } from "node:fs";
import { join } from "node:path";

import { sql } from "drizzle-orm";

import { defaultLocale } from "../../core/i18n/core/config";
import { parseError } from "../../core/utils/parse-error";
import {
  claimSpoolEntry,
  LOG_REPLAY_INTERVAL_MS,
  persistErrorLog,
  spoolDirectory,
} from "../db-persist";
import { openOutcomeSpool, OUTCOME_SPOOL_FILE } from "../error-spool";
import type { OperationalOutcomeName } from "../operational-outcomes";
import type { DimensionedOutcomeKey } from "../outcome-dimension";
import { operationalOutcomeHourly } from "./db";

export const OUTCOME_HOUR_MS = 60 * 60 * 1_000;

let spool: ReturnType<typeof openOutcomeSpool> | undefined;
let replaying: Promise<void> | undefined;
let nextAttempt = 0;

export async function recordOperationalOutcome(
  outcome: OperationalOutcomeName | DimensionedOutcomeKey,
  occurrences: number,
  at = Date.now(),
): Promise<void> {
  const hour = Math.floor(at / OUTCOME_HOUR_MS) * OUTCOME_HOUR_MS;
  try {
    spool ??= openOutcomeSpool(spoolDirectory());
    spool.append({ outcome, occurrences }, hour);
  } catch (error) {
    persistErrorLog(
      "error",
      "Operational outcome increment could not be stored locally",
      parseError(error),
      [{ outcome, occurrences, hour }],
      defaultLocale,
    );
    return;
  }
  await replayOperationalOutcomes();
}

export async function replayOperationalOutcomes(): Promise<void> {
  if (Date.now() >= nextAttempt) {
    replaying ??= Promise.resolve().then(drainOperationalOutcomes);
  }
  await replaying;
}

async function drainOperationalOutcomes(): Promise<void> {
  let pending: ReturnType<NonNullable<typeof spool>["oldest"]> = null;
  try {
    if (!spool) {
      const directory = spoolDirectory();
      if (!existsSync(join(directory, OUTCOME_SPOOL_FILE))) {
        return;
      }
      spool = openOutcomeSpool(directory);
    }
    const activeSpool = spool;
    const { db } = await import("../../database");
    for (;;) {
      pending = activeSpool.oldest();
      if (!pending) {
        return;
      }
      const { at: hour, row, seq } = pending;
      await db.transaction(async (tx) => {
        if (!(await claimSpoolEntry(tx, activeSpool.source, seq))) {
          return;
        }
        await tx
          .insert(operationalOutcomeHourly)
          .values({ hour, ...row })
          .onConflictDoUpdate({
            target: [
              operationalOutcomeHourly.hour,
              operationalOutcomeHourly.outcome,
            ],
            set: {
              occurrences: sql`${operationalOutcomeHourly.occurrences} + excluded.occurrences`,
            },
          });
      });
      activeSpool.acknowledge(seq);
    }
  } catch (error) {
    nextAttempt = Date.now() + LOG_REPLAY_INTERVAL_MS;
    persistErrorLog(
      "error",
      "Operational outcome counter write pending replay",
      parseError(error),
      pending
        ? [
            {
              ...pending.row,
              hour: pending.at.toISOString(),
              spoolSource: spool?.source,
              spoolSequence: pending.seq,
            },
          ]
        : [],
      defaultLocale,
    );
  } finally {
    replaying = undefined;
  }
}
