import { describe, expect, it } from "bun:test";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import {
  type GeneratorEntry,
  GENERATORS_REGISTRY,
} from "@/generated/generators/index";

import { generator as envGenerator } from "../../../env/generator/generator";
import { createEndpointLogger } from "../../../logger/server";
import { generator as remoteCapabilitiesGenerator } from "../../../remote-connection/generator";
import { defaultLocale } from "../../i18n/core/config";
import { GeneratorRunner } from "../repository";
import { readGenState, writeGenState } from "./gen-cache";
import { type OrderableGenerator, planGeneratorExecution } from "./order";
import type {
  GeneratorContext,
  GeneratorInputIndex,
  GeneratorResult,
} from "./shared-inputs";

function makeOrderable(
  overrides: Partial<OrderableGenerator> & { key: string },
): OrderableGenerator {
  return {
    phase: "default",
    needs: {},
    ...overrides,
  };
}

function makeEntry(
  overrides: Partial<GeneratorEntry> & {
    key: string;
    run: (ctx: GeneratorContext) => Promise<GeneratorResult>;
  },
): GeneratorEntry {
  return {
    phase: "default",
    needs: {},
    cacheKey: null,
    findInputs: () => [],
    generate: overrides.run,
    enabled: true,
    ...overrides,
  };
}

describe("planGeneratorExecution", () => {
  it("schedules pre-def generators before def-scan and default waves", () => {
    const result = planGeneratorExecution([
      makeOrderable({
        key: "remote-capabilities",
        phase: "default",
        needs: { definitionModules: true },
        dependsOn: ["env"],
      }),
      makeOrderable({
        key: "endpoint-framework",
        phase: "def-scan",
        needs: { definitionModules: true },
      }),
      makeOrderable({ key: "env", phase: "pre-def" }),
      makeOrderable({ key: "tasks", phase: "default" }),
    ]);

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    expect(result.plan.preDefWaves.map((w) => w.map((g) => g.key))).toEqual([
      ["env"],
    ]);
    expect(result.plan.defScan.map((g) => g.key)).toEqual([
      "endpoint-framework",
    ]);
    expect(result.plan.defaultWaves.map((w) => w.map((g) => g.key))).toEqual([
      ["remote-capabilities", "tasks"],
    ]);
    expect(result.plan.ordered.map((g) => g.key)).toEqual([
      "env",
      "endpoint-framework",
      "remote-capabilities",
      "tasks",
    ]);
  });

  it("promotes a definition-free default dependency into preDefWaves before definitionModules load", () => {
    const result = planGeneratorExecution([
      makeOrderable({
        key: "consumer",
        phase: "default",
        needs: { definitionModules: true },
        dependsOn: ["producer"],
      }),
      makeOrderable({ key: "producer", phase: "default" }),
    ]);

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    expect(result.plan.preDefWaves.map((w) => w.map((g) => g.key))).toEqual([
      ["producer"],
    ]);
    expect(result.plan.defaultWaves.map((w) => w.map((g) => g.key))).toEqual([
      ["consumer"],
    ]);
  });

  it("splits multi-step default dependencies into sequential waves and preserves diamond parallelism", () => {
    const result = planGeneratorExecution([
      makeOrderable({
        key: "root",
        phase: "default",
        needs: { definitionModules: true },
      }),
      makeOrderable({ key: "left", phase: "default", dependsOn: ["root"] }),
      makeOrderable({ key: "right", phase: "default", dependsOn: ["root"] }),
      makeOrderable({
        key: "leaf",
        phase: "default",
        dependsOn: ["left", "right"],
      }),
    ]);

    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    expect(result.plan.preDefWaves).toEqual([]);
    expect(result.plan.defaultWaves.map((w) => w.map((g) => g.key))).toEqual([
      ["root"],
      ["left", "right"],
      ["leaf"],
    ]);
  });

  it("detects circular dependencies and self-dependencies", () => {
    const selfCycle = planGeneratorExecution([
      makeOrderable({ key: "a", dependsOn: ["a"] }),
    ]);
    expect(selfCycle.ok).toBe(false);
    if (!selfCycle.ok) {
      expect(selfCycle.error).toContain("cannot depend on itself");
    }

    const multiCycle = planGeneratorExecution([
      makeOrderable({ key: "a", dependsOn: ["c"] }),
      makeOrderable({ key: "b", dependsOn: ["a"] }),
      makeOrderable({ key: "c", dependsOn: ["b"] }),
    ]);
    expect(multiCycle.ok).toBe(false);
    if (!multiCycle.ok) {
      expect(multiCycle.error).toContain("Circular generator dependency");
    }
  });

  it("rejects unknown dependencies while allowing external deps in filtered runs", () => {
    const unknown = planGeneratorExecution([
      makeOrderable({ key: "a", dependsOn: ["does-not-exist"] }),
    ]);
    expect(unknown.ok).toBe(false);
    if (!unknown.ok) {
      expect(unknown.error).toContain("unknown generator");
    }

    const filtered = planGeneratorExecution(
      [makeOrderable({ key: "remote-capabilities", dependsOn: ["env"] })],
      { knownKeys: new Set(["env", "remote-capabilities"]) },
    );
    expect(filtered.ok).toBe(true);
  });

  it("rejects a pre-def generator that requires definitionModules", () => {
    const invalid = planGeneratorExecution([
      makeOrderable({
        key: "bad",
        phase: "pre-def",
        needs: { definitionModules: true },
      }),
    ]);
    expect(invalid.ok).toBe(false);
    if (!invalid.ok) {
      expect(invalid.error).toContain("pre-def");
    }
  });
});

