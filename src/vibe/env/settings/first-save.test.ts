import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, beforeEach, expect, test } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";

import { createEndpointLogger } from "../../logger/server";
import { scopedTranslation } from "./i18n";
import { SystemSettingsRepository } from "./repository";

const project = process.cwd();
let fresh = "";

beforeEach(() => {
  fresh = mkdtempSync(join(tmpdir(), "vibe-first-save-"));
  process.chdir(fresh);
});

afterEach(() => {
  process.chdir(project);
  rmSync(fresh, { recursive: true, force: true });
});

test("the first save on a fresh installation creates .env from the template", async () => {
  writeFileSync(join(fresh, ".env.example"), "# kept\nVIBE_KEPT=1\n");
  expect(await SystemSettingsRepository.checkWritable()).toBe(true);
  expect(existsSync(join(fresh, ".env"))).toBe(false);

  const saved = await SystemSettingsRepository.patchSettings(
    { PREVIEW_DB_PORT: "5999" },
    createEndpointLogger(false, defaultLocale),
    scopedTranslation.scopedT(defaultLocale).t,
  );
  expect(saved.success).toBe(true);
  const written = readFileSync(join(fresh, ".env"), "utf-8");
  expect(written).toContain("VIBE_KEPT=1");
  expect(written).toMatch(/^PREVIEW_DB_PORT="?5999"?$/m);
});
