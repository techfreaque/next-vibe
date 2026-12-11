import { afterEach, describe, expect, it } from "bun:test";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";

import { defaultLocale } from "../../../core/i18n/core/config";
import { createEndpointLogger } from "../../../logger/server";
import { runtimeEnvPlaceholder } from "../../cli/runtime/runtime-env-placeholders";
import {
  patchRuntimeEnvPlaceholders,
  replaceRuntimeEnvSentinels,
  RUNTIME_ENV_FILE_LIST,
} from "./runtime-env-patch";

function sentinel(
  key: string,
  value: string,
): { sentinel: Buffer; value: Buffer } {
  return {
    sentinel: Buffer.from(runtimeEnvPlaceholder(key), "utf8"),
    value: Buffer.from(value, "utf8"),
  };
}

describe("replaceRuntimeEnvSentinels", () => {
  const sentinels = [
    sentinel("NEXT_PUBLIC_APP_URL_EXTRA", "longer"),
    sentinel("NEXT_PUBLIC_APP_URL", "https://unbottled.ai"),
    sentinel("NEXT_PUBLIC_EMPTY", ""),
  ];

  it("returns undefined for a file without sentinels", () => {
    expect(
      replaceRuntimeEnvSentinels(Buffer.from("const a = 1;"), sentinels),
    ).toBeUndefined();
  });

  it("replaces every occurrence and keeps multibyte text intact", () => {
    const source = `const u="${runtimeEnvPlaceholder("NEXT_PUBLIC_APP_URL")}";const t="Grüße 日本";const e="${runtimeEnvPlaceholder("NEXT_PUBLIC_EMPTY")}";const v="${runtimeEnvPlaceholder("NEXT_PUBLIC_APP_URL")}"`;
    const result = replaceRuntimeEnvSentinels(Buffer.from(source), sentinels);
    expect(result?.count).toBe(3);
    expect(result?.content.toString("utf8")).toBe(
      'const u="https://unbottled.ai";const t="Grüße 日本";const e="";const v="https://unbottled.ai"',
    );
  });

  it("prefers the longest sentinel and leaves unknown keys untouched", () => {
    const unknown = runtimeEnvPlaceholder("NEXT_PUBLIC_NOT_SET");
    const source = `${runtimeEnvPlaceholder("NEXT_PUBLIC_APP_URL_EXTRA")}|${unknown}`;
    const result = replaceRuntimeEnvSentinels(Buffer.from(source), sentinels);
    expect(result?.count).toBe(1);
    expect(result?.content.toString("utf8")).toBe(`longer|${unknown}`);
  });

  it("returns undefined when only unknown sentinels are present", () => {
    const source = runtimeEnvPlaceholder("NEXT_PUBLIC_NOT_SET");
    expect(
      replaceRuntimeEnvSentinels(Buffer.from(source), sentinels),
    ).toBeUndefined();
  });
});

describe("patchRuntimeEnvPlaceholders", () => {
  const tempDirs: string[] = [];

  afterEach(() => {
    while (tempDirs.length > 0) {
      const dir = tempDirs.pop();
      if (dir) {
        rmSync(dir, { recursive: true, force: true });
      }
    }
  });

  it("patches matching js files across subdirs and skips the cache dir", async () => {
    const root = mkdtempSync(join(tmpdir(), "vibe-runtime-env-patch-"));
    tempDirs.push(root);
    mkdirSync(join(root, "static", "chunks"), { recursive: true });
    mkdirSync(join(root, "cache", "webpack"), { recursive: true });

    const envKey = "NEXT_PUBLIC_PATCH_TEST_URL";
    const sentinelToken = runtimeEnvPlaceholder(envKey);
    const previousValue = process.env[envKey];
    Object.assign(process.env, { [envKey]: "https://patched.example" });

    try {
      const patchedFile = join(root, "static", "chunks", "app.js");
      const plainFile = join(root, "static", "chunks", "plain.js");
      const cacheFile = join(root, "cache", "webpack", "cached.js");
      writeFileSync(patchedFile, `export const url="${sentinelToken}";`);
      writeFileSync(plainFile, "export const value = 42;");
      writeFileSync(cacheFile, `export const cached="${sentinelToken}";`);

      const logger = createEndpointLogger(false, defaultLocale);
      await patchRuntimeEnvPlaceholders(logger, root);

      expect(readFileSync(patchedFile, "utf8")).toBe(
        'export const url="https://patched.example";',
      );
      expect(readFileSync(plainFile, "utf8")).toBe("export const value = 42;");
      expect(readFileSync(cacheFile, "utf8")).toBe(
        `export const cached="${sentinelToken}";`,
      );
    } finally {
      if (previousValue === undefined) {
        delete process.env[envKey];
      } else {
        Object.assign(process.env, { [envKey]: previousValue });
      }
    }
  });
  it("reads only the files the build recorded when a file list exists", async () => {
    const root = mkdtempSync(join(tmpdir(), "vibe-runtime-env-patch-"));
    tempDirs.push(root);
    mkdirSync(join(root, "server", "chunks"), { recursive: true });

    const envKey = "NEXT_PUBLIC_PATCH_LIST_URL";
    const sentinelToken = runtimeEnvPlaceholder(envKey);
    const previousValue = process.env[envKey];
    Object.assign(process.env, { [envKey]: "https://listed.example" });

    try {
      const listedFile = join(root, "server", "chunks", "listed.js");
      const unlistedFile = join(root, "server", "chunks", "unlisted.js");
      const outsideDir = mkdtempSync(join(tmpdir(), "vibe-runtime-env-out-"));
      tempDirs.push(outsideDir);
      const outside = join(outsideDir, "outside.js");
      writeFileSync(listedFile, `export const url="${sentinelToken}";`);
      writeFileSync(unlistedFile, `export const url="${sentinelToken}";`);
      writeFileSync(outside, `export const url="${sentinelToken}";`);
      writeFileSync(
        join(root, RUNTIME_ENV_FILE_LIST),
        `./server/chunks/listed.js\n${relative(root, outside)}\nmissing.js\n`,
      );

      const logger = createEndpointLogger(false, defaultLocale);
      await patchRuntimeEnvPlaceholders(logger, root);

      expect(readFileSync(listedFile, "utf8")).toBe(
        'export const url="https://listed.example";',
      );
      // Not on the list: the build recorded no sentinel there.
      expect(readFileSync(unlistedFile, "utf8")).toBe(
        `export const url="${sentinelToken}";`,
      );
      // A path that leaves the build directory is ignored.
      expect(readFileSync(outside, "utf8")).toBe(
        `export const url="${sentinelToken}";`,
      );
    } finally {
      if (previousValue === undefined) {
        delete process.env[envKey];
      } else {
        Object.assign(process.env, { [envKey]: previousValue });
      }
    }
  });
});