describe("GeneratorRunner ordering integration", () => {
  it("runs pre-def generators before loadDefinitionModules and before dependent generators", async () => {
    const events: string[] = [];
    const logger = createEndpointLogger(false, defaultLocale);

    const registry: GeneratorEntry[] = [
      makeEntry({
        key: "remote-capabilities",
        phase: "default",
        needs: { definitionModules: true },
        dependsOn: ["env"],
        run: () => {
          events.push("remote-capabilities:start");
          events.push("remote-capabilities:end");
          return Promise.resolve({ summary: "ok" });
        },
      }),
      makeEntry({
        key: "endpoint-framework",
        phase: "def-scan",
        needs: { definitionModules: true },
        run: () => {
          events.push("endpoint-framework:start");
          events.push("endpoint-framework:end");
          return Promise.resolve({ summary: "ok" });
        },
      }),
      makeEntry({
        key: "env",
        phase: "pre-def",
        run: async () => {
          events.push("env:start");
          await new Promise((resolve) => {
            setTimeout(resolve, 25);
          });
          events.push("env:end");
          return { summary: "ok" };
        },
      }),
    ];

    const result = await GeneratorRunner.runGenerators({
      logger,
      noCache: true,
      registry,
      loadDefinitionModules: () => {
        events.push("loadDefinitionModules");
        return Promise.resolve();
      },
    });

    expect(result.failed).toEqual([]);
    expect(result.ran).toEqual([
      "env",
      "endpoint-framework",
      "remote-capabilities",
    ]);
    expect(events).toEqual([
      "env:start",
      "env:end",
      "loadDefinitionModules",
      "endpoint-framework:start",
      "endpoint-framework:end",
      "remote-capabilities:start",
      "remote-capabilities:end",
    ]);
  });

  it("blocks dependents when a prerequisite fails without blocking unrelated generators", async () => {
    const executed: string[] = [];
    const logger = createEndpointLogger(false, defaultLocale);

    const registry: GeneratorEntry[] = [
      makeEntry({
        key: "env",
        phase: "pre-def",
        run: () => {
          executed.push("env");
          return Promise.resolve({
            summary: "failed",
            failed: "invalid env file",
          });
        },
      }),
      makeEntry({
        key: "remote-capabilities",
        phase: "default",
        needs: { definitionModules: true },
        dependsOn: ["env"],
        run: () => {
          executed.push("remote-capabilities");
          return Promise.resolve({ summary: "ok" });
        },
      }),
      makeEntry({
        key: "tasks",
        phase: "default",
        run: () => {
          executed.push("tasks");
          return Promise.resolve({ summary: "ok" });
        },
      }),
    ];

    const result = await GeneratorRunner.runGenerators({
      logger,
      noCache: true,
      registry,
      loadDefinitionModules: () => Promise.resolve(),
    });

    expect(executed).toEqual(["env", "tasks"]);
    expect(result.ran).toEqual(["tasks"]);
    expect(result.failed).toEqual([
      { key: "env", error: "invalid env file" },
      {
        key: "remote-capabilities",
        error: 'Skipped because dependency "env" failed',
      },
    ]);
  });

  it("allows dependents to run when a prerequisite is skipped via gen-cache", async () => {
    const tempDir = mkdtempSync(join(tmpdir(), "vibe-gen-order-test-"));
    const inputFile = join(tempDir, "env.ts");
    const outputFile = join(tempDir, "keys.ts");
    writeFileSync(inputFile, "export const x = 1;\n", "utf-8");
    writeFileSync(outputFile, "export const ENV_KEYS = [];\n", "utf-8");

    const logger = createEndpointLogger(false, defaultLocale);
    const cacheKey = `test-env-cache-${Date.now()}`;
    let envRuns = 0;
    let capRuns = 0;

    const registry: GeneratorEntry[] = [
      makeEntry({
        key: "env",
        phase: "pre-def",
        cacheKey,
        findInputs: () => [inputFile],
        output: outputFile,
        run: () => {
          envRuns += 1;
          return Promise.resolve({ summary: "ok" });
        },
      }),
      makeEntry({
        key: "remote-capabilities",
        phase: "default",
        dependsOn: ["env"],
        cacheKey: null,
        run: () => {
          capRuns += 1;
          return Promise.resolve({ summary: "ok" });
        },
      }),
    ];

    const priorState = readGenState();
    try {
      const first = await GeneratorRunner.runGenerators({
        logger,
        registry,
        loadDefinitionModules: () => Promise.resolve(),
      });
      expect(first.failed).toEqual([]);
      expect(envRuns).toBe(1);
      expect(capRuns).toBe(1);

      const second = await GeneratorRunner.runGenerators({
        logger,
        registry,
        loadDefinitionModules: () => Promise.resolve(),
      });
      expect(second.failed).toEqual([]);
      expect(second.skipped).toContain("env");
      expect(second.ran).toContain("remote-capabilities");
      expect(envRuns).toBe(1);
      expect(capRuns).toBe(2);
    } finally {
      writeGenState(priorState);
    }
  });
});

