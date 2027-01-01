import { expect, test } from "bun:test";

import type { TransformResult } from "vite";

import { withSmallSourceMap } from "./dev-source-maps";

const result: TransformResult = {
  code: "export const a = 1;",
  etag: 'W/"13-abc"',
  map: {
    version: 3,
    file: "a.ts",
    names: [],
    sources: ["a.ts"],
    sourcesContent: ["export const a: number = 1;"],
    mappings: "AAAA",
    toString: () => "",
    toUrl: () => "",
  },
};

test("keeps the line numbers of our own files without their source", () => {
  const small = withSmallSourceMap("/src/a.ts", result);
  expect(JSON.stringify(small.map)).not.toContain("number");
  expect(small.map?.mappings).toBe("AAAA");
  expect(small.etag).toBe('W/"13-abc-s"');
  expect(small.code).toBe(result.code);
});

test("leaves libraries without a map", () => {
  for (const url of [
    "/node_modules/x/index.js?v=1",
    "/.tmp/tanstack/vite-3000/deps/react.js?v=1",
  ]) {
    expect(withSmallSourceMap(url, result).map).toEqual({ mappings: "" });
  }
});
