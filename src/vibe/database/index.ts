import "server-only";

import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import type { Pool } from "pg";

import { parseError } from "../core/utils/parse-error";
import type { EndpointLogger } from "../logger/types";
import {
  createLongRunningPool,
  isPglite,
  onPgliteReopen,
  pool,
  recreatePool,
} from "./client";
import { pgDiagnosticQueryLogger } from "./pg-result-diagnostics";
import {
  describePgPoolCheckouts,
  LONG_RUNNING_POOL_KEY,
  processSharedPool,
  takeProcessSharedPool,
} from "./pool";

export {
  getLivePgliteClient,
  isPglite,
  pgliteClient,
  retryPgliteOperation,
  serialisePgliteAccess,
} from "./client";
export { jsonbBool, supportsAdvancedSql } from "./compat";

/**
 * Default database client — registered with NO schema.
 *
 * In both standard (pg) and PGlite modes, `pool` is a pg.Pool:
 *  - Standard: pool → DATABASE_URL postgres
 *  - PGlite: pool → Unix socket served by pglite-server.ts
 *
 * This means `db` is always just drizzle(pool) — no Proxy needed.
 */

/**
 * PGlite shim that satisfies the Pool interface used by ping/health.
 */
interface RawPoolShim {
  query(sql: string): Promise<void>;
  totalCount: number;
  idleCount: number;
  waitingCount: number;
  ending: boolean;
  ended: boolean;
  end(): Promise<void>;
}

// pool is non-null at this point: isPglite initialises pool in client.ts,
// standard mode initialises pool in client.ts.
export let db: NodePgDatabase<Record<string, never>> = drizzle(pool as Pool, {
  logger: pgDiagnosticQueryLogger,
});

export let rawPool: RawPoolShim = pool as Pool;

export function describeAppPoolCheckouts(): ReturnType<
  typeof describePgPoolCheckouts
> {
  return pool ? describePgPoolCheckouts(pool) : undefined;
}

// In PGlite mode, after reopenPgliteAfterMigrations() the server restarts on
// the new instance. The socket pool continues to work unchanged — no rebuild needed.
// We still register a no-op so that relational.ts and other listeners remain in
// the callback set.
if (isPglite) {
  onPgliteReopen(() => {
    // Intentional no-op — socket pool connects to the restarted server automatically.
  });
}

// ─── Long-running pool ───────────────────────────────────────────────────────

let longRunningPool: Pool | null = null;
let longRunningDb: NodePgDatabase<Record<string, never>> | null = null;

/**
 * Drizzle client for work whose single statements may legitimately run past
 * the normal statement timeout (DATABASE_STATEMENT_TIMEOUT_MS): admin SQL,
 * embedding backfills, bulk maintenance. Backed by a separate small pool with
 * DATABASE_LONG_STATEMENT_TIMEOUT_MS, so a long job never starves the request
 * pool. Created lazily on first use. PGlite: the normal `db` (no timeouts).
 */
export function getLongRunningDb(): NodePgDatabase<Record<string, never>> {
  if (isPglite) {
    return db;
  }
  if (!longRunningDb) {
    longRunningPool = processSharedPool(
      LONG_RUNNING_POOL_KEY,
      createLongRunningPool,
    );
    longRunningDb = drizzle(longRunningPool, {
      logger: pgDiagnosticQueryLogger,
    });
  }
  return longRunningDb;
}

async function closeLongRunningPool(logger: EndpointLogger): Promise<void> {
  // Another bundled copy of this module may have created the shared pool.
  const shared = takeProcessSharedPool(LONG_RUNNING_POOL_KEY);
  const p = longRunningPool ?? shared;
  longRunningPool = null;
  longRunningDb = null;
  if (!p || p.ending || p.ended) {
    return;
  }
  try {
    await p.end();
  } catch (error) {
    logger.error("Long-running database pool close failed", parseError(error));
  }
}

let databaseClosed = false;
let databaseClosing = false;

/**
 * True once closeDatabase() started. Long background loops (embedding
 * backfill) stop at their next step instead of querying a pool that is
 * about to end.
 */
export function isDatabaseClosing(): boolean {
  return databaseClosing || databaseClosed;
}

/**
 * Fire-and-forget DB work (e.g. the balance broadcast after a credit charge)
 * that must finish before the pool closes. A short-lived process (CLI, MCP
 * call) otherwise ends the pool under it: "Cannot use a pool after calling
 * end on the pool".
 */
const pendingDbWork = new Set<Promise<void>>();
const PENDING_DB_WORK_DRAIN_MS = 3000;

export function trackPendingDbWork(work: Promise<void>): void {
  pendingDbWork.add(work);
  void (async (): Promise<void> => {
    await Promise.allSettled([work]);
    pendingDbWork.delete(work);
  })();
}

export async function closeDatabase(logger: EndpointLogger): Promise<void> {
  if (databaseClosed) {
    return;
  }
  databaseClosing = true;
  if (pendingDbWork.size > 0) {
    await Promise.race([
      Promise.allSettled(pendingDbWork),
      new Promise<void>((resolve) => {
        setTimeout(resolve, PENDING_DB_WORK_DRAIN_MS);
      }),
    ]);
  }
  await closeLongRunningPool(logger);
  if (rawPool.ending || rawPool.ended) {
    databaseClosed = true;
    return;
  }
  try {
    databaseClosed = true;
    await rawPool.end();
  } catch (error) {
    logger.error("Database pool close failed", parseError(error));
  }
}

export function reopenDatabase(): void {
  if (isPglite) {
    return;
  }
  const newPool = recreatePool();
  db = drizzle(newPool as Pool, { logger: pgDiagnosticQueryLogger });
  rawPool = newPool as Pool;
  databaseClosed = false;
  databaseClosing = false;
}
