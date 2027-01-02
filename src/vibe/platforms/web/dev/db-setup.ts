/**
 * Dev-server database setup — the DB seam.
 *
 * Everything docker/drizzle/seed lives here: compose up, resets, migrations,
 * db-function deploys, seeding and the reverse-ws reconnect that follows a successful setup. DevRepository calls
 * {@link DevDatabaseSetup.setup} and imports nothing else from the database
 * layer, so a build without a database (e.g. pcvibe) omits this module and
 * the one call site behind `data.skipDbSetup` — a two-line fork diff.
 */

import { basename } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

import { coreEnv } from "../../../core/env";
import type { CountryLanguage } from "../../../core/i18n/core/config";
import { parseError } from "../../../core/utils/parse-error";
import {
  healPgliteIfCorrupted,
  isPglite,
  pgliteReady,
  prepareDevPgliteHost,
  reopenPgliteAfterMigrations,
  retainPgliteIdleConnection,
  stepDownPgliteHost,
} from "../../../database/client";
import { databaseEnv } from "../../../database/env";
import { closeDatabase, reopenDatabase } from "../../../database/index";
import { DatabaseMigrationRepository } from "../../../database/migrate/repository";
import {
  databaseServerAnswers,
  recreateDatabase,
} from "../../../database/recreate";
import { SeedRepository } from "../../../database/seed/repository";
import { scopedTranslation as dockerScopedTranslation } from "../../../database/utils/docker-operations/i18n";
import { DockerOperationsRepository } from "../../../database/utils/docker-operations/repository";
import { scopedTranslation as dbUtilsScopedTranslation } from "../../../database/utils/i18n";
import { DbUtilsRepository } from "../../../database/utils/repository";
import { sideSite } from "../../../env/site";
import {
  formatActionCommand,
  formatCommand,
  formatDatabase,
  formatDuration,
  formatError,
  formatSkip,
  formatWarning,
} from "../../../logger/formatters";
import type { EndpointLogger } from "../../../logger/types";
import { cleanupPidFile, serverOfOtherSite } from "../pid";
import type { DevRequestOutput } from "./definition";

const DATABASE_START_TIMEOUT_MS = 30_000;

export class DevDatabaseSetup {
  private static seedsPending = false;

  private static readonly ATLAS_COMPOSE_FILE = "docker-compose-dev.yml";
  private static readonly PREVIEW_COMPOSE_FILE = "docker-compose.preview.yml";

  private static get projectSlug(): string {
    return basename(coreEnv.PROJECT_ROOT ?? process.cwd());
  }

  private static get ATLAS_PROJECT_NAME(): string {
    return `${DevDatabaseSetup.projectSlug}-atlas`;
  }

  private static get PREVIEW_PROJECT_NAME(): string {
    return `${DevDatabaseSetup.projectSlug}-hermes`;
  }

  /**
   * Setup database based on configuration.
   * Returns false if setup failed critically and the app server should start immediately.
   */
  static async setup(
    data: DevRequestOutput,
    locale: CountryLanguage,
    logger: EndpointLogger,
    isPreview: boolean,
    activePidFile: string,
  ): Promise<boolean> {
    if (data.skipDbSetup) {
      logger.vibe(formatSkip("Database setup skipped"));
      return true;
    }

    const side = sideSite();
    if (side !== undefined && (data.dbReset || data.r)) {
      logger.vibe(
        formatError(
          `Reset refused: "${side}" uses the database of the other sites. Reset it without --site.`,
        ),
      );
      cleanupPidFile(activePidFile);
      process.exit(1);
    }
    const main = serverOfOtherSite(isPreview);
    if (main !== undefined) {
      if (isPglite) {
        retainPgliteIdleConnection();
      }
      logger.vibe(
        formatSkip(`Database setup skipped: the server of ${main} did it`),
      );
      return true;
    }

    if (isPglite) {
      retainPgliteIdleConnection();
      logger.vibe(formatDatabase("PGlite mode — skipping Docker", "🐘"));
      const ready = await DevDatabaseSetup.performDatabaseOperations(
        data,
        locale,
        logger,
        isPreview,
        activePidFile,
      );
      if (ready) {
        // Same boot re-sync + reverse-ws reopen as the Docker path below.
        void DevDatabaseSetup.openReverseWsConnectors(logger);
      }
      return ready;
    }

    try {
      const { t: dbUtilsT } = dbUtilsScopedTranslation.scopedT(locale);
      const dockerCheckResult = await DbUtilsRepository.isDockerAvailable(
        dbUtilsT,
        logger,
      );

      if (!dockerCheckResult.success || !dockerCheckResult.data) {
        logger.vibe(formatWarning("Docker unavailable (continuing anyway)"));
        logger.vibe(
          `🐳 ${formatCommand("Install Docker")} to enable database functionality`,
        );
        return true;
      }

      // Perform database operations based on reset flag
      const dbOperationSuccess =
        await DevDatabaseSetup.performDatabaseOperations(
          data,
          locale,
          logger,
          isPreview,
          activePidFile,
        );

      if (!dbOperationSuccess) {
        return false; // Critical failure, start the app server immediately
      }

      logger.info(formatDatabase("Database ready", "🗄️ "));

      // Re-run pull-on-connect for all active connections (and re-open reverse-ws
      // sockets) so cross-instance sync converges after a server restart without
      // requiring the user to reconnect manually.
      void DevDatabaseSetup.openReverseWsConnectors(logger);

      return true;
    } catch (error) {
      const parsedError = parseError(error);
      logger.vibe(formatError("Database setup failed (continuing anyway)"));
      logger.error("Database setup error details", parsedError);
      logger.vibe(`💡 Error: ${parsedError.message}`);
      return true;
    }
  }

