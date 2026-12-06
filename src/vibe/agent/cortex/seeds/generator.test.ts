/**
 * Unit tests for deterministic secretless cortex seed embedding generation.
 */

import { describe, expect, it } from "bun:test";
import { createHash } from "node:crypto";
import { join } from "node:path";

import type { GeneratorContext } from "next-vibe/core/generators/shared/shared-inputs";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  buildDynamicEmbeddingsFile,
  generateCortexSeedEmbeddings,
  parseDynamicEmbeddings,
  REGENERATE_EMBEDDINGS_ENV,
} from "./generator";
import type { CortexSeedItem } from "./types";

function stubHash(path: string, content: string): string {
  return createHash("sha256").update(`${path}:${content}`).digest("hex");
}

function makeStubContext(): {
  ctx: GeneratorContext;
  warnings: string[];
} {
  const warnings: string[] = [];
  const base = createEndpointLogger(false, "en-US");
  const logger: ReturnType<typeof createEndpointLogger> = {
    ...base,
    warn: (message: string): void => {
      warnings.push(message);
    },
    debug: (): void => undefined,
  };
  const ctx: GeneratorContext = {
    logger,
    files: {
      definition: [],
      route: [],
      routeClient: [],
      task: [],
      taskRunner: [],
      seed: [],
      skill: [],
      email: [],
      promptFragment: [],
      category: [],
      graphSeed: [],
    },
    computed: {
      definitionModules: new Map(),
    },
    force: true,
    isWatcherRun: false,
  };
  return { ctx, warnings };
}

describe("cortex seeds embedding generator", () => {
  const seedsDir = "/fake/repo/src/vibe/agent/cortex/seeds";
  const dynamicFile = join(seedsDir, "dynamic.embedding.ts");
  const seeds: CortexSeedItem[] = [
    {
      id: "memory-identity-name",
      path: "/memories/identity/name.md",
      content: "# Name",
      seedOnlyNew: true,
    },
    {
      id: "memory-identity-role",
      path: "/memories/identity/role.md",
      content: "# Role (edited)",
      seedOnlyNew: true,
    },
  ];

  it("parses Prettier-wrapped dynamic.embedding.ts entries cleanly", () => {
    const wrapped = `import type { CortexSeedEmbedding } from "./types";

export const dynamicEmbeddings: (CortexSeedEmbedding & { id: string })[] = [
  {
    id: "memory-identity-name",
    path: "/memories/identity/name.md",
    embeddingHash:
      "54cbf166de3c0d464613aaa4d64d441aad5cf6454030c8b29f2c2de497293eae",
    // prettier-ignore
    embedding: [0.1,-0.2],
  },
];
`;
    const parsed = parseDynamicEmbeddings(wrapped);
    expect(parsed.size).toBe(1);
    expect(parsed.get("memory-identity-name")).toEqual({
      id: "memory-identity-name",
      path: "/memories/identity/name.md",
      hash: "54cbf166de3c0d464613aaa4d64d441aad5cf6454030c8b29f2c2de497293eae",
      embedding: "[0.1,-0.2]",
    });
  });

  it("never calls the embedding API, mutates files, or warns by default even when OPENROUTER_API_KEY is set", async () => {
    const { ctx, warnings } = makeStubContext();
    const nameHash = stubHash(seeds[0]!.path, seeds[0]!.content);
    const existingDynamic = buildDynamicEmbeddingsFile([
      {
        id: "memory-identity-name",
        path: "/memories/identity/name.md",
        hash: nameHash,
        embedding: "[0.1,0.2]",
      },
      {
        id: "memory-identity-role",
        path: "/memories/identity/role.md",
        hash: "0000000000000000",
        embedding: "[0.3,0.4]",
      },
    ]);

    const written = new Map<string, string>();
    let embedCalls = 0;

    const secretless = await generateCortexSeedEmbeddings(ctx, {
      env: {},
      seedsDir,
      seeds,
      seedFiles: [],
      readFile: (path) => (path === dynamicFile ? existingDynamic : ""),
      writeFile: (path, content) => {
        written.set(path, content);
      },
      computeHash: stubHash,
      embedText: async () => {
        embedCalls++;
        return [0.9, 0.8];
      },
    });

    const withKey = await generateCortexSeedEmbeddings(ctx, {
      env: { OPENROUTER_API_KEY: "sk-or-live-key" },
      seedsDir,
      seeds,
      seedFiles: [],
      readFile: (path) => (path === dynamicFile ? existingDynamic : ""),
      writeFile: (path, content) => {
        written.set(path, content);
      },
      computeHash: stubHash,
      embedText: async () => {
        embedCalls++;
        return [0.9, 0.8];
      },
    });

    expect(secretless.counts).toEqual({
      seeds: 2,
      embedded: 0,
      cached: 1,
      pending: 1,
    });
    expect(withKey.counts).toEqual(secretless.counts);
    expect(embedCalls).toBe(0);
    expect(written.size).toBe(0);
    expect(warnings).toHaveLength(0);
  });

  it("preserves unchanged dynamic entries when refreshing a single stale seed under VIBE_REGENERATE_EMBEDDINGS=true", async () => {
    const { ctx, warnings } = makeStubContext();
    const nameHash = stubHash(seeds[0]!.path, seeds[0]!.content);
    const updatedRoleHash = stubHash(seeds[1]!.path, seeds[1]!.content);
    const existingDynamic = buildDynamicEmbeddingsFile([
      {
        id: "memory-identity-name",
        path: "/memories/identity/name.md",
        hash: nameHash,
        embedding: "[0.1,0.2]",
      },
      {
        id: "memory-identity-role",
        path: "/memories/identity/role.md",
        hash: "0000000000000000",
        embedding: "[0.3,0.4]",
      },
    ]);

    const written = new Map<string, string>();
    const embeddedTexts: string[] = [];

    const result = await generateCortexSeedEmbeddings(ctx, {
      env: { [REGENERATE_EMBEDDINGS_ENV]: "true" },
      seedsDir,
      seeds,
      seedFiles: [],
      readFile: (path) => (path === dynamicFile ? existingDynamic : ""),
      writeFile: (path, content) => {
        written.set(path, content);
      },
      computeHash: stubHash,
      embedText: async (text) => {
        embeddedTexts.push(text);
        return [0.75, -0.5];
      },
    });

    expect(result.counts).toEqual({
      seeds: 2,
      embedded: 1,
      cached: 1,
      pending: 0,
    });
    expect(warnings).toHaveLength(0);
    expect(embeddedTexts).toHaveLength(1);
    expect(embeddedTexts[0]).toContain("# Role (edited)");

    const updatedContent = written.get(dynamicFile) ?? "";
    const parsed = parseDynamicEmbeddings(updatedContent);
    expect(parsed.size).toBe(2);
    expect(parsed.get("memory-identity-name")).toEqual({
      id: "memory-identity-name",
      path: "/memories/identity/name.md",
      hash: nameHash,
      embedding: "[0.1,0.2]",
    });
    expect(parsed.get("memory-identity-role")).toEqual({
      id: "memory-identity-role",
      path: "/memories/identity/role.md",
      hash: updatedRoleHash,
      embedding: "[0.75,-0.5]",
    });
  });
});
