/**
 * Opening, healing and maintaining one PGlite engine.
 *
 * Side-effect free on import, so both hosting modes share it: the in-process
 * host (client.ts, CLI and MCP processes) and the worker-thread host
 * (pglite-host-worker.ts, the dev server).
 */

import "server-only";

import {
  existsSync,
  lstatSync,
  mkdirSync,
  renameSync,
  unlinkSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";

import type { PGlite } from "@electric-sql/pglite";

import { defaultLocale } from "../core/i18n/core/config";
import { parseError } from "../core/utils/parse-error";
import { findProjectEnvironment } from "../env/project-environment";
import { createLogger } from "../logger/create-logger";
import { serverFileLog } from "../logger/file";
import {
  describePgliteHost,
  diagnosePgliteHost,
  type HandOffResult,
  reclaimFromNonPreferredHost,
} from "./pglite-host";
import {
  projectPgliteLocation,
  renameClosedPgliteDirectory,
} from "./pglite-location";
import type { ClaimedPgliteServer } from "./pglite-server";

const engineLogger = createLogger(
  false,
  defaultLocale,
  undefined,
  serverFileLog,
);

/** Is this a PGlite WASM-heap corruption abort, as opposed to some other failure? */
export function isPgliteCorruptionError(error: Error): boolean {
  return error.message.includes("Aborted");
}

/**
 * Load the PGlite engine on first use. Importing the module costs ~180 MB RSS
 * (WASM Postgres), which every process on a real Postgres URL (servers, CLI,
 * the low-memory pod) would otherwise pay without ever opening it.
 */
export async function newPglite(dbPath: string): Promise<PGlite> {
  const { PGlite: PGliteEngine } = await import("@electric-sql/pglite");
  return new PGliteEngine(dbPath);
}

/**
 * Pin the session to UTC. Columns are `timestamp` (no tz): Drizzle writes Dates
 * as UTC wall-clock, so a local-zone `DEFAULT now()` would stamp rows (e.g.
 * user messages) with local wall-clock — hours ahead of their UTC replies.
 */
export async function pinPgliteUtc(client: PGlite): Promise<PGlite> {
  await client.waitReady;
  await client.exec("SET TIME ZONE 'UTC'");
  return client;
}

/**
 * Open a PGlite instance. An "Aborted()" on open goes through
 * `reopenPgliteAfterAbort` (fresh engine on the same files first, move-aside
 * only as the last step), so a dev/CLI data directory is never deleted.
 */
export async function openPgliteWithSelfHeal(dbPath: string): Promise<PGlite> {
  try {
    return await pinPgliteUtc(await newPglite(dbPath));
  } catch (error) {
    if (!isPgliteCorruptionError(parseError(error))) {
      // eslint-disable-next-line restricted/restricted-syntax -- not a recoverable corruption case, propagate
      throw error;
    }
    return await reopenPgliteAfterAbort(dbPath, parseError(error));
  }
}

/**
 * Open the engine for a host that just won the port. At startup an abort on
 * open self-heals; after a takeover or a recovery the previous host may have
 * been stopped mid-statement, which Postgres recovers from its WAL, so the
 * directory is never moved aside there. A dropped connection alone is never a
 * reason to discard data.
 */
export async function openPgliteForHost(
  resolvedUrl: string,
  selfHeal: boolean,
  projectRoot = findProjectEnvironment(process.cwd()).projectRoot ??
    process.cwd(),
): Promise<PGlite> {
  const dbPath = fileURLToPath(resolvedUrl);
  const location = projectPgliteLocation(dbPath, projectRoot);
  const migration = location?.path === dbPath ? location : null;
  if (migration && lstatSync(migration.legacyPath, { throwIfNoEntry: false })) {
    return await moveLegacyPglite(migration.legacyPath, dbPath);
  }
  if (migration) {
    mkdirSync(dirname(dbPath), { recursive: true });
  }
  removeStalePgliteLock(resolvedUrl);
  return selfHeal
    ? await openPgliteWithSelfHeal(dbPath)
    : await pinPgliteUtc(await newPglite(dbPath));
}

/** Called only by the owner after claiming the legacy and current proxy ports. */
async function moveLegacyPglite(
  legacyPath: string,
  dbPath: string,
): Promise<PGlite> {
  const moveError = renameClosedPgliteDirectory(legacyPath, dbPath);
  if (moveError) {
    return await Promise.reject(moveError);
  }
  let client: PGlite | undefined;
  try {
    client = await newPglite(dbPath);
    await pinPgliteUtc(client);
    await client.query("SELECT current_database()");
    return client;
  } catch (error) {
    await client?.close();
    renameSync(dbPath, legacyPath);
    return await Promise.reject(error);
  }
}

export function removeStalePgliteLock(resolvedUrl: string): void {
  try {
    const dbPath = fileURLToPath(resolvedUrl);
    const lockPath = join(dbPath, "postmaster.pid");
    if (existsSync(lockPath)) {
      unlinkSync(lockPath);
    }
  } catch {
    // Non-fatal.
  }
}

/**
 * Recover from a WASM "Aborted()" without losing data. The abort is usually a
 * broken in-memory heap, not broken files: a fresh engine on the untouched data
 * directory replays the WAL and opens fine. Only when that second open aborts
 * too is the directory moved aside (never deleted) to `<dir>.aborted-<stamp>`,
 * so the dev DB starts empty and the old files stay restorable by hand.
 */
export async function reopenPgliteAfterAbort(
  dbPath: string,
  abortError: Error,
): Promise<PGlite> {
  engineLogger.error(
    "PGlite aborted; reopening the same data directory in a fresh engine",
    { dbPath, message: abortError.message },
  );
  try {
    return await pinPgliteUtc(await newPglite(dbPath));
  } catch (retryError) {
    const parsedRetry = parseError(retryError);
    if (!isPgliteCorruptionError(parsedRetry)) {
      // eslint-disable-next-line restricted/restricted-syntax -- not a recoverable corruption case, propagate
      throw retryError;
    }
    const asidePath = movePgliteDataDirAside(dbPath);
    engineLogger.error(
      "PGlite data directory aborts on open twice; moved it aside and starting an empty database. Restore: stop every vibe process, then move the aside directory back over the data directory",
      { dbPath, asidePath, message: parsedRetry.message },
    );
    return await pinPgliteUtc(await newPglite(dbPath));
  }
}

function movePgliteDataDirAside(dbPath: string): string {
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const asidePath = `${dbPath}.aborted-${stamp}`;
  renameSync(dbPath, asidePath);
  mkdirSync(dbPath, { recursive: true });
  return asidePath;
}

/** How long a preferred host waits for a non-preferred host to hand off. */
const HAND_OFF_WAIT_MS = 60_000;

/**
 * Race for the host port. A preferred host (dev server) that loses asks a
 * non-preferred host to hand off, or stops it when its loop is blocked, then
 * claims the port. `tookOver`: the previous host may have been stopped
 * mid-statement, so the engine must open without the move-aside self-heal.
 */
export async function claimPgliteHostPort(
  port: number,
  stateDir: string,
  preferred: boolean,
  olderStateDir?: string,
): Promise<{ claimed: ClaimedPgliteServer | null; tookOver: boolean }> {
  const { claimWithOldPort } = await import("./pglite-port");
  const claimed = await claimWithOldPort(port);
  if (claimed || !preferred) {
    return { claimed, tookOver: false };
  }
  const taken = await claimFromNonPreferredHost(port, stateDir, olderStateDir);
  return { claimed: taken, tookOver: taken !== null };
}

/**
 * A host binds the port first and writes its heartbeat once the database is
 * open, so for a moment somebody listens whom nobody knows. Wait for that
 * heartbeat instead of staying a client: a short CLI host would end later and
 * cut the connections of the dev server's own start.
 */
async function claimFromNonPreferredHost(
  port: number,
  stateDir: string,
  olderStateDir?: string,
): Promise<ClaimedPgliteServer | null> {
  const { claimWithOldPort } = await import("./pglite-port");
  const deadline = Date.now() + HAND_OFF_WAIT_MS;
  let askedPid: number | undefined;
  while (Date.now() < deadline) {
    const current = diagnosePgliteHost(
      stateDir,
      port,
      Date.now(),
      olderStateDir,
    );
    if (
      (current.state === "healthy" || current.state === "stalled") &&
      current.host.pid !== askedPid
    ) {
      // eslint-disable-next-line no-await-in-loop -- one host at a time
      const result = await reclaimFromNonPreferredHost(
        stateDir,
        port,
        undefined,
        olderStateDir,
      );
      if (result.action === "none") {
        return null;
      }
      askedPid = result.pid;
      logHandOff(result, port);
    }
    // eslint-disable-next-line no-await-in-loop -- sequential claim of one port
    const claimed = await claimWithOldPort(port);
    if (claimed) {
      return claimed;
    }
    // eslint-disable-next-line no-await-in-loop -- deliberate backoff
    await delay(200);
  }
  engineLogger.error(
    "[pglite] Database host did not hand off; staying a client",
    {
      port,
      processId: process.pid,
      ...describePgliteHost(
        diagnosePgliteHost(stateDir, port, Date.now(), olderStateDir),
      ),
    },
  );
  return null;
}

function logHandOff(
  result: Exclude<HandOffResult, { action: "none" }>,
  port: number,
): void {
  if (result.action === "stopped-stalled-host") {
    engineLogger.error(
      "[pglite] Stopped a database host whose event loop was blocked",
      {
        port,
        processId: process.pid,
        hostPid: result.pid,
        heartbeatAgeMs: result.staleMs,
      },
    );
    return;
  }
  engineLogger.info("[pglite] Asked a non-preferred host to hand off", {
    port,
    processId: process.pid,
    hostPid: result.pid,
  });
}

/** How often the dev-server host refreshes planner statistics. */
const PGLITE_ANALYZE_INTERVAL_MS = 6 * 60 * 60 * 1000;

declare global {
  var __vibePgliteAnalyzeTimer: ReturnType<typeof setInterval> | undefined;
}

/**
 * PGlite runs no autovacuum, so tables are never analyzed and the planner
 * works from defaults: on Atlas (55k leads, 35k visits, reltuples -1) the
 * acquisition report's per-lead first-visit lookup scanned the visited_at
 * index once per lead and leads/stats ran for minutes, blocking the host's
 * event loop and every client. Reuse recent statistics after a clean restart,
 * and give queued requests a turn between relations during a full refresh.
 * `isCurrent` says whether `engine` is still the one this thread serves.
 */
export function schedulePgliteAnalyze(
  engine: PGlite,
  isCurrent: () => boolean,
): Promise<void> {
  const analyze = async (startup: boolean): Promise<void> => {
    if (!isCurrent()) {
      return;
    }
    const startedAt = Date.now();
    try {
      const { serialisePglite } = await import("./pglite-server");
      const { rows } = await serialisePglite(
        () =>
          engine.query<{ relation: string }>(
            `SELECT pg_catalog.format('%I.%I', stats.schemaname, stats.relname) AS relation
             FROM pg_catalog.pg_stat_user_tables stats
             JOIN pg_catalog.pg_class relation ON relation.oid = stats.relid
             WHERE NOT $1::boolean
               OR stats.last_analyze IS NULL
               OR stats.last_analyze <= now() - $2::double precision * interval '1 millisecond'
               OR relation.reltuples < 0
               OR relation.relhassubclass
               OR EXISTS (
                 SELECT 1 FROM unnest(relation.reloptions) AS option(name)
                 WHERE split_part(option.name, '=', 1) IN (
                   'autovacuum_analyze_threshold', 'autovacuum_analyze_scale_factor'
                 )
               )
               OR stats.n_mod_since_analyze >
                  current_setting('autovacuum_analyze_threshold')::numeric +
                  current_setting('autovacuum_analyze_scale_factor')::numeric * relation.reltuples`,
            [startup, PGLITE_ANALYZE_INTERVAL_MS],
          ),
        "ANALYZE catalog lookup",
      );
      for (const { relation } of rows) {
        // The host can hand off the engine between two relations.
        // eslint-disable-next-line no-await-in-loop -- give pending queries a turn between relations
        await serialisePglite(async () => {
          if (isCurrent() && !engine.closed) {
            await engine.exec(`ANALYZE ${relation}`);
          }
        }, `ANALYZE ${relation}`);
      }
      engineLogger.debug("[pglite] Planner statistics refreshed", {
        elapsedMs: Date.now() - startedAt,
      });
    } catch (error) {
      engineLogger.error(
        "[pglite] ANALYZE failed; queries plan without statistics",
        parseError(error),
        { processId: process.pid },
      );
    }
  };
  const initial = analyze(true);
  clearInterval(globalThis.__vibePgliteAnalyzeTimer);
  globalThis.__vibePgliteAnalyzeTimer = setInterval(
    () => void analyze(false),
    PGLITE_ANALYZE_INTERVAL_MS,
  );
  allowProcessExit(globalThis.__vibePgliteAnalyzeTimer);
  return initial;
}

/** Stop the planner-statistics refresh of this thread. */
export function stopPgliteAnalyze(): void {
  clearInterval(globalThis.__vibePgliteAnalyzeTimer);
  globalThis.__vibePgliteAnalyzeTimer = undefined;
}

/**
 * Node/Bun timers are objects with unref(). Taken as a parameter so the union
 * survives (a typed const narrows to whichever setInterval overload the active
 * lib picked).
 */
export function allowProcessExit(
  handle: number | { unref?: () => void },
): void {
  if (typeof handle === "object") {
    handle.unref?.();
  }
}
