/**
 * Database Migration Repository
 * Applies pending database migrations
 */

import { join } from "node:path";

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
import { readJournaledMigrations } from "./journal";
import {
  MigrationLockRetriesExhausted,
  runPostgresMigrations,
} from "./lock-retry";
import { migratePglite, PGliteMigrationError } from "./pglite";

export class DatabaseMigrationRepository {
  static async runMigrations(
    t: MigrateT,
    logger: EndpointLogger,
  ): Promise<ResponseType<MigrateResponseOutput>> {
    const startTime = Date.now();

    if (isPglite) {
      try {
        logger.debug("🔄 Running PGlite migrations");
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

        const ran = await migratePglite(
          {
            query: (sql, params) => client.query(sql, params),
            exec: async (sql) => {
              await client.query(sql);
            },
          },
          join(process.cwd(), "drizzle"),
        );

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
        const parsedError =
          error instanceof PGliteMigrationError ? error : parseError(error);
        logger.error(
          error instanceof PGliteMigrationError
            ? `PGlite migration failed on file: ${error.file}`
            : "PGlite migration error",
          { error: parsedError.message },
        );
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
      max: 2, // Migration connection and read-only lock observer.
      applicationName: "vibe-migrate",
      statementTimeoutMs: 60_000,
      queryTimeoutMs: 0, // An online index can outlive the transactional SQL budget.
      connectRetry: { retries: 0 },
    });
    try {
      const { applied } = await runPostgresMigrations(
        migrationPool,
        readJournaledMigrations(join(process.cwd(), "drizzle")),
        logger,
      );
      const migrationsRun = applied.length;
      if (migrationsRun > 0) {
        logger.info("PostgreSQL migrations applied", {
          applied: applied.join(", "),
        });
      }

      const duration = Date.now() - startTime;
      logger.info(
        formatDatabase(
          `PostgreSQL migrations completed (${String(migrationsRun)} applied) in ${formatDuration(duration)}`,
          "✅",
        ),
      );
      return success({ success: true, migrationsRun, output: "", duration });
    } catch (error) {
      const parsed = parseError(error);
      const { databaseCode } = databaseFailureDiagnostics(parsed);
      const detail =
        parsed.cause instanceof Error ? parsed.cause.message : parsed.message;
      logger.error("PostgreSQL migration failed", {
        databaseCode,
        ...(parsed instanceof MigrationLockRetriesExhausted
          ? parsed.context
          : {}),
        error: detail,
      });
      return fail({
        message: t("post.errors.network.detail", { error: detail }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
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
