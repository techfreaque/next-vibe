import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

interface RegistryChunkGroupLoader {
  groupRegistryImports: (source: string) => string;
}

const { groupRegistryImports }: RegistryChunkGroupLoader = createRequire(
  import.meta.url,
)("./registry-chunk-group-loader.cjs");

const generatedDir = join(import.meta.dir, "../../../generated");
const registries = [
  "routes/handlers.ts",
  "routes/handlers-dev.ts",
  "endpoints/endpoint.ts",
  "endpoints/endpoint-dev.ts",
];

const CHUNK_NAME = /\/\* webpackChunkName: "[^"]+" \*\/ /g;
const IMPORT_SPECIFIER = /import\(\s*(?:\/\*[^*]*\*\/\s*)*"([^"]+)"\s*\)/g;

function specifiers(source: string): string[] {
  return [...source.matchAll(IMPORT_SPECIFIER)].map((match) => match[1] ?? "");
}

describe("registry chunk group loader", () => {
  test("names route and definition imports by domain", () => {
    const source = [
      'await import("@/payment/invoice/create/route")',
      'await import(\n  "@/vibe/agent/chat/threads/definition"\n)',
      'await import("@/[...notFound]/route")',
    ].join("\n");
    expect(groupRegistryImports(source)).toBe(
      [
        'await import(/* webpackChunkName: "vibe-registry-payment" */ "@/payment/invoice/create/route")',
        'await import(/* webpackChunkName: "vibe-registry-vibe-agent" */ "@/vibe/agent/chat/threads/definition")',
        'await import(/* webpackChunkName: "vibe-registry-_notFound_" */ "@/[...notFound]/route")',
      ].join("\n"),
    );
  });

  test("leaves bundle-ignored, relative and other imports alone", () => {
    const source = [
      'await import(\n  /* webpackIgnore: true */ /* turbopackIgnore: true */ "@/vibe/platforms/web/build/route"\n)',
      'await import("./handlers-dev")',
      'await import("@/payment/invoice/create/repository")',
      'await import("@/payment/route-x/widget")',
    ].join("\n");
    expect(groupRegistryImports(source)).toBe(source);
  });

  for (const registry of registries) {
    test(`${registry}: same imports, only chunk names added`, () => {
      const source = readFileSync(join(generatedDir, registry), "utf8");
      const grouped = groupRegistryImports(source);
      // Reach is unchanged: every import specifier survives in order.
      expect(specifiers(grouped)).toEqual(specifiers(source));
      // Nothing but the magic comments changed.
      expect(grouped.replace(CHUNK_NAME, "")).toBe(
        source.replaceAll(/import\(\s*("@\/[^"]+")\s*\)/g, "import($1)"),
      );
      // Every literal route/definition import got a domain group.
      const named = grouped.match(CHUNK_NAME)?.length ?? 0;
      const literal = [
        ...source.matchAll(/import\(\s*"@\/[^"]+\/(?:route|definition)"\s*\)/g),
      ].length;
      expect(named).toBe(literal);
      expect(named).toBeGreaterThan(500);
    });
  }
});
