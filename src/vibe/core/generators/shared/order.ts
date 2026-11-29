/**
 * Generator Execution Planner — phase + `dependsOn` DAG ordering.
 *
 * Partitions resolved generators into three ordered stages:
 *   1. `preDefWaves`: generators that must run BEFORE `definitionModules` are
 *      imported (explicit `phase: "pre-def"` plus any definition-free generator
 *      that another generator in the run depends on). Running these first
 *      guarantees generated modules imported at module-evaluation time by a
 *      `definition.ts` (e.g. `@/generated/env/keys`) are fresh on disk before
 *      Bun/Node caches them in ESM.
 *   2. `defScan`: sequential `def-scan` generators (plus any non-definition-free
 *      prerequisites of a `def-scan` generator), preserving Bun TDZ safety.
 *   3. `defaultWaves`: remaining `default`-phase generators grouped into
 *      topological waves so every `dependsOn` edge finishes in an earlier wave
 *      while independent generators still share the concurrency pool.
 */

import "server-only";

import type { GeneratorPhase } from "./shared-inputs";

/** Minimal structural shape the planner needs from each generator entry. */
export interface OrderableGenerator {
  readonly key: string;
  readonly phase: GeneratorPhase;
  readonly needs: { readonly definitionModules?: boolean };
  readonly dependsOn?: readonly string[];
}

export interface GeneratorExecutionPlan<T extends OrderableGenerator> {
  /** Waves executed before `definitionModules` are imported. */
  preDefWaves: T[][];
  /** Generators executed sequentially after `definitionModules` are loaded. */
  defScan: T[];
  /** Waves of `default`-phase generators executed after `defScan`. */
  defaultWaves: T[][];
  /** Flattened execution order across all stages (for upfront progress display). */
  ordered: T[];
}

export type GeneratorPlanResult<T extends OrderableGenerator> =
  | { ok: true; plan: GeneratorExecutionPlan<T> }
  | { ok: false; error: string };

export interface PlanGeneratorOptions {
  /**
   * Full set of generator keys registered in the project. When provided (e.g.
   * during a filtered `--only` run), dependencies present in `knownKeys` but
   * absent from `selected` are treated as external/already satisfied, while
   * dependencies absent from `knownKeys` still fail validation. When omitted,
   * every declared dependency must exist in `selected`.
   */
  knownKeys?: ReadonlySet<string>;
}

/**
 * Find a directed cycle in the active dependency graph (edge: dep -> dependent),
 * returning the cycle path like `a -> b -> a`, or null when acyclic.
 */
function findDependencyCycle(
  keys: readonly string[],
  depsOf: ReadonlyMap<string, readonly string[]>,
): string | null {
  // 0 = unvisited, 1 = visiting (on stack), 2 = done
  const state = new Map<string, number>();
  const stack: string[] = [];

  const dfs = (node: string): string | null => {
    state.set(node, 1);
    stack.push(node);

    for (const dep of depsOf.get(node) ?? []) {
      const depState = state.get(dep) ?? 0;
      if (depState === 1) {
        const start = stack.indexOf(dep);
        // stack holds [dependent -> ... -> dep]; reverse so arrows read dep -> ... -> dep
        const cycle = [...stack.slice(start), dep];
        return cycle.join(" -> ");
      }
      if (depState === 0) {
        const found = dfs(dep);
        if (found !== null) {
          return found;
        }
      }
    }

    stack.pop();
    state.set(node, 2);
    return null;
  };

  for (const key of keys) {
    if ((state.get(key) ?? 0) === 0) {
      const found = dfs(key);
      if (found !== null) {
        return found;
      }
    }
  }
  return null;
}

/**
 * Partition `subset` into Kahn waves respecting `depsOf` (ignoring deps outside
 * `subset`, which belong to earlier stages). Ties within a wave follow
 * `originalIndex` for deterministic output.
 */
function partitionIntoWaves<T extends OrderableGenerator>(
  subset: ReadonlySet<string>,
  byKey: ReadonlyMap<string, T>,
  originalIndex: ReadonlyMap<string, number>,
  depsOf: ReadonlyMap<string, readonly string[]>,
  dependentsOf: ReadonlyMap<string, readonly string[]>,
): T[][] {
  if (subset.size === 0) {
    return [];
  }

  const inDegree = new Map<string, number>();
  for (const key of subset) {
    let count = 0;
    for (const dep of depsOf.get(key) ?? []) {
      if (subset.has(dep)) {
        count += 1;
      }
    }
    inDegree.set(key, count);
  }

  const remaining = new Set(subset);
  const waves: T[][] = [];

  while (remaining.size > 0) {
    const ready: string[] = [];
    for (const key of remaining) {
      if ((inDegree.get(key) ?? 0) === 0) {
        ready.push(key);
      }
    }

    ready.sort(
      (a, b) => (originalIndex.get(a) ?? 0) - (originalIndex.get(b) ?? 0),
    );

    const wave: T[] = [];
    for (const key of ready) {
      const entry = byKey.get(key);
      if (entry) {
        wave.push(entry);
      }
      remaining.delete(key);
    }
    waves.push(wave);

    for (const key of ready) {
      for (const dependent of dependentsOf.get(key) ?? []) {
        if (remaining.has(dependent)) {
          inDegree.set(dependent, (inDegree.get(dependent) ?? 1) - 1);
        }
      }
    }
  }

  return waves;
}

