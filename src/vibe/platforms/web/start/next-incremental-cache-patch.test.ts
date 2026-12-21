import { expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

import { z } from "zod";

const PATCHED_INCREMENTAL_CACHE_FILES = [
  "dist/server/lib/incremental-cache/index.js",
  "dist/esm/server/lib/incremental-cache/index.js",
  "dist/compiled/next-server/app-page.runtime.prod.js",
  "dist/compiled/next-server/app-route.runtime.prod.js",
  "dist/compiled/next-server/pages.runtime.prod.js",
  "dist/compiled/next-server/server.runtime.prod.js",
] as const;

interface IncrementalCacheInstance {
  set(
    pathname: string,
    data:
      | {
          kind: "APP_PAGE";
          html: string;
          rscData: Buffer;
          status: number;
        }
      | {
          kind: "FETCH";
          data: { headers: Record<string, string>; body: string; url: string };
          revalidate: number;
        },
    ctx:
      | {
          fetchCache: false;
          route: { kind: "APP_PAGE"; sourceRoute: string };
          isFallback: boolean;
          isRoutePPREnabled: boolean;
        }
      | {
          fetchCache: true;
          fetchUrl: string;
          fetchIdx: number;
          tags: string[];
        },
  ): Promise<void>;
}

interface IncrementalCacheModule {
  IncrementalCache: new (args: {
    dev: boolean;
    requestHeaders: Record<string, string>;
    flushToDisk: boolean;
    minimalMode: boolean;
    serverDistDir: string;
    previewProps: {
      previewModeId: string;
      previewModeSigningKey: string;
      previewModeEncryptionKey: string;
    };
    prerenderManifest: {
      version: number;
      routes: Record<string, never>;
      dynamicRoutes: Record<string, never>;
      notFoundRoutes: string[];
      preview: {
        previewModeId: string;
        previewModeSigningKey: string;
        previewModeEncryptionKey: string;
      };
    };
    CurCacheHandler: new () => {
      set: () => Promise<void>;
    };
  }) => IncrementalCacheInstance;
}

const IncrementalCacheModuleSchema = z.custom<IncrementalCacheModule>(
  (val) =>
    typeof val === "object" &&
    val !== null &&
    "IncrementalCache" in val &&
    typeof Reflect.get(val, "IncrementalCache") === "function",
);

it("keeps IncrementalCache.set from stringifying non-fetchCache ISR entries in all Next.js runtimes", () => {
  const requireFromHere = createRequire(import.meta.url);
  const nextRoot = dirname(requireFromHere.resolve("next/package.json"));

  for (const relativePath of PATCHED_INCREMENTAL_CACHE_FILES) {
    const content = readFileSync(join(nextRoot, relativePath), "utf8");
    expect(content).toContain("items over 2MB can not be cached");
    expect(content).not.toMatch(
      /const itemSize = JSON\.stringify\(data\)\.length;\s*if \(ctx\.fetchCache/,
    );
    expect(content).not.toMatch(
      /let [a-zA-Z_$][\w$]*=JSON\.stringify\(t\)\.length;if\(r\.fetchCache&&/,
    );
  }
});

it("skips JSON.stringify on APP_PAGE cache writes while keeping the 2MB fetchCache guard", async () => {
  const requireFromHere = createRequire(import.meta.url);
  const parsed = IncrementalCacheModuleSchema.parse(
    requireFromHere("next/dist/server/lib/incremental-cache"),
  );

  let handlerSetCalls = 0;
  class StubCacheHandler {
    async set(): Promise<void> {
      handlerSetCalls += 1;
    }
  }

  const cache = new parsed.IncrementalCache({
    dev: false,
    requestHeaders: {},
    flushToDisk: false,
    minimalMode: false,
    serverDistDir: "/tmp",
    previewProps: {
      previewModeId: "id",
      previewModeSigningKey: "key",
      previewModeEncryptionKey: "enc",
    },
    prerenderManifest: {
      version: 4,
      routes: {},
      dynamicRoutes: {},
      notFoundRoutes: [],
      preview: {
        previewModeId: "id",
        previewModeSigningKey: "key",
        previewModeEncryptionKey: "enc",
      },
    },
    CurCacheHandler: StubCacheHandler,
  });

  const rscBuffer = Buffer.from("rsc-flight-payload");
  let stringified = false;
  Object.defineProperty(rscBuffer, "toJSON", {
    value: () => {
      stringified = true;
      throw new Error("APP_PAGE write must not call JSON.stringify");
    },
  });

  await cache.set(
    "/en-GLOBAL/models/changelog",
    {
      kind: "APP_PAGE",
      html: "<html>ok</html>",
      rscData: rscBuffer,
      status: 200,
    },
    {
      fetchCache: false,
      route: { kind: "APP_PAGE", sourceRoute: "/[locale]/models/changelog" },
      isFallback: false,
      isRoutePPREnabled: false,
    },
  );

  expect(stringified).toBe(false);
  expect(handlerSetCalls).toBe(1);

  const originalWarn = console.warn;
  const warnings: string[] = [];
  console.warn = (...args: string[]): void => {
    warnings.push(args.join(" "));
  };
  // Passing a stub CurCacheHandler sets hasCustomCacheHandler=true; flip it to
  // false to exercise the default FileSystemCache 2MB fetchCache guard.
  Object.defineProperty(cache, "hasCustomCacheHandler", { value: false });
  try {
    await cache.set(
      "oversized-fetch-entry",
      {
        kind: "FETCH",
        data: {
          headers: {},
          body: "x".repeat(2 * 1024 * 1024 + 1024),
          url: "https://example.com/large",
        },
        revalidate: 3600,
      },
      {
        fetchCache: true,
        fetchUrl: "https://example.com/large",
        fetchIdx: 0,
        tags: [],
      },
    );
  } finally {
    console.warn = originalWarn;
  }

  expect(handlerSetCalls).toBe(1);
  expect(
    warnings.some((w) => w.includes("items over 2MB can not be cached")),
  ).toBe(true);
});
