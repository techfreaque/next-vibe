/**
 * A module that fails to compile must not keep its importers broken after
 * the fix. Reproduces the Atlas dev failure (a stale parse error for
 * companion-selections.ts until restart) with a real Vite server and a
 * module runner that is invalidated the way Nitro's dev worker does it.
 */

import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "bun:test";
import { createServer, type DevEnvironment, type ViteDevServer } from "vite";
import {
  type EvaluatedModuleNode,
  ESModulesEvaluator,
  ModuleRunner,
  type ModuleRunnerOptions,
} from "vite/module-runner";

import { createDevTransformRecovery } from "./dev-transform-recovery";

const BROKEN_SOURCE = 'export const label = "broken";\nexport const = ;\n';
const FIXED_SOURCE = 'export const label = "fixed";\n';
const IMPORTER_SOURCE =
  'import { label } from "./selections";\nexport const read = (): string => label;\n';

function createWorkerRunner(env: DevEnvironment): ModuleRunner {
  // Nitro's dev worker owns evaluation lifetimes (patches/vite@8.3.5.patch):
  // the runner keeps an evaluated module until the worker retires it, even
  // when the host's transform of that module is stale.
  const options: ModuleRunnerOptions & {
    explicitEvaluationInvalidation: boolean;
  } = {
    hmr: false,
    explicitEvaluationInvalidation: true,
    // The same RPC path Nitro's host serves for its dev worker.
    transport: { invoke: (payload) => env.hot.handleInvoke(payload) },
  };
  return new ModuleRunner(options, new ESModulesEvaluator());
}

/** Same scope as Nitro's dev-worker `invalidateFiles`: the evaluated modules
 * of each file plus their evaluated importers. */
function invalidateFiles(runner: ModuleRunner, files: string[]): void {
  const { evaluatedModules } = runner;
  const affected = new Set<EvaluatedModuleNode>();
  const collect = (mod: EvaluatedModuleNode | undefined): void => {
    if (!mod || affected.has(mod)) {
      return;
    }
    affected.add(mod);
    for (const importer of mod.importers) {
      collect(evaluatedModules.getModuleById(importer));
    }
  };
  for (const file of files) {
    for (const mod of evaluatedModules.getModulesByFile(file) ?? []) {
      collect(mod);
    }
  }
  for (const mod of affected) {
    evaluatedModules.invalidateModule(mod);
  }
}

async function readLabel(
  runner: ModuleRunner,
  importerFile: string,
): Promise<string> {
  const mod: { read: () => string } = await runner.import(importerFile);
  return mod.read();
}

describe("dev transform recovery", () => {
  let server: ViteDevServer | undefined;
  let runner: ModuleRunner | undefined;
  let dir: string | undefined;

  afterEach(async () => {
    await runner?.close();
    await server?.close();
    if (dir) {
      rmSync(dir, { recursive: true, force: true });
    }
    runner = undefined;
    server = undefined;
    dir = undefined;
  });

  it("reloads the importers of a module fixed after a syntax error", async () => {
    dir = mkdtempSync(join(tmpdir(), "vibe-transform-recovery-"));
    const root = dir.replaceAll("\\", "/");
    const brokenFile = `${root}/selections.ts`;
    const importerFile = `${root}/page.ts`;
    writeFileSync(importerFile, IMPORTER_SOURCE);
    writeFileSync(brokenFile, BROKEN_SOURCE);

    server = await createServer({
      root,
      configFile: false,
      appType: "custom",
      logLevel: "silent",
      server: { middlewareMode: true, watch: null, ws: false },
    });
    const env = server.environments.ssr;
    const recovery = createDevTransformRecovery();
    recovery.track(env);
    const workerRunner = createWorkerRunner(env);
    runner = workerRunner;

    // The importer's evaluation rejects and the runner caches the rejection.
    // The broken file itself never gets an evaluated node.
    await expect(readLabel(workerRunner, importerFile)).rejects.toThrow();
    expect(
      workerRunner.evaluatedModules.getModulesByFile(brokenFile)?.size ?? 0,
    ).toBe(0);
    expect(
      workerRunner.evaluatedModules.getModulesByFile(importerFile)?.size,
    ).toBe(1);

    // Fix the file. The host graph drops its transform, as on a watcher event.
    writeFileSync(brokenFile, FIXED_SOURCE);
    env.moduleGraph.onFileChange(brokenFile);

    // Root cause: a reload scoped to the changed file alone matches nothing
    // in the worker, so the importer replays the stale parse error.
    invalidateFiles(workerRunner, [brokenFile]);
    await expect(readLabel(workerRunner, importerFile)).rejects.toThrow();

    // The recovery names the importers the host graph recorded for the
    // failed file; reloading those re-evaluates the fixed module.
    const target = recovery.take(env.name, brokenFile, (file) =>
      env.moduleGraph.getModulesByFile(file),
    );
    expect(target?.importerFiles).toEqual([importerFile]);
    expect(target?.reloadPage).toBe(true);
    expect(target?.modulePaths).toEqual(["/selections.ts"]);
    invalidateFiles(workerRunner, [brokenFile, ...(target?.importerFiles ?? [])]);
    expect(await readLabel(workerRunner, importerFile)).toBe("fixed");

    // The failure is consumed: a later edit takes the normal scoped path.
    expect(
      recovery.take(env.name, brokenFile, (file) =>
        env.moduleGraph.getModulesByFile(file),
      ),
    ).toBeNull();
  });

  it("only reloads the page for failures outside an HMR re-import", () => {
    const recovery = createDevTransformRecovery();
    const noModules = (): undefined => undefined;

    recovery.recordFailure("client", "/app/src/a.ts", "/src/a.ts?t=1700000000");
    expect(recovery.take("client", "/app/src/a.ts", noModules)).toEqual({
      importerFiles: [],
      reloadPage: false,
      modulePaths: [],
    });

    recovery.recordFailure("client", "/app/src/b.ts", "/src/b.ts");
    expect(recovery.take("client", "/app/src/b.ts", noModules)?.reloadPage).toBe(
      true,
    );

    // Failures are per environment.
    recovery.recordFailure("ssr", "/app/src/c.ts", "/src/c.ts");
    expect(recovery.take("client", "/app/src/c.ts", noModules)).toBeNull();
    expect(recovery.take("ssr", "/app/src/c.ts", noModules)).not.toBeNull();
  });
});