/**
 * Plan deterministic execution stages and parallel waves for `selected`
 * generators, enforcing all `phase` and `dependsOn` constraints.
 */
export function planGeneratorExecution<T extends OrderableGenerator>(
  selected: readonly T[],
  options: PlanGeneratorOptions = {},
): GeneratorPlanResult<T> {
  const byKey = new Map<string, T>();
  const originalIndex = new Map<string, number>();

  for (let i = 0; i < selected.length; i += 1) {
    const gen = selected[i];
    if (!gen) {
      continue;
    }
    if (byKey.has(gen.key)) {
      return {
        ok: false,
        error: `Duplicate generator key "${gen.key}" in execution plan`,
      };
    }
    byKey.set(gen.key, gen);
    originalIndex.set(gen.key, i);
  }

  const knownKeys = options.knownKeys ?? new Set(byKey.keys());
  const depsOf = new Map<string, string[]>();
  const dependentsOf = new Map<string, string[]>();

  for (const gen of selected) {
    depsOf.set(gen.key, []);
    dependentsOf.set(gen.key, []);
  }

  for (const gen of selected) {
    const seenDeps = new Set<string>();
    for (const depKey of gen.dependsOn ?? []) {
      if (depKey === gen.key) {
        return {
          ok: false,
          error: `Generator "${gen.key}" cannot depend on itself`,
        };
      }
      if (!knownKeys.has(depKey)) {
        return {
          ok: false,
          error: `Generator "${gen.key}" depends on unknown generator "${depKey}"`,
        };
      }
      if (seenDeps.has(depKey) || !byKey.has(depKey)) {
        continue;
      }
      seenDeps.add(depKey);
      depsOf.get(gen.key)?.push(depKey);
      dependentsOf.get(depKey)?.push(gen.key);
    }
  }

  const keys = selected.map((g) => g.key);
  const cycle = findDependencyCycle(keys, depsOf);
  if (cycle !== null) {
    return {
      ok: false,
      error: `Circular generator dependency detected: ${cycle}`,
    };
  }

  // Topological order over the full graph so `requiresDefStage` propagates
  // cleanly from dependencies to dependents.
  const fullWaves = partitionIntoWaves(
    new Set(keys),
    byKey,
    originalIndex,
    depsOf,
    dependentsOf,
  );
  const topoOrder = fullWaves.flat();

  const requiresDefStage = new Set<string>();
  for (const gen of topoOrder) {
    const depRequiresDef = (depsOf.get(gen.key) ?? []).some((d) =>
      requiresDefStage.has(d),
    );
    if (
      gen.phase === "def-scan" ||
      Boolean(gen.needs.definitionModules) ||
      depRequiresDef
    ) {
      if (gen.phase === "pre-def") {
        return {
          ok: false,
          error: `Generator "${gen.key}" has phase "pre-def" but requires definitionModules (directly or via dependsOn)`,
        };
      }
      requiresDefStage.add(gen.key);
    }
  }

  // Stage 1: pre-def (runs BEFORE `definitionModules` are imported).
  // Downward-closed: every dependency of a pre-def generator is itself
  // definition-free and has a dependent, so it is also placed here.
  const preDefSet = new Set<string>();
  for (const gen of selected) {
    const hasDependents = (dependentsOf.get(gen.key)?.length ?? 0) > 0;
    if (
      !requiresDefStage.has(gen.key) &&
      (gen.phase === "pre-def" || hasDependents)
    ) {
      preDefSet.add(gen.key);
    }
  }

  // Stage 2: def-scan (sequential after `definitionModules` are loaded).
  // Includes any non-pre-def transitive prerequisite of a def-scan generator so
  // all dependencies of def-scan generators still finish before them.
  const defScanSet = new Set<string>();
  const addDefScanWithDeps = (key: string): void => {
    if (preDefSet.has(key) || defScanSet.has(key)) {
      return;
    }
    defScanSet.add(key);
    for (const dep of depsOf.get(key) ?? []) {
      addDefScanWithDeps(dep);
    }
  };
  for (const gen of selected) {
    if (gen.phase === "def-scan") {
      addDefScanWithDeps(gen.key);
    }
  }

  // Stage 3: default (parallel waves after def-scan).
  const defaultSet = new Set<string>();
  for (const gen of selected) {
    if (!preDefSet.has(gen.key) && !defScanSet.has(gen.key)) {
      defaultSet.add(gen.key);
    }
  }

  const preDefWaves = partitionIntoWaves(
    preDefSet,
    byKey,
    originalIndex,
    depsOf,
    dependentsOf,
  );
  const defScan = partitionIntoWaves(
    defScanSet,
    byKey,
    originalIndex,
    depsOf,
    dependentsOf,
  ).flat();
  const defaultWaves = partitionIntoWaves(
    defaultSet,
    byKey,
    originalIndex,
    depsOf,
    dependentsOf,
  );

  const ordered = [...preDefWaves.flat(), ...defScan, ...defaultWaves.flat()];

  return {
    ok: true,
    plan: {
      preDefWaves,
      defScan,
      defaultWaves,
      ordered,
    },
  };
}
