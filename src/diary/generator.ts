/**
 * Diary days generator (`vibe gen`).
 *
 * Every folder src/diary/entries/<date>/ is one day of the diary. This writes
 * the list of them, newest first, so that adding a day is adding a folder.
 */

import "server-only";

import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

import type {
  GeneratorDefinition,
  GeneratorResult,
} from "next-vibe/core/generators/shared/shared-inputs";
import {
  generateFileHeader,
  writeGeneratedFile,
} from "next-vibe/core/generators/shared/utils";

import { GENERATED_DIR, getProjectRoot } from "@/env/paths";

const OUTPUT_FILE = `${GENERATED_DIR}/diary/days.ts`;
const ENTRIES_DIR = "src/diary/entries";

function textFile(root: string, date: string): string {
  return join(root, ENTRIES_DIR, date, "i18n", "index.ts");
}

function listDays(root: string): string[] {
  const dir = join(root, ENTRIES_DIR);
  if (!existsSync(dir)) {
    return [];
  }
  return readdirSync(dir)
    .filter(
      (name) =>
        /^\d{4}-\d{2}-\d{2}$/.test(name) && existsSync(textFile(root, name)),
    )
    .toSorted()
    .toReversed();
}

function importName(date: string): string {
  return `day${date.replaceAll("-", "")}`;
}

function renderDays(days: readonly string[]): string {
  return [
    generateFileHeader(
      "Diary Days",
      "diary-days generator (src/diary/generator.ts)",
      { command: "vibe gen", source: `${ENTRIES_DIR}/*`, days: days.length },
    ),
    ``,
    ...days.map(
      (date) =>
        `import { scopedTranslation as ${importName(date)} } from "@/diary/entries/${date}/i18n";`,
    ),
    ``,
    `/** Every day of the diary, newest first. */`,
    `export const DIARY_DAYS = [`,
    ...days.map(
      (date) =>
        `  { date: "${date}", scopedTranslation: ${importName(date)} },`,
    ),
    `] as const;`,
    ``,
  ].join("\n");
}

export const generator: GeneratorDefinition = {
  key: "diary-days",
  phase: "default",
  needs: {},
  cacheKey: "diary-days",
  output: OUTPUT_FILE,
  findInputs() {
    const root = getProjectRoot();
    return [
      join(root, "src/diary/generator.ts"),
      ...listDays(root).map((date) => textFile(root, date)),
    ];
  },
  async generate(): Promise<GeneratorResult> {
    const root = getProjectRoot();
    const days = listDays(root);
    await writeGeneratedFile(join(root, OUTPUT_FILE), renderDays(days));
    return {
      summary: `diary days (${days.length})`,
      counts: { days: days.length },
    };
  },
};
