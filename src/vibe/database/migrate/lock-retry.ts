import { setTimeout } from "node:timers/promises";

import type { Pool, PoolClient } from "pg";

import { parseError } from "../../core/utils/parse-error";
import type { EndpointLogger } from "../../logger/types";
import { databaseFailureDiagnostics } from "../error-diagnostics";
import { applyPostgresMigrationPlan } from "./concurrent";
import type { AppliedMigrations } from "./journal";
import type { JournaledMigration } from "./match";

// Four pauses span 34 seconds, so a 30-second report can finish before the
// last attempt. Each contested lock wait still ends after one second.
const LOCK_RETRY_DELAYS_MS = [3_000, 6_000, 10_000, 15_000, 0];
const BLOCKER_SAMPLE_INTERVAL_MS = 200;
const CLIENT_CHECK_INTERVAL_MS = 2_000;

type MigrationBlocker = {
  pid: number;
  ageMs: number | null;
  applicationName: string;
};

interface MigrationLockContext {
  blockers: MigrationBlocker[];
  blockerLookupFailed: boolean;
  attempt: number;
  databaseCode: string;
  migrationPid: number;
}

export class MigrationLockRetriesExhausted extends Error {
  constructor(readonly context: MigrationLockContext) {
    super(
      `PostgreSQL migration lock retries exhausted after ${context.attempt} attempts (${context.databaseCode}). An incomplete migration remains pending.`,
    );
    this.name = "MigrationLockRetriesExhausted";
  }
}

async function observeBlockers(
  pool: Pool,
  migrationPid: number,
  signal: AbortSignal,
): Promise<{ blockers: MigrationBlocker[]; blockerLookupFailed: boolean }> {
  let blockers: MigrationBlocker[] = [];
  while (!signal.aborted) {
    await setTimeout(BLOCKER_SAMPLE_INTERVAL_MS, undefined, { signal }).catch(
      () => undefined,
    );
    if (signal.aborted) {
      break;
    }
    try {
      // pg_blocking_pids stops reporting the waiter once its lock times out.
      // Sample on a second connection while it waits. Never select query text.
      const { rows } = await pool.query<MigrationBlocker>(
        `SELECT DISTINCT blocker.pid, blocker.application_name AS "applicationName",
           EXTRACT(EPOCH FROM (clock_timestamp() -
             CASE WHEN blocker.state = 'active' THEN blocker.query_start
                  ELSE blocker.xact_start END))::float8 * 1000 AS "ageMs"
         FROM pg_stat_activity AS waiter
         CROSS JOIN LATERAL unnest(pg_blocking_pids(waiter.pid)) AS waiting_on(pid)
         JOIN pg_stat_activity AS blocker ON blocker.pid = waiting_on.pid
         WHERE waiter.pid = $1 AND waiter.wait_event_type = 'Lock'`,
        [migrationPid],
      );
      if (rows.length > 0) {
        blockers = rows;
      }
    } catch {
      return { blockers, blockerLookupFailed: true };
    }
  }
  return { blockers, blockerLookupFailed: false };
}

/**
 * PostgreSQL notices a dead client only when a statement ends, so an index
 * build would run on for minutes with the run lock held while the caller has
 * already seen a failure. With this check it stops and lets go at once.
 */
async function stopWorkWithClient(
  client: PoolClient,
  logger: EndpointLogger,
): Promise<void> {
  try {
    await client.query(
      `SELECT set_config(name, $1, false) FROM pg_settings
       WHERE name = 'client_connection_check_interval'`,
      [String(CLIENT_CHECK_INTERVAL_MS)],
    );
  } catch (error) {
    // PostgreSQL on Windows refuses the setting. Migrations run without it.
    logger.debug("PostgreSQL cannot watch the migration client", {
      error: parseError(error).message,
    });
  }
}

export async function runPostgresMigrations(
  pool: Pool,
  migrations: readonly JournaledMigration[],
  logger: EndpointLogger,
): Promise<AppliedMigrations> {
  const client = await pool.connect();
  try {
    const { rows } = await client.query<{ pid: number }>(
      "SELECT pg_backend_pid() AS pid",
    );
    const migrationPid = rows[0].pid;
    await stopWorkWithClient(client, logger);
    for (const [index, retryDelayMs] of LOCK_RETRY_DELAYS_MS.entries()) {
      const attempt = index + 1;
      logger.info("Starting PostgreSQL migration attempt", {
        attempt,
        maxAttempts: LOCK_RETRY_DELAYS_MS.length,
      });
      const observer = new AbortController();
      const observed = observeBlockers(pool, migrationPid, observer.signal);
      try {
        return await applyPostgresMigrationPlan(client, migrations, logger);
      } catch (error) {
        const parsed = parseError(error);
        const { databaseCode } = databaseFailureDiagnostics(parsed);
        if (databaseCode !== "55P03" && databaseCode !== "40P01") {
          return await Promise.reject(parsed);
        }
        observer.abort();
        const observation = await observed;
        const context = {
          ...observation,
          attempt,
          databaseCode,
          migrationPid,
        };
        if (retryDelayMs === 0) {
          return await Promise.reject(
            new MigrationLockRetriesExhausted(context),
          );
        }
        logger.warn("PostgreSQL migration rolled back after lock contention", {
          ...context,
          retryDelayMs,
        });
        await setTimeout(retryDelayMs);
      } finally {
        observer.abort();
        await observed;
      }
    }
    return await Promise.reject(
      new Error("No PostgreSQL migration attempt ran."),
    );
  } finally {
    client.release(true);
  }
}
