/**
 * Unit tests for deterministic secretless skill embedding generation.
 */

import { describe, expect, it } from "bun:test";
import { createHash } from "node:crypto";
import { join } from "node:path";

import type { GeneratorContext } from "next-vibe/core/generators/shared/shared-inputs";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  buildSkillEmbeddingFile,
  extractHash,
  generateEmbeddingIndex,
  generateSkillEmbeddings,
  REGENERATE_EMBEDDINGS_ENV,
  shouldRegenerateEmbeddings,
  type SkillEntry,
} from "./generator";

function stubHash(path: string, content: string): string {
  return createHash("sha256").update(`${path}:${content}`).digest("hex");
}

function makeStubContext(): {
  ctx: GeneratorContext;
  warnings: string[];
  debugs: string[];
} {
  const warnings: string[] = [];
  const debugs: string[] = [];
  const base = createEndpointLogger(false, "en-US");
  const logger: ReturnType<typeof createEndpointLogger> = {
    ...base,
    warn: (message: string): void => {
      warnings.push(message);
    },
    debug: (message: string): void => {
      debugs.push(message);
    },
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
  return { ctx, warnings, debugs };
}

describe("skills embedding generator", () => {
  const root = "/fake/repo";
  const skills: SkillEntry[] = [
    {
      exportName: "theaSkill",
      skillId: "thea",
      absPath: join(
        root,
        "src",
        "vibe",
        "agent",
        "skills",
        "default-skills",
        "thea",
        "skill.ts",
      ),
      isCompanion: true,
      systemPrompt: "You are Thea.",
    },
    {
      exportName: "vibeCoderSkill",
      skillId: "vibe-coder",
      absPath: join(
        root,
        "src",
        "vibe",
        "agent",
        "skills",
        "default-skills",
        "vibe-coder",
        "skill.ts",
      ),
      isCompanion: false,
      systemPrompt: "Updated vibe coder instructions.",
    },
  ];

  it("requires explicit VIBE_REGENERATE_EMBEDDINGS=true opt-in", () => {
    expect(shouldRegenerateEmbeddings({})).toBe(false);
    expect(
      shouldRegenerateEmbeddings({
        OPENROUTER_API_KEY: "sk-or-test",
      }),
    ).toBe(false);
    expect(
      shouldRegenerateEmbeddings({
        [REGENERATE_EMBEDDINGS_ENV]: "false",
      }),
    ).toBe(false);
    expect(
      shouldRegenerateEmbeddings({
        [REGENERATE_EMBEDDINGS_ENV]: "true",
      }),
    ).toBe(true);
  });

  it("never calls the embedding API, mutates files, or warns by default even when OPENROUTER_API_KEY is set", async () => {
    const { ctx, warnings } = makeStubContext();
    const theaEmbFile = skills[0]!.absPath.replace(
      /skill\.ts$/,
      "skill.embedding.ts",
    );
    const vibeEmbFile = skills[1]!.absPath.replace(
      /skill\.ts$/,
      "skill.embedding.ts",
    );
    const theaHash = stubHash(
      "/skills/default/thea.md",
      "# thea\n\nYou are Thea.",
    );

    const files = new Map<string, string>([
      [
        theaEmbFile,
        buildSkillEmbeddingFile("thea", theaHash, "[0.1,0.2]", theaEmbFile),
      ],
      [
        vibeEmbFile,
        buildSkillEmbeddingFile(
          "vibe-coder",
          "0000000000000000",
          "[0.3,0.4]",
          vibeEmbFile,
        ),
      ],
    ]);
    const written = new Map<string, string>();
    let embedCalls = 0;

    // Secretless run
    const secretless = await generateSkillEmbeddings(ctx, skills, {
      env: {},
      readFile: (path) => files.get(path) ?? "",
      writeFile: (path, content) => {
        written.set(path, content);
      },
      computeHash: stubHash,
      embedText: async () => {
        embedCalls++;
        return [0.9, 0.8];
      },
    });

    // Run with OPENROUTER_API_KEY present in env, but no opt-in flag
    const withKey = await generateSkillEmbeddings(ctx, skills, {
      env: { OPENROUTER_API_KEY: "sk-or-live-key" },
      readFile: (path) => files.get(path) ?? "",
      writeFile: (path, content) => {
        written.set(path, content);
      },
      computeHash: stubHash,
      embedText: async () => {
        embedCalls++;
        return [0.9, 0.8];
      },
    });

    expect(secretless).toEqual({
      total: 2,
      generated: 0,
      cached: 1,
      pending: 1,
    });
    expect(withKey).toEqual(secretless);
    expect(embedCalls).toBe(0);
    expect(written.size).toBe(0);
    expect(warnings).toHaveLength(0);
  });

  it("refreshes only hash-mismatched skills when VIBE_REGENERATE_EMBEDDINGS=true", async () => {
    const { ctx, warnings } = makeStubContext();
    const theaEmbFile = skills[0]!.absPath.replace(
      /skill\.ts$/,
      "skill.embedding.ts",
    );
    const vibeEmbFile = skills[1]!.absPath.replace(
      /skill\.ts$/,
      "skill.embedding.ts",
    );
    const theaHash = stubHash(
      "/skills/default/thea.md",
      "# thea\n\nYou are Thea.",
    );
    const expectedVibeHash = stubHash(
      "/skills/default/vibe-coder.md",
      "# vibe-coder\n\nUpdated vibe coder instructions.",
    );

    const files = new Map<string, string>([
      [
        theaEmbFile,
        buildSkillEmbeddingFile("thea", theaHash, "[0.1,0.2]", theaEmbFile),
      ],
      [
        vibeEmbFile,
        buildSkillEmbeddingFile(
          "vibe-coder",
          "0000000000000000",
          "[0.3,0.4]",
          vibeEmbFile,
        ),
      ],
    ]);
    const written = new Map<string, string>();
    const embeddedTexts: string[] = [];

    const result = await generateSkillEmbeddings(ctx, skills, {
      env: { [REGENERATE_EMBEDDINGS_ENV]: "true" },
      readFile: (path) => files.get(path) ?? "",
      writeFile: (path, content) => {
        written.set(path, content);
      },
      computeHash: stubHash,
      embedText: async (text) => {
        embeddedTexts.push(text);
        return [0.5, -0.25];
      },
    });

    expect(result).toEqual({
      total: 2,
      generated: 1,
      cached: 1,
      pending: 0,
    });
    expect(warnings).toHaveLength(0);
    expect(embeddedTexts).toHaveLength(1);
    expect(embeddedTexts[0]).toContain("Updated vibe coder instructions.");
    expect(written.has(theaEmbFile)).toBe(false);
    expect(written.has(vibeEmbFile)).toBe(true);
    expect(extractHash(written.get(vibeEmbFile) ?? "")).toBe(expectedVibeHash);
    expect(written.get(vibeEmbFile)).toContain("embedding: [0.5,-0.25]");
  });

  it("emits undefined instead of a broken import when a skill has no skill.embedding.ts on disk", () => {
    const theaEmbFile = skills[0]!.absPath.replace(
      /skill\.ts$/,
      "skill.embedding.ts",
    );

    const output = generateEmbeddingIndex(skills, {
      cwd: root,
      fileExists: (path) => path === theaEmbFile,
    });

    expect(output).toContain("import { embedding as theaSkillEmbedding }");
    expect(output).not.toContain("vibeCoderSkillEmbedding");
    expect(output).toContain("  theaSkillEmbedding,\n  undefined,");
  });
});
