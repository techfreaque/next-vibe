/**
 * Run database seeds Repository
 * Handles run database seeds operations
 */

import { drizzle } from "drizzle-orm/node-postgres";

import { defaultLocale } from "../../core/i18n/core/config";
import type { ResponseType } from "../../core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "../../core/route/response.schema";
import { parseError } from "../../core/utils/parse-error";
import type { EndpointLogger } from "../../logger/types";
import { TEMP_DIR } from "../../working-paths";
import { databaseEnv, usesPglite } from "../env";
import { createStandardPool } from "../pool";
import type { SeedRequestOutput, SeedResponseOutput } from "./definition";
import type { SeedT } from "./i18n";
import { scopedTranslation } from "./i18n";
import type { SeedEnvironment } from "./seed-manager";
import { seedDatabase } from "./seed-manager";
import { runStartupSeeds } from "./startup-receipt";

/**
 * Run database seeds Repository
 */
export class SeedRepository {
  private static async runSeed(
    environment: SeedEnvironment,
    t: SeedT,
    logger: EndpointLogger,
    incomplete?: () => void,
  ): Promise<ResponseType<SeedResponseOutput>> {
    const startTime = Date.now();

    try {
      logger.debug(`🌱 Starting database seeding (${environment})...`);

      const seeded = await seedDatabase(
        environment,
        logger,
        defaultLocale,
        t,
        incomplete,
      );
      if (!seeded.success) {
        return seeded;
      }

      const duration = Date.now() - startTime;
      logger.debug("✅ Database seeding completed successfully");

      return success({
        success: true,
        seedsExecuted: 1,
        collections: [],
        totalRecords: 0,
        duration,
      });
    } catch (error) {
      const parsed = parseError(error);
      logger.error("❌ Database seeding failed:", parsed);
      // `post.errors.server.title` is the definition's declared SERVER_ERROR
      // label and renders param-free there, so the cause goes in its own key.
      return fail({
        message: t("post.errors.server.detail", { error: parsed.message }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Called from route handler with data parsed from request.
   */
  static async execute(
    data: SeedRequestOutput,
    t: SeedT,
    logger: EndpointLogger,
  ): Promise<ResponseType<SeedResponseOutput>> {
    return SeedRepository.runSeed(data.environment, t, logger);
  }

  /**
   * Convenience wrapper for dev/start/build/rebuild repositories.
   */
  static async seed(
    environment: SeedEnvironment,
    logger: EndpointLogger,
  ): Promise<ResponseType<SeedResponseOutput>> {
    const { t } = scopedTranslation.scopedT(defaultLocale);
    return SeedRepository.runSeed(environment, t, logger);
  }

  static async seedAtStartup(
    revision: string | undefined,
    migrationsApplied: boolean,
    logger: EndpointLogger,
  ): Promise<void> {
    if (!revision || usesPglite()) {
      await SeedRepository.seed("prod", logger);
      return;
    }

    const { t } = scopedTranslation.scopedT(defaultLocale);
    const receiptPool = createStandardPool({
      connectionString: databaseEnv.DATABASE_URL,
      max: 2,
      applicationName: "vibe-startup-seeds",
      statementTimeoutMs: 0,
      queryTimeoutMs: 0,
    });
    try {
      await runStartupSeeds(
        drizzle(receiptPool),
        `${TEMP_DIR}/production-seed-receipt`,
        revision,
        migrationsApplied,
        logger,
        async (seedLogger, incomplete) =>
          (await SeedRepository.runSeed("prod", t, seedLogger, incomplete))
            .success,
      );
    } finally {
      await receiptPool.end();
    }
  }
}
