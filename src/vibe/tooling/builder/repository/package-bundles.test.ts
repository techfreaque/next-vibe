import "server-only";

import { mkdtemp, rm } from "node:fs/promises";
import { basename, join, relative } from "node:path";

import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import { TEMP_DIR } from "next-vibe/working-paths";

import config from "../../../../../build.config";
import { scopedTranslation } from "../i18n";
import { bunCompiler } from "./bun-compiler";
import { ROOT_DIR } from "./constants";

// The image build compiles these after the twenty minutes of the Next.js build.
describe("the bundles of the npm package and the embed script", () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  let directory = "";

  beforeAll(async () => {
    directory = await mkdtemp(join(ROOT_DIR, TEMP_DIR, "package-bundles-"));
  });
  afterAll(() => rm(directory, { recursive: true, force: true }));

  for (const file of (config.filesToCompile ?? []).filter(
    ({ disabled }) => !disabled,
  )) {
    test(`${basename(file.output)} compiles`, async () => {
      const output = relative(ROOT_DIR, join(directory, basename(file.output)));
      const result = await bunCompiler.compileFile(
        { ...file, output },
        [],
        [],
        logger,
        t,
      );
      expect(result.success ? "" : result.message).toBe("");
    }, 60_000);
  }
});
