import { appendFileSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { expect, it } from "bun:test";
import { loadRunner, RunnerManager } from "env-runner";
import { createServer } from "vite";
import type { DevEnvironment, ResolvedConfig, ViteDevServer } from "vite";
import { z } from "zod";

import {
  DEV_PULSE_PATH,
  DEV_PULSE_TOKEN_ENV,
  DEV_PULSE_TOKEN_HEADER,
  DEV_PULSE_WORKER_HEADER,
  type DevPulseInput,
} from "../../../tasks/pulse/dev-dispatch";
import { patchNitroWorkerStabilitySource } from "./dev-hmr-stability";
import { blockPublicDevPulse, createDevPulseRenderer, ownDevServerSignals } from "./dev-pulse-renderer";

const nitroRoot = dirname(createRequire(import.meta.url).resolve("nitro/package.json"));
const fetchableEnvironment = z.object({
  createFetchableDevEnvironment: z.custom<(
    name: string,
    config: ResolvedConfig,
    runner: RunnerManager,
    entry: string,
  ) => Promise<DevEnvironment>>((value) => typeof value === "function"),
});

it("dispatches accepted revisions and drains the worker holding the previous revision", async () => {
  const dir = mkdtempSync(resolve(".tmp/dev-pulse-fixture-"));
  const events = join(dir, "events");
  const finishLateReload = join(dir, "finish-late-reload");
  const release = join(dir, "release");
  const flush = join(dir, "flush");
  const workerModule = join(dir, "worker.mjs");
  const workerEntry = join(dir, "worker-entry.mjs");
  const entry = join(dir, "entry.ts");
  const route = join(dir, "handlers.ts");
  const leaf = join(dir, "leaf.ts");
  const repository = join(dir, "repository.ts");
  const stubs = join(dir, "stubs.ts");
  const workerSource = readFileSync(
    join(nitroRoot, "dist/runtime/internal/vite/dev-worker.mjs"),
    "utf8",
  );
  writeFileSync(
    workerModule,
    patchNitroWorkerStabilitySource(workerSource).replaceAll(
      "console.error(error);",
      "if (!String(error).includes('Transform failed')) console.error(error);",
    ),
  );
  writeFileSync(workerEntry, `
    import * as runner from ${JSON.stringify(import.meta.resolve("vite/module-runner"))};
    import { setModuleRunner, setReloadWaitTimeout } from "./worker.mjs";
    export * from "./worker.mjs";
    setModuleRunner(runner);
    setReloadWaitTimeout(2000);
  `);
  const handler = resolve(import.meta.dir, "../../../tasks/pulse/dev-worker-handler.ts");
  writeFileSync(entry, `
    import { revision } from "./handlers";
    import handler from ${JSON.stringify(handler)};
    import { appendFileSync } from "node:fs";
    appendFileSync(${JSON.stringify(events)}, "accepted " + revision + " " + process.pid + "\\n");
    export const fetch = (req) => handler.fetch(req);
  `);
  writeFileSync(leaf, 'export const version = "v1";');
  writeFileSync(route, 'export { version as revision } from "./leaf";');
  writeFileSync(repository, `
    import { appendFileSync, existsSync } from "node:fs";
    import { revision } from "./handlers";
    import { trackBackgroundWork } from ${JSON.stringify(resolve(import.meta.dir, "../../../core/utils/background-work.ts"))};
    export const PulseHealthRepository = {
      async executePulse({ drainSignal }) {
        const events = ${JSON.stringify(events)};
        const rows = globalThis.fixtureRows ??= { held: false, finished: false };
        if (drainSignal.aborted) throw new Error("claim after drain");
        if (rows.held || rows.finished) {
          appendFileSync(events, "skip held " + revision + " " + process.pid + "\\n");
          return result([]);
        }
        rows.held = true;
        const stopped = () => appendFileSync(events, "stop " + revision + " " + process.pid + "\\n");
        drainSignal.addEventListener("abort", stopped, { once: true });
        appendFileSync(events, "claimed " + revision + " " + process.pid + "\\n");
        while (!existsSync(${JSON.stringify(release)})) {
          await Bun.sleep(5);
        }
        appendFileSync(events, "finalized " + revision + " " + process.pid + " " + drainSignal.aborted + "\\n");
        drainSignal.removeEventListener("abort", stopped);
        rows.held = false;
        rows.finished = true;
        trackBackgroundWork((async () => {
          while (!existsSync(${JSON.stringify(flush)})) {
            await Bun.sleep(5);
          }
          appendFileSync(events, "flushed " + revision + " " + process.pid + "\\n");
        })());
        return result([revision]);
      },
    };
    function result(tasksSucceeded) {
      return { success: true, data: { summary: {
        tasksSucceeded, tasksFailed: [], tasksSkipped: [], totalExecutionTimeMs: 1,
      } } };
    }
  `);
  writeFileSync(stubs, `
    export const CountryLanguageValues = { "en-US": "en-US" };
    export const defaultLocale = "en-US";
    export const DEV_VITE_SHUTDOWN_GRACE_MS = 7000;
    export const createEndpointLogger = () => ({ info() {} });
    export const RunningTaskRegistry = { describeRunning: () => [] };
    export const TaskWatchdogRepository = { recoverOrphanedRuns: async () => 0 };
    export const UnifiedTaskRunnerRepository = { CRON_SYSTEM_USER: {} };
  `);
  writeFileSync(events, "");
  const readEvents = (): string => readFileSync(events, "utf8");
  const waitForEvent = async (
    pattern: RegExp,
    signal?: AbortSignal,
  ): Promise<void> => {
    const deadline = performance.now() + 10_000;
    while (!signal?.aborted && !pattern.test(readEvents())) {
      if (performance.now() >= deadline) {
        expect(readEvents()).toMatch(pattern);
        return;
      }
      await Bun.sleep(5);
    }
  };

  const token = crypto.randomUUID();
  const previous = process.env[DEV_PULSE_TOKEN_ENV];
  process.env[DEV_PULSE_TOKEN_ENV] = token;
  const manager = new RunnerManager();
  let server: ViteDevServer | undefined;
  try {
    const startWorker = async (): Promise<void> => manager.reload(
      await loadRunner("bun-process", {
        name: "vibe-dev-pulse-fixture",
        data: { entry: workerEntry },
      }),
    );
    await startWorker();
    const { createFetchableDevEnvironment } = fetchableEnvironment.parse(
      await import(pathToFileURL(join(nitroRoot, "dist/_build/vite.dev.mjs")).href),
    );
    const restoreSignalRegistration = ownDevServerSignals();
    server = await createServer({
      root: dir,
      cacheDir: join(dir, "cache"),
      configFile: false,
      resolve: { alias: [
        { find: "server-only", replacement: stubs },
        { find: /^\.\.\/\.\.\/core\/i18n\/core\/config$/, replacement: stubs },
        { find: "next-vibe/ui", replacement: resolve("src/vibe/ui/web") },
        { find: "next-vibe", replacement: resolve("src/vibe") },
        { find: "@", replacement: resolve("src") },
      ] },
      server: { watch: null, fs: { allow: [resolve(".")] } },
      environments: {
        nitro: {
          consumer: "server",
          dev: {
            createEnvironment: (name, config) =>
              createFetchableDevEnvironment(name, config, manager, entry),
          },
        },
      },
      plugins: [{
        name: "fixture-pulse-repository",
        enforce: "pre",
        configureServer(vite): void {
          vite.middlewares.use(blockPublicDevPulse);
        },
        resolveId(id, importer) {
          if (importer?.endsWith("/pulse/dev-worker-handler.ts")) {
            if (id === "./repository") {
              return repository;
            }
            if (id !== "./dev-dispatch" && id !== "h3" && !id.endsWith("/background-work")) {
              return stubs;
            }
          }
        },
      }],
    }).finally(restoreSignalRegistration);
    const listener = server.httpServer;
    if (!listener) {
      expect.unreachable("The fixture must initialize the Vite listener");
    }
    await new Promise<void>((ready) => {
      listener.listen(0, "127.0.0.1", ready);
    });
    const address = listener.address();
    if (!address || typeof address === "string") {
      expect.unreachable("The fixture must bind an ephemeral TCP port");
    }
    const nitro = server.environments.nitro;
    if (!nitro) {
      expect.unreachable("The fixture must initialize Nitro");
    }
    const change = (file: string, value: string): void => {
      writeFileSync(file, value);
      nitro.moduleGraph.onFileChange(file);
      nitro.hot.send({ type: "full-reload", triggeredBy: file });
    };
    const receiver = createDevPulseRenderer(server, token, () => undefined);
    const input: DevPulseInput = { systemLocale: "en-US" };
    // Startup transforms must finish before testing the reload admission deadline.
    await waitForEvent(/^accepted v1 \d+$/m);
    const previousPulse = receiver.dispatch(input);
    const claimWait = new AbortController();
    await Promise.race([
      waitForEvent(/^claimed v1 \d+$/m, claimWait.signal),
      previousPulse.then(() => {
        expect.unreachable("The held pulse returned before the fixture released it");
      }),
    ]).finally(() => claimWait.abort());
    const previousWorkerPid = Number(/^claimed v1 (\d+)$/m.exec(readEvents())?.[1]);
    process.kill(previousWorkerPid, "SIGINT");

    change(leaf, `
      import { existsSync } from "node:fs";
      while (!existsSync(${JSON.stringify(finishLateReload)})) {
        await Bun.sleep(5);
      }
      export const version = "late";
    `);
    await expect(receiver.dispatch(input)).rejects.toThrow("has not accepted its reload");
    appendFileSync(finishLateReload, "released");
    await waitForEvent(/^accepted late \d+$/m);
    expect(readEvents()).not.toContain("skip held late");

    change(leaf, 'export const version = "v2"; export const added = "export";');
    change(route, 'import { version, added } from "./leaf"; export const revision = version + "-" + added;');
    expect((await receiver.dispatch(input)).tasksSucceeded).toEqual([]);

    change(route, 'export const revision = ;');
    await expect(receiver.dispatch(input)).rejects.toThrow("has not accepted its reload");
    change(route, 'export { version as revision } from "./leaf";');
    expect((await receiver.dispatch(input)).tasksSucceeded).toEqual([]);

    const unauthorized = await manager.fetch(new Request(`http://localhost${DEV_PULSE_PATH}`, {
      method: "POST",
      body: JSON.stringify(input),
    }));
    expect(unauthorized.status).toBe(404);
    const headers = {
      [DEV_PULSE_TOKEN_HEADER]: token,
      [DEV_PULSE_WORKER_HEADER]: String(previousWorkerPid),
    };
    const malformed = await manager.fetch(new Request(`http://localhost${DEV_PULSE_PATH}`, {
      method: "POST",
      headers,
      body: JSON.stringify({ ...input, force: true }),
    }));
    expect(malformed.status).toBe(400);
    // oxlint-disable-next-line restricted/no-raw-fetch -- isolated HTTP listener without endpoint routing
    const publicResponse = await fetch(`http://127.0.0.1:${String(address.port)}${DEV_PULSE_PATH}`, {
      method: "POST",
      headers,
      body: JSON.stringify(input),
    });
    expect(publicResponse.status).toBe(404);

    const drain = receiver.drain();
    let drained = false;
    void drain.then(() => { drained = true; }).catch(() => undefined);
    await expect(receiver.dispatch(input)).rejects.toThrow("is unavailable");
    await waitForEvent(/^stop v1 \d+$/m);
    expect(drained).toBe(false);
    appendFileSync(release, "released");
    expect((await previousPulse).tasksSucceeded).toEqual(["v1"]);
    expect(drained).toBe(false);
    appendFileSync(flush, "flushed");
    await drain;
    expect(readEvents()).toMatch(/^flushed v1 \d+$/m);

    const history = readEvents();
    const pids = [...history.matchAll(/ (\d+)(?: true)?$/gm)].map((match) => match[1]);
    expect(new Set(pids).size).toBe(1);
    expect(pids[0]).not.toBe(String(process.pid));
    expect(history.match(/^finalized v1 \d+ true$/gm)).toHaveLength(1);
    expect(history).toMatch(/^accepted v2-export \d+$/m);
    expect(history.indexOf("accepted v2-export")).toBeLessThan(history.indexOf("skip held v2-export"));
    expect(history.match(/^claimed /gm)).toHaveLength(1);

    // Mirror Nitro's onReady registration when its manager replaces the process.
    await startWorker();
    manager.sendMessage({
      type: "custom",
      event: "nitro:vite-env",
      data: { name: "nitro", entry },
    });
    await waitForEvent(new RegExp(`^accepted v2 (?!${String(previousWorkerPid)}$)\\d+$`, "m"));
    const current = createDevPulseRenderer(server, token, () => undefined);
    expect((await current.dispatch(input)).tasksSucceeded).toEqual(["v2"]);
    const currentWorkerPid = Number(/^claimed v2 (\d+)$/m.exec(readEvents())?.[1]);
    expect(currentWorkerPid).not.toBe(previousWorkerPid);
    expect(server.httpServer?.address()).toEqual(address);
    await current.drain();
  } finally {
    appendFileSync(finishLateReload, "cleanup");
    appendFileSync(release, "cleanup");
    appendFileSync(flush, "cleanup");
    await server?.close();
    await manager.close();
    if (previous === undefined) {
      delete process.env[DEV_PULSE_TOKEN_ENV];
    } else {
      process.env[DEV_PULSE_TOKEN_ENV] = previous;
    }
    await Bun.$`find ${dir} -delete`.quiet();
  }
}, 30_000);


it.each(["SIGINT", "SIGTERM"])("keeps the CLI in charge of %s during Vite startup", (signal) => {
  const script = `
    import { ownDevServerSignals } from ${JSON.stringify(import.meta.resolve("./dev-pulse-renderer"))};
    const signal = ${JSON.stringify(signal)};
    const handled = Promise.withResolvers();
    process.once(signal, () => handled.resolve("CLI"));
    const restore = ownDevServerSignals();
    process.once("SIGINT", function onSigint() { process.exit(2); });
    process.once("SIGTERM", function parentSigtermCallback() { process.exit(3); });
    await Promise.resolve();
    process.kill(process.pid, signal);
    const guard = setTimeout(() => process.exit(4), 500);
    process.stdout.write(await handled.promise);
    clearTimeout(guard);
    restore();
    process.exit(0);
  `;
  const result = Bun.spawnSync({
    cmd: [process.execPath, "-e", script],
    stdout: "pipe",
    stderr: "pipe",
    timeout: 5000,
  });
  expect(result.stderr.toString()).toBe("");
  expect(result.exitCode).toBe(0);
  expect(result.stdout.toString()).toBe("CLI");
});
