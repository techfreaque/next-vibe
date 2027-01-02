import "server-only";

import { sql } from "drizzle-orm";

import { trackBackgroundWork } from "../../core/utils/background-work";
import { parseError } from "../../core/utils/parse-error";
import { hostBoxLabel } from "../../logger/host-box";
import { readPageBuildId } from "../../logger/page-build-header";
import { userAgentFamily } from "../../logger/request-diagnostics";
import type { EndpointLogger } from "../../logger/types";

const HOUR_MS = 60 * 60 * 1_000;
/** Each write replaces the whole row, so it waits for more counts. */
const WRITE_EVERY_MS = 5 * 60 * 1_000;
/** A caller can invent builds: what is above this in an hour counts as "other". */
const MAX_BUILDS = 8;
const BUILD_CHARS = 8;

export type LineCountsWriter = (
  hour: Date,
  counts: Record<string, number>,
) => Promise<void>;

/** Adds the counts to the row of this hour and node. */
export async function writeLineCounts(
  hour: Date,
  counts: Record<string, number>,
  node = hostBoxLabel(),
): Promise<void> {
  const [{ db }, { realtimeConnectionHourly }] = await Promise.all([
    import("../../database"),
    import("../db"),
  ]);
  await db
    .insert(realtimeConnectionHourly)
    .values({ hour, node, counts })
    .onConflictDoUpdate({
      target: [realtimeConnectionHourly.hour, realtimeConnectionHourly.node],
      set: {
        counts: sql`(
          SELECT jsonb_object_agg(summed.key, summed.total)
          FROM (
            SELECT both_rows.key, sum(both_rows.value::bigint) AS total
            FROM (
              SELECT * FROM jsonb_each_text(${realtimeConnectionHourly.counts})
              UNION ALL
              SELECT * FROM jsonb_each_text(excluded.counts)
            ) AS both_rows
            GROUP BY both_rows.key
          ) AS summed
        )`,
      },
    });
}

export interface LineCounts {
  /** `what` is made of fixed words only. */
  add: (
    page: { userAgent: string | null; build: string | null },
    what: string,
    count?: number,
  ) => void;
  /** Writes when due; at the end of the process at once. */
  flush: (atOnce?: boolean) => void;
}

export function createLineCounts(
  logger: EndpointLogger,
  write: LineCountsWriter = writeLineCounts,
  now: () => number = Date.now,
): LineCounts {
  const hours = new Map<number, Map<string, number>>();
  const builds = new Set<string>();
  let buildsHour = 0;
  let writing = false;
  let writtenAt = now();

  const addTo = (hour: number, key: string, count: number): void => {
    const counts = hours.get(hour) ?? new Map<string, number>();
    hours.set(hour, counts);
    counts.set(key, (counts.get(key) ?? 0) + count);
  };

  const buildName = (value: string | null, hour: number): string => {
    if (hour !== buildsHour) {
      buildsHour = hour;
      builds.clear();
    }
    const build = readPageBuildId(value)?.slice(0, BUILD_CHARS);
    if (!build) {
      return "unknown";
    }
    if (!builds.has(build) && builds.size >= MAX_BUILDS) {
      return "other";
    }
    builds.add(build);
    return build;
  };

  const writeAll = async (): Promise<void> => {
    for (const [hour, counts] of [...hours]) {
      hours.delete(hour);
      try {
        await write(new Date(hour), Object.fromEntries(counts));
      } catch (error) {
        for (const [key, count] of counts) {
          addTo(hour, key, count);
        }
        logger.error(
          "[WS] Hourly line counts not written, kept for the next try",
          parseError(error),
          { hour: new Date(hour).toISOString(), keys: counts.size },
        );
        return;
      }
    }
  };

  return {
    add: ({ userAgent, build }, what, count = 1): void => {
      const hour = Math.floor(now() / HOUR_MS) * HOUR_MS;
      addTo(
        hour,
        `${userAgentFamily(userAgent)}/${buildName(build, hour)}/${what}`,
        count,
      );
    },
    flush: (atOnce = false): void => {
      if (
        writing ||
        hours.size === 0 ||
        (!atOnce && now() - writtenAt < WRITE_EVERY_MS)
      ) {
        return;
      }
      writing = true;
      writtenAt = now();
      trackBackgroundWork(
        writeAll().finally(() => {
          writing = false;
        }),
      );
    },
  };
}
