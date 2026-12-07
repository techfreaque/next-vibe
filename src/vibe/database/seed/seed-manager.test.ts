import { afterEach, beforeEach, describe, expect, mock, test } from "bun:test";

import { coreEnv } from "../../core/env";
import { defaultLocale } from "../../core/i18n/core/config";
import { ErrorResponseTypes } from "../../core/route/response.schema";
import { Environment } from "../../env/env-util";
import { createEndpointLogger } from "../../logger/server";
import { scopedTranslation } from "./i18n";
import { SeedRepository } from "./repository";
import { seedDatabase } from "./seed-manager";

const seeds = { dev: mock(() => {}), test: mock(() => {}), prod: mock(() => {}) };
const listSeedModules = mock(() => ["seed-fixture"]);
const loadSeedModule = mock(() => Promise.resolve(seeds));

mock.module("@/generated/seeds/index", () => ({
  getAllSeedModuleNames: listSeedModules,
  getSeedModule: loadSeedModule,
}));

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const originalEnvironment = coreEnv.NODE_ENV;

beforeEach(() => {
  listSeedModules.mockClear();
  loadSeedModule.mockClear();
  seeds.dev.mockClear();
  seeds.test.mockClear();
  seeds.prod.mockClear();
});

afterEach(() => {
  coreEnv.NODE_ENV = originalEnvironment;
});

describe("database seed runtime guard", () => {
  test("rejects dev and test seeds in production before loading any module", async () => {
    coreEnv.NODE_ENV = Environment.PRODUCTION;

    for (const result of [
      await seedDatabase("dev", logger, defaultLocale),
      await seedDatabase("test", logger, defaultLocale),
      await SeedRepository.execute({ environment: "dev" }, t, logger),
      await SeedRepository.seed("test", logger),
    ]) {
      expect(result).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    expect(listSeedModules).not.toHaveBeenCalled();
    expect(loadSeedModule).not.toHaveBeenCalled();
    expect(seeds.dev).not.toHaveBeenCalled();
    expect(seeds.test).not.toHaveBeenCalled();
    expect(seeds.prod).not.toHaveBeenCalled();
  });

  test("seeds only production modules in a production runtime", async () => {
    coreEnv.NODE_ENV = Environment.PRODUCTION;

    expect((await seedDatabase("prod", logger, defaultLocale)).success).toBe(
      true,
    );
    expect(seeds.prod).toHaveBeenCalledTimes(1);
    expect(seeds.dev).not.toHaveBeenCalled();
    expect(seeds.test).not.toHaveBeenCalled();
  });

  test("keeps dev and test seed selection in their respective runtimes", async () => {
    coreEnv.NODE_ENV = Environment.DEVELOPMENT;
    expect((await SeedRepository.seed("dev", logger)).success).toBe(true);

    coreEnv.NODE_ENV = Environment.TEST;
    expect((await SeedRepository.seed("test", logger)).success).toBe(true);

    expect(seeds.dev).toHaveBeenCalledTimes(1);
    expect(seeds.test).toHaveBeenCalledTimes(1);
    expect(seeds.prod).not.toHaveBeenCalled();
  });
});
