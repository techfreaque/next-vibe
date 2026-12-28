import "server-only";

import { and, gt, like, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import { errorLogs } from "next-vibe/logger/error-monitor/db";
import { HOST_CPU_STEAL_VENDOR_PREFIX } from "next-vibe/logger/host-cpu-steal";
import { isDrainRequested } from "next-vibe/platforms/web/drain";
import {
  type HostCpuSample,
  hostCpuStealPercent,
  readHostCpuSample,
} from "next-vibe/platforms/web/start/event-loop-scheduler";

import type { MoveStop } from "./definition";

/** Share of the CPU time the host took away at which a copy has to wait. */
const STEAL_PERCENT = 25;
const STEAL_REPORT_SECONDS = 120;

/**
 * Why the move has to wait: this server is being replaced, or a server is
 * short of CPU. Every server reports lag from CPU steal to the shared error
 * log, so a report of the other one counts as well.
 */
export async function moveHasToWait(
  since: HostCpuSample | undefined,
): Promise<MoveStop | null> {
  if (isDrainRequested()) {
    return "release";
  }
  const steal = hostCpuStealPercent(since, await readHostCpuSample());
  if (steal !== undefined && steal >= STEAL_PERCENT) {
    return "cpuSteal";
  }
  const [report] = await db
    .select({ id: errorLogs.id })
    .from(errorLogs)
    .where(
      and(
        like(errorLogs.message, `${HOST_CPU_STEAL_VENDOR_PREFIX}%`),
        gt(
          errorLogs.lastSeen,
          sql`now()::timestamp - make_interval(secs => ${STEAL_REPORT_SECONDS})`,
        ),
      ),
    )
    .limit(1);
  return report ? "cpuSteal" : null;
}
