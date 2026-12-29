import { Glob } from "bun";
import { expect, test } from "bun:test";
import { dirname, join } from "node:path";

import {
  collectI18nReferences,
  extractTranslationKeys,
  isI18nKeyReferenced,
} from "next-vibe/tooling/vibe-deps/i18n-keys";

const EN_FILE = "/i18n/en/index.ts";
const IMPORT = /(?:from|import\()\s*["']([^"']+)["']/g;
const PLACEHOLDER = /\{\{\w+\}\}/g;
const TEMPLATE_NAME = /`([\w-]*)\$\{[^{}`]*\}([\w-]*)`/g;

/** The project file behind an import, or undefined for a package. */
function importedFile(
  importer: string,
  specifier: string,
  sources: ReadonlyMap<string, string>,
): string | undefined {
  const base = specifier.startsWith("@/")
    ? join("src", specifier.slice(2))
    : specifier.startsWith("next-vibe/")
      ? join("src/vibe", specifier.slice("next-vibe/".length))
      : join(dirname(importer), specifier);
  return ["", ".ts", ".tsx", "/index.ts", "/index.tsx"]
    .map((suffix) => `${base}${suffix}`)
    .find((file) => sources.has(file));
}

/** True when the code names the value, whole or built: `${key}Models`. */
function namesValue(code: string, name: string): boolean {
  return (
    new RegExp(`\\b${name}\\b`).test(code) ||
    [...code.matchAll(TEMPLATE_NAME)].some(
      ([, head = "", tail = ""]) =>
        head + tail !== "" && name.startsWith(head) && name.endsWith(tail),
    )
  );
}

test("Spanish translations contain plain text instead of HTML entities", async () => {
  const files = new Glob("src/**/i18n/es/index.ts");
  const offenders: string[] = [];
  for await (const file of files.scan(".")) {
    const text = await Bun.file(file).text();
    if (/&(?:amp|apos|gt|lt|nbsp|quot|#\d+|#x[\da-f]+);/i.test(text)) {
      offenders.push(file);
    }
  }
  expect(offenders).toEqual([]);
});

test("every {{placeholder}} of a used text has code that fills it", async () => {
  const sources = new Map<string, string>();
  for await (const file of new Glob("src/**/*.{ts,tsx}").scan(".")) {
    if (!file.startsWith("src/generated/") && !/\.test\.tsx?$/.test(file)) {
      sources.set(file, await Bun.file(file).text());
    }
  }
  const imports = new Map<string, string[]>();
  const importers = new Map<string, string[]>();
  for (const [file, source] of sources) {
    if (file.includes("/i18n/")) {
      continue;
    }
    const targets = [...source.matchAll(IMPORT)].flatMap(([, specifier]) => {
      const target = importedFile(file, specifier ?? "", sources);
      return target === undefined ? [] : [target];
    });
    imports.set(file, targets);
    for (const target of targets) {
      importers.set(target, [...(importers.get(target) ?? []), file]);
    }
  }

  const unfilled: string[] = [];
  for (const [file, source] of sources) {
    if (!file.endsWith(EN_FILE) || !source.includes("{{")) {
      continue;
    }
    // The feature itself, whoever imports its texts, and what those import,
    // one re-export included.
    const feature = file.slice(0, -EN_FILE.length);
    const users = [
      ...[...imports.keys()].filter((key) => key.startsWith(`${feature}/`)),
      ...(importers.get(`${feature}/i18n/index.ts`) ?? []),
    ];
    const direct = users.flatMap((user) => imports.get(user) ?? []);
    const further = direct.flatMap((user) => imports.get(user) ?? []);
    const code = [...new Set([...users, ...direct, ...further])]
      .filter((key) => imports.has(key))
      .map((key) => sources.get(key) ?? "");
    const joined = code.join("\n");
    const missing = [
      ...new Set([...source.matchAll(PLACEHOLDER)].map(([hole]) => hole)),
    ].filter((hole) => !namesValue(joined, hole.slice(2, -2)));
    if (missing.length === 0) {
      continue;
    }
    const references = collectI18nReferences(code);
    const lines = source.split("\n");
    const keys = extractTranslationKeys(source);
    keys.forEach(({ key, line }, index) => {
      const end = (keys[index + 1]?.line ?? lines.length + 1) - 1;
      const text = lines.slice(line - 1, end).join("\n");
      for (const hole of missing.filter((name) => text.includes(name))) {
        if (isI18nKeyReferenced(key, references)) {
          unfilled.push(`${file}:${line} ${key} ${hole}`);
        }
      }
    });
  }
  expect(unfilled).toEqual([]);
}, 60_000);