  private static async openReverseWsConnectors(
    logger: EndpointLogger,
  ): Promise<void> {
    try {
      const { RemoteConnectionRepository } =
        await import("../../../remote-connection/repository");
      const { openConnection, watchUnheldConnections } =
        await import("../../../realtime/server/connector");
      watchUnheldConnections(logger);
      // A previous run may have died without clearing its liveness marker; this
      // process is about to (re)open every socket, so start from a clean slate.
      await RemoteConnectionRepository.clearOutboundSocketLiveness();
      const connections =
        await RemoteConnectionRepository.getAllActiveConnectionsForSync();
      let opened = 0;
      for (const conn of connections) {
        // openConnection runs the ONE HTTP pull-on-connect for EVERY transport
        // and opens a persistent socket only for a reverse-ws leg — so every
        // active connection re-syncs on boot, direct-http included, and only
        // reverse-ws legs get a socket.
        openConnection({
          id: conn.id,
          instanceId: conn.instanceId,
          remoteUrl: conn.remoteUrl,
          token: conn.token,
          leadId: conn.leadId,
          userId: conn.userId,
          remoteUserId: conn.remoteUserId,
          capabilitiesVersion: conn.capabilitiesVersion,
          sentCapabilitiesVersion: conn.sentCapabilitiesVersion,
          syncScope: conn.syncScope,
          syncCursors: conn.syncCursors,
          pushCursors: null,
          transportMode: conn.transportMode,
          remoteTransportMode: conn.remoteTransportMode,
        });
        opened++;
      }
      if (opened > 0) {
        logger.info(
          `[Connector] Started sync for ${String(opened)} connection(s)`,
        );
      }
    } catch (err) {
      logger.warn("[Connector] Failed to auto-open reverse-ws connectors", {
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }

  /**
   * Perform database operations (reset or start) and migrations
   * Returns false if critical failure occurred
   */
  private static async performDatabaseOperations(
    data: DevRequestOutput,
    locale: CountryLanguage,
    logger: EndpointLogger,
    isPreview: boolean,
    activePidFile: string,
  ): Promise<boolean> {
    let schemaChanged = false;
    try {
      if (data.dbReset || data.r) {
        schemaChanged = true;
        if (isPreview) {
          logger.vibe(
            formatError(
              "Preview DB reset refused — resetting the preview database requires explicit user consent. Remove -r or run without --hermes to reset Atlas instead.",
            ),
          );
          cleanupPidFile(activePidFile);
          process.exit(1);
        }
        // Reset includes migrations, so we pass the migration flags
        await DevDatabaseSetup.resetDatabase(
          locale,
          logger,
          data,
          activePidFile,
        );
      } else {
        if (!isPglite) {
          await DevDatabaseSetup.startDatabase(locale, logger, isPreview);
        }

        // CLI authentication may already have initialized PGlite as a client
        // or a non-preferred host. Finish the handoff before database work.
        // PGlite: probe the live instance before migrations. A WASM Aborted()
        // reopens the same files in a fresh engine; only if that aborts too is
        // the data directory moved aside (never deleted) for a clean DB.
        if (isPglite) {
          await prepareDevPgliteHost();
          await healPgliteIfCorrupted();
        }

        // `vibe dgen` writes migrations, a start only applies them: a half
        // finished db.ts must not become a migration because a server started.
        if (data.skipMigrations) {
          logger.vibe(formatSkip("Migrations skipped"));
        } else {
          const migrateResult =
            await DatabaseMigrationRepository.migrate(logger);
          if (!migrateResult.success) {
            DevDatabaseSetup.logDatabaseError(
              new Error(migrateResult.message ?? "Migration failed"),
              logger,
            );
            cleanupPidFile(activePidFile);
            process.exit(1);
          }
          schemaChanged = migrateResult.data.migrationsRun > 0;
        }
      }

      // Deploy db-functions (idempotent - runs after every migration)
      const { deployDbFunctions } =
        await import("../../../database/db-functions/deploy");
      await deployDbFunctions(logger);

      // PGlite: reopen after migrations so seeds see a fully-committed state.
      // Also forces SSR Nitro worker to use the correct post-migration snapshot.
      if (isPglite) {
        await reopenPgliteAfterMigrations();
      }

      // Seed database if not skipped
      if (data.skipSeeding) {
        logger.vibe(formatSkip("Database seeding skipped"));
      } else {
        DevDatabaseSetup.seedsPending = true;
        // The pages of a new or changed database need their seeds.
        if (schemaChanged) {
          await DevDatabaseSetup.seedPending(logger);
        }
      }

      return true;
    } catch (error) {
      DevDatabaseSetup.logDatabaseError(
        error instanceof Error ? error : new Error(String(error)),
        logger,
      );
      cleanupPidFile(activePidFile);
      process.exit(1);
      return false;
    }
  }

  /** Runs the seeds of this start, unless they ran already. */
  static async seedPending(logger: EndpointLogger): Promise<void> {
    if (!DevDatabaseSetup.seedsPending) {
      return;
    }
    DevDatabaseSetup.seedsPending = false;
    try {
      await SeedRepository.seed("dev", logger);
    } catch (error) {
      logger.warn("Seeding failed (non-fatal)", parseError(error));
    }
  }

  /**
   * Empty this server's own database and migrate it again
   */
  private static async resetDatabase(
    locale: CountryLanguage,
    logger: EndpointLogger,
    data: DevRequestOutput,
    activePidFile: string,
  ): Promise<void> {
    const startTime = Date.now();
    await DevDatabaseSetup.performDatabaseReset(logger, locale, activePidFile);
    const duration = Date.now() - startTime;
    logger.info(`✓  Reset completed in ${formatDuration(duration)}`);

    // Run migrations if not skipped
    if (data.skipMigrations) {
      logger.vibe(formatSkip("Migrations skipped"));
    } else {
      const migrateResult = await DatabaseMigrationRepository.migrate(logger);
      if (!migrateResult.success) {
        DevDatabaseSetup.logDatabaseError(
          new Error(migrateResult.message ?? "Migration failed"),
          logger,
        );
        cleanupPidFile(activePidFile);
        process.exit(1);
      }
    }
  }

  /**
   * Reset PGlite database: close the instance, delete the data directory,
   * then re-exec the process without -r so a fresh WASM heap is used.
   * Never returns — exits the current process.
   */
  private static async resetPgliteDatabase(
    logger: EndpointLogger,
    activePidFile: string,
  ): Promise<void> {
    const { rm } = await import("node:fs/promises");
    const { fileURLToPath } = await import("node:url");
    const { resolve } = await import("node:path");

    // Close the live PGlite instance (this thread's or the host worker's)
    // before deleting its files. Let the startup open settle first: deleting
    // the directory under an engine that is still opening it leaves a
    // half-written directory the restarted server cannot open.
    try {
      await pgliteReady;
      await stepDownPgliteHost("dev-reset");
    } catch {
      // Best effort — if already closed, proceed.
    }

    // Resolve the data directory path from DATABASE_URL (file:///abs/path or file:rel/path).
    const dbUrl = databaseEnv.DATABASE_URL;
    let dbPath: string;
    if (dbUrl.startsWith("file:///")) {
      dbPath = fileURLToPath(dbUrl);
    } else {
      dbPath = resolve(dbUrl.replace(/^file:(\/\/)?/, ""));
    }

    logger.vibe(formatDatabase(`Deleting PGlite data: ${dbPath}`, "🗑️"));
    try {
      await rm(dbPath, { recursive: true, force: true });
    } catch (err) {
      logger.warn("Failed to delete PGlite data directory", parseError(err));
    }

    // PGlite WASM cannot be re-initialised in the same process after close()
    // (the old heap is never freed). Re-exec the process without the -r flag so
    // the fresh process opens a clean WASM instance from the empty data directory.
    const { spawn } = await import("node:child_process");
    const args = process.argv
      .slice(1)
      .filter((a) => a !== "-r" && a !== "--db-reset");
    logger.vibe(formatDatabase("Restarting dev server on fresh DB…", "🔄"));
    const child = spawn(process.execPath, args, {
      stdio: "inherit",
      detached: true,
      env: process.env,
    });
    child.unref();
    cleanupPidFile(activePidFile);
    process.exit(0);
  }

  /**
   * Replace this server's own database with an empty one. The container and
   * the other databases in it stay.
   */
  private static async performDatabaseReset(
    logger: EndpointLogger,
    locale: CountryLanguage,
    activePidFile: string,
  ): Promise<void> {
    if (isPglite) {
      await DevDatabaseSetup.resetPgliteDatabase(logger, activePidFile);
      return;
    }
    await DevDatabaseSetup.startDatabase(locale, logger);
    await closeDatabase(logger);
    if (!(await recreateDatabase(databaseEnv.DATABASE_URL))) {
      // eslint-disable-next-line restricted/restricted-syntax -- CLI fatal error requires throw to halt execution
      throw new Error(
        "Reset refused: DATABASE_URL points to another machine or names no database",
      );
    }
    reopenDatabase();
  }

  /** A container that was just started takes a moment to accept connections. */
  private static async waitForDatabaseServer(): Promise<void> {
    const deadline = Date.now() + DATABASE_START_TIMEOUT_MS;
    while (!(await databaseServerAnswers(databaseEnv.DATABASE_URL))) {
      if (Date.now() > deadline) {
        // eslint-disable-next-line restricted/restricted-syntax -- CLI fatal error requires throw to halt execution
        throw new Error(
          `The database server did not answer within ${formatDuration(DATABASE_START_TIMEOUT_MS)}`,
        );
      }
      await delay(500);
    }
  }

  /**
   * Start the database server and wait until it answers
   */
  private static async startDatabase(
    locale: CountryLanguage,
    logger: EndpointLogger,
    isPreview = false,
  ): Promise<void> {
    const composeFile = isPreview
      ? DevDatabaseSetup.PREVIEW_COMPOSE_FILE
      : DevDatabaseSetup.ATLAS_COMPOSE_FILE;
    const projectName = isPreview
      ? DevDatabaseSetup.PREVIEW_PROJECT_NAME
      : DevDatabaseSetup.ATLAS_PROJECT_NAME;

    const startTime = Date.now();
    logger.debug(
      `🐘 ${formatActionCommand("Starting PostgreSQL using:", `docker compose -f ${composeFile} up -d`)}`,
    );
    const { t: dockerT } = dockerScopedTranslation.scopedT(locale);
    const dbStartResult = await DockerOperationsRepository.dockerComposeUp(
      logger,
      dockerT,
      composeFile,
      60000,
      projectName,
    );

    if (!dbStartResult.success) {
      logger.error("Failed to start database", {
        error: dbStartResult.message,
      });
      logger.vibe(formatError("Database startup failed"));
      logger.vibe(
        `   Try: ${formatCommand(`docker compose -f ${composeFile} up -d`)}`,
      );
      // eslint-disable-next-line restricted/restricted-syntax -- CLI fatal error requires throw to halt execution
      throw new Error("Failed to start database");
    }

    const duration = Date.now() - startTime;
    logger.info(
      formatDatabase(
        `${formatActionCommand("Started PostgreSQL using:", `docker compose -f ${composeFile} up -d`)} in ${formatDuration(duration)}`,
        "🐘",
      ),
    );
    await DevDatabaseSetup.waitForDatabaseServer();
  }

  /**
   * Log database error with helpful suggestions
   */
  private static logDatabaseError(error: Error, logger: EndpointLogger): void {
    const parsedError = parseError(error);
    logger.vibe(
      formatError(`Database operation failed: ${parsedError.message}`),
    );
    logger.vibe(`💡 Try running: ${formatCommand("vibe dev -r")}`);
  }
}
