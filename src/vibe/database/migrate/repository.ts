/**
 * Database Migration Repository
 * Applies pending database migrations
 */

import { join } from "node:path";
import { setTimeout } from "node:timers/promises";

import { drizzle } from "drizzle-orm/node-postgres";

import { defaultLocale } from "../../core/i18n/core/config";
import type { ResponseType } from "../../core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "../../core/route/response.schema";
import { parseError } from "../../core/utils/parse-error";
import { formatDatabase, formatDuration } from "../../logger/formatters";
import type { EndpointLogger } from "../../logger/types";
import { isPglite, pgliteReady, pool } from "../client";
import { databaseEnv } from "../env";
import { databaseFailureDiagnostics } from "../error-diagnostics";
import { createStandardPool } from "../pool";
import type { MigrateResponseOutput } from "./definition";
import type { MigrateT } from "./i18n";
import { scopedTranslation } from "./i18n";
import { applyMissingMigrations, readJournaledMigrations } from "./journal";

// Delays after a retryable failure. Zero marks the last attempt.
const LOCK_RETRY_DELAYS_MS = [250, 500, 1_000, 2_000, 0];

export class DatabaseMigrationRepository {
  static async runMigrations(
    t: MigrateT,
    logger: EndpointLogger,
  ): Promise<ResponseType<MigrateResponseOutput>> {
    const startTime = Date.now();

    if (isPglite) {
      try {
        logger.debug("🔄 Running PGlite migrations");
        const { readdir, readFile } = await import("node:fs/promises");
        // Always go through the loopback pool, never a raw pgliteClient
        // handle — pgliteClient is only ever non-null in the ONE module
        // instance that happened to win the port-claim race (see client.ts),
        // and Vite's SSR module runner loads client.ts as a SEPARATE instance
        // from this one, so pgliteClient here can stay null even when PGlite
        // itself is up and fine. The pool works uniformly everywhere, always.
        //
        // Still MUST await pgliteReady even though we no longer touch
        // pgliteClient directly: the pool object exists synchronously, but
        // the wire-protocol server behind it only starts listening once the
        // async port-claim race resolves. A query issued before that finishes
        // targets a port nothing is listening on yet — and observed on this
        // stack (Bun's node:net, Windows), that failure mode doesn't reject
        // fast with ECONNREFUSED like a normal runtime; it silently hangs
        // until connectionTimeoutMillis (30s) instead. Waiting here avoids
        // the race entirely rather than depending on that failure behaving
        // any particular way.
        await pgliteReady;
        const client = pool;

        // Ensure migration tracking table exists
        await client.query(`
          CREATE TABLE IF NOT EXISTS __drizzle_migrations__ (
            id SERIAL PRIMARY KEY,
            hash TEXT NOT NULL,
            created_at BIGINT
          )
        `);

        const migrationsDir = join(process.cwd(), "drizzle");
        const files = (await readdir(migrationsDir))
          .filter((f) => f.endsWith(".sql"))
          .toSorted();

        const applied = await client.query<{ hash: string }>(
          "SELECT hash FROM __drizzle_migrations__",
        );
        const appliedSet = new Set(applied.rows.map((r) => r.hash));

        let ran = 0;
        for (const file of files) {
          if (appliedSet.has(file)) {
            continue;
          }
          const raw = await readFile(join(migrationsDir, file), "utf8");
          // PGlite doesn't support pgvector, GIN/GiST/BRIN/SP-GiST indexes,
          // or full-text search index expressions — strip those lines.
          // Two-pass: first collect names of GIN/GiST indexes we'll strip, then
          // also strip their corresponding DROP INDEX lines (which would fail on a
          // fresh DB where those indexes were never created).
          const lines = raw.split("\n");
          const unsupportedIndexNames = new Set<string>();
          for (const line of lines) {
            const m =
              /CREATE\s+(?:UNIQUE\s+)?INDEX\b.*?\b"?(\w+)"?\s+ON\b[^;]*\bUSING\s+(gin|gist|brin|spgist)\b/i.exec(
                line,
              );
            if (m) {
              unsupportedIndexNames.add(m[1]);
            }
          }
          const sql = lines
            .filter((l) => !/^\s*CREATE EXTENSION/i.test(l))
            .filter(
              (l) =>
                !/CREATE\s+INDEX\b[^;]*\bUSING\s+(gin|gist|brin|spgist)\b/i.test(
                  l,
                ),
            )
            .filter((l) => {
              if (unsupportedIndexNames.size === 0) {
                return true;
              }
              const m = /DROP\s+INDEX\b.*?"?(\w+)"?/i.exec(l);
              return !(m && unsupportedIndexNames.has(m[1]));
            })
            .join("\n")
            .replace(/\bvector\(\d+\)/gi, "text")
            .replace(/SET DATA TYPE vector\(\d+\)/gi, "SET DATA TYPE text");
          try {
            await client.query(sql);
          } catch (execError) {
            const msg = `drizzle/${file}: ${parseError(execError).message}. If this database already has everything in the file (it ran under another name, or was added by hand), record it and migrate again: INSERT INTO __drizzle_migrations__ (hash, created_at) VALUES ('${file}', ${String(Date.now())});`;
            logger.error(`PGlite migration failed on file: ${file}`, {
              error: msg,
            });
            return fail({
              message: t("post.errors.network.detail", { error: msg }),
              errorType: ErrorResponseTypes.INTERNAL_ERROR,
            });
          }
          await client.query(
            "INSERT INTO __drizzle_migrations__ (hash, created_at) VALUES ($1, $2)",
            [file, Date.now()],
          );
          ran++;
        }

        const duration = Date.now() - startTime;
        logger.info(
          formatDatabase(
            `Migrations completed (${String(ran)} applied) in ${formatDuration(duration)}`,
            "✅",
          ),
        );
        return success({
          success: true,
          migrationsRun: ran,
          output: "",
          duration,
        });
      } catch (error) {
        const parsedError = parseError(error);
        logger.error("PGlite migration error", { error: parsedError.message });
        return fail({
          message: t("post.errors.network.detail", {
            error: parsedError.message,
          }),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
    }

    const migrationPool = createStandardPool({
      connectionString: databaseEnv.DATABASE_URL,
      max: 1,
      applicationName: "vibe-migrate",
      statementTimeoutMs: 60_000,
      connectRetry: { retries: 0 },
    });
    try {
      const migrationDb = drizzle(migrationPool);
      let migrationsRun = 0;
      for (const [index, retryDelayMs] of LOCK_RETRY_DELAYS_MS.entries()) {
        const attempt = index + 1;
        logger.info("Starting PostgreSQL migration attempt", {
          attempt,
          maxAttempts: LOCK_RETRY_DELAYS_MS.length,
        });
        try {
          // The DDL and its journal rows roll back together before rejecting.
          const result = await applyMissingMigrations(
            migrationDb,
            readJournaledMigrations(join(process.cwd(), "drizzle")),
          );
          migrationsRun = result.applied.length;
          if (migrationsRun > 0) {
            logger.info("PostgreSQL migrations applied", {
              applied: result.applied.join(", "),
              olderThanNewestApplied: result.late.join(", ") || "none",
            });
          }
          break;
        } catch (error) {
          const parsed = parseError(error);
          const { databaseCode } = databaseFailureDiagnostics(parsed);
          if (
            retryDelayMs === 0 ||
            (databaseCode !== "55P03" && databaseCode !== "40P01")
          ) {
            const detail =
              parsed.cause instanceof Error
                ? parsed.cause.message
                : parsed.message;
            logger.error("PostgreSQL migration failed", {
              attempt,
              databaseCode,
              error: detail,
            });
            return fail({
              message: t("post.errors.network.detail", { error: detail }),
              errorType: ErrorResponseTypes.INTERNAL_ERROR,
            });
          }
          logger.warn(
            "PostgreSQL migration rolled back after lock contention",
            {
              attempt,
              databaseCode,
              retryDelayMs,
            },
          );
          await setTimeout(retryDelayMs);
        }
      }

      const duration = Date.now() - startTime;
      logger.info(
        formatDatabase(
          `PostgreSQL migrations completed (${String(migrationsRun)} applied) in ${formatDuration(duration)}`,
          "✅",
        ),
      );
      return success({ success: true, migrationsRun, output: "", duration });
    } finally {
      await migrationPool.end();
    }
  }

  /**
   * Convenience wrapper for dev/start/build/rebuild repositories.
   */
  static async migrate(
    logger: EndpointLogger,
  ): Promise<ResponseType<MigrateResponseOutput>> {
    const { t } = scopedTranslation.scopedT(defaultLocale);
    return DatabaseMigrationRepository.runMigrations(t, logger);
  }
}