describe("production generator registry contract", () => {
  it("plans GENERATORS_REGISTRY with env before definitionModules and before remote-capabilities", () => {
    const result = planGeneratorExecution(GENERATORS_REGISTRY);
    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    const preDefKeys = result.plan.preDefWaves.flat().map((g) => g.key);
    const orderedKeys = result.plan.ordered.map((g) => g.key);

    expect(preDefKeys).toContain("env");
    expect(remoteCapabilitiesGenerator.dependsOn).toContain("env");
    expect(remoteCapabilitiesGenerator.needs.definitionModules).toBe(true);
    expect(orderedKeys.indexOf("env")).toBeLessThan(
      orderedKeys.indexOf("endpoint-framework"),
    );
    expect(orderedKeys.indexOf("env")).toBeLessThan(
      orderedKeys.indexOf("remote-capabilities"),
    );
  });

  it("includes every */env.ts and */env-client.ts in remote-capabilities findInputs (disk and live)", () => {
    const envInputs = new Set(envGenerator.findInputs());
    expect(envInputs.size).toBeGreaterThan(0);

    const diskCapInputs = new Set(remoteCapabilitiesGenerator.findInputs());
    for (const envFile of envInputs) {
      expect(diskCapInputs.has(envFile)).toBe(true);
    }

    const emptyLive: GeneratorInputIndex = {
      definitionFiles: new Set(),
      routeFiles: new Set(),
      clientRouteFiles: new Set(),
      taskFiles: new Set(),
      taskRunnerFiles: new Set(),
      seedFiles: new Set(),
      emailFiles: new Set(),
      graphSeedFiles: new Set(),
      promptFragmentFiles: new Set(),
      defaultSkillFiles: new Set(),
      categoryFiles: new Set(),
    };
    const liveCapInputs = new Set(
      remoteCapabilitiesGenerator.findInputs(emptyLive),
    );
    for (const envFile of envInputs) {
      expect(liveCapInputs.has(envFile)).toBe(true);
    }
  });
});
