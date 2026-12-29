import { getAllSeedModuleNames, getSeedModule } from "@/generated/seeds/index";

import { coreEnv } from "../../core/env";
import type { CountryLanguage } from "../../core/i18n/core/config";
import type { ResponseType } from "../../core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "../../core/route/response.schema";
import { parseError } from "../../core/utils/parse-error";
import { Environment } from "../../env/env-util";
import { formatDatabase, formatDuration } from "../../logger/formatters";
import type { EndpointLogger } from "../../logger/types";
import { scopedTranslation, type SeedT } from "./i18n";

type SeedFn = (
  logger: EndpointLogger,
  locale: CountryLanguage,
) => Promise<void> | void;
export interface EnvironmentSeeds {
  dev?: SeedFn;
  test?: SeedFn;
  prod?: SeedFn;
  priority?: number; // Higher number = higher priority (runs first)
}
export type SeedEnvironment = Exclude<keyof EnvironmentSeeds, "priority">;

// Registry for all seed functions
const seedRegistry: Record<string, EnvironmentSeeds> = {};

/**
 * Load all seed modules using the generated index
 */
async function loadSeedModules(
  logger: EndpointLogger,
  incomplete?: () => void,
): Promise<void> {
  const moduleNames = getAllSeedModuleNames();

  // Load each seed module dynamically
  for (const moduleName of moduleNames) {
    try {
      const seedModule = await getSeedModule(moduleName);

      if (seedModule) {
        // Register the seed module
        seedRegistry[moduleName] = seedModule;
      } else {
        incomplete?.();
        logger.warn(`⚠️  Seed module ${moduleName} returned null`);
      }
    } catch (error) {
      incomplete?.();
      logger.warn(
        `⚠️  Seed module ${moduleName} skipped (missing config):`,
        parseError(error),
      );
    }
  }

  logger.debug(`Loaded ${Object.keys(seedRegistry).length} seed modules`);
}

/**
 * Run all registered seed functions for the specified environment
 */
async function runSeeds(
  environment: SeedEnvironment,
  logger: EndpointLogger,
  locale: CountryLanguage,
  incomplete?: () => void,
): Promise<void> {
  const startTime = Date.now();

  // Load seed modules from generated index
  await loadSeedModules(logger, incomplete);

  // Sort modules by priority (higher priority runs first)
  const sortedModules = Object.entries(seedRegistry).toSorted(
    ([, a], [, b]) => (b.priority ?? 0) - (a.priority ?? 0),
  );

  const seedResults: { success: string[]; failed: string[] } = {
    success: [],
    failed: [],
  };

  for (const [moduleId, seeds] of sortedModules) {
    const seedFn = seeds[environment];
    if (seedFn) {
      if (typeof seedFn === "function") {
        try {
          await seedFn(logger, locale);
          seedResults.success.push(moduleId);
        } catch (error) {
          logger.error(`Error seeding ${moduleId}:`, parseError(error));
          seedResults.failed.push(moduleId);
          // Re-throw to propagate seeding errors to the main process
          // eslint-disable-next-line restricted/restricted-syntax -- Seed infrastructure needs to propagate errors
          throw error;
        }
      } else {
        incomplete?.();
        logger.warn(`No seed function found for ${moduleId}`);
      }
    }
  }

  const duration = Date.now() - startTime;
  logger.info(
    formatDatabase(
      `${environment} seeds: ${seedResults.success.length} modules in ${formatDuration(duration)}`,
      "🌱",
    ),
  );
}

/**
 * Main seed execution function
 */
export async function seedDatabase(
  environment: SeedEnvironment = "dev",
  logger: EndpointLogger,
  locale: CountryLanguage,
  t?: SeedT,
  incomplete?: () => void,
): Promise<ResponseType<void>> {
  if (coreEnv.NODE_ENV === Environment.PRODUCTION && environment !== "prod") {
    logger.warn("Development and test seeds are disabled in production", {
      environment,
    });
    const translate = t ?? scopedTranslation.scopedT(locale).t;
    return fail({
      message: translate("post.errors.forbidden.description"),
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
  }

  try {
    await runSeeds(environment, logger, locale, incomplete);
    return success(undefined);
  } catch (error) {
    logger.error("❌ Error seeding database:", parseError(error));
    // Don't call process.exit here - let the caller handle the error
    // eslint-disable-next-line restricted/restricted-syntax -- Seed infrastructure needs to propagate errors
    throw error;
  }
  // Don't close database here - it needs to stay open for the application
}
