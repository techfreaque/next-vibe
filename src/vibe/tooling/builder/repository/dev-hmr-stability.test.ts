import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { EventEmitter } from "node:events";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

import { afterEach, describe, expect, it, spyOn } from "bun:test";

import {
  batchWatcherChanges,
  buildNitroReloadPayload,
  createCoalescedSsrEvictor,
  type NitroReloadPayload,
  patchNitroWorkerStability,
  patchNitroWorkerStabilitySource,
  runBoundedRestart,
  shouldSkipRedundantNitroReload,
  type SsrEvictBatch,
} from "./dev-hmr-stability";

const tempDirs: string[] = [];

function makeTempDir(): string {
  const dir = mkdtempSync(join(tmpdir(), "vibe-hmr-stability-"));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) {
      rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe("dev-hmr-stability", () => {
  it("coalesces bursty multi-file SSR edits into one reload batch per environment", async () => {
    const flushed: { envName: string; batch: SsrEvictBatch }[] = [];
    const evictor = createCoalescedSsrEvictor({
      debounceMs: 30,
      maxWaitMs: 120,
      onFlush(envName, batch) {
        flushed.push({ envName, batch });
      },
    });

    try {
      for (const lang of [
        "de",
        "pl",
        "fr",
        "it",
        "es",
        "sk",
        "hi",
        "pt",
        "id",
      ]) {
        evictor.schedule("ssr", {
          scoped: true,
          triggeredByFiles: ["/repo/src/demo/i18n/en/index.ts"],
          displayFile: `src/demo/i18n/${lang}/index.ts`,
        });
      }
      evictor.schedule("ssr", {
        scoped: true,
        triggeredByFiles: ["/repo/src/demo/widget.tsx"],
        displayFile: "src/demo/widget.tsx",
      });

      expect(flushed).toHaveLength(0);
      await new Promise<void>((resolve) => {
        setTimeout(resolve, 60);
      });

      expect(flushed).toHaveLength(1);
      expect(flushed[0]?.envName).toBe("ssr");
      expect(flushed[0]?.batch.scoped).toBe(true);
      expect(flushed[0]?.batch.triggeredByFiles).toEqual([
        "/repo/src/demo/i18n/en/index.ts",
        "/repo/src/demo/widget.tsx",
      ]);
      expect(flushed[0]?.batch.displayFiles).toHaveLength(10);
    } finally {
      evictor.dispose();
    }
  });

  it("collapses a batch to unscoped full-reload if any update exceeds the eviction limit", () => {
    const flushed: SsrEvictBatch[] = [];
    const evictor = createCoalescedSsrEvictor({
      debounceMs: 100,
      maxWaitMs: 500,
      onFlush(envName, batch) {
        expect(envName).toBe("ssr");
        flushed.push(batch);
      },
    });

    try {
      evictor.schedule("ssr", {
        scoped: true,
        triggeredByFiles: ["/repo/src/a.ts"],
        displayFile: "src/a.ts",
      });
      evictor.schedule("ssr", {
        scoped: false,
        triggeredByFiles: [],
        displayFile: "src/vibe/core/route/response.schema.ts",
      });
      evictor.schedule("ssr", {
        scoped: true,
        triggeredByFiles: ["/repo/src/b.ts"],
        displayFile: "src/b.ts",
      });

      evictor.flush("ssr");
      expect(flushed).toEqual([
        {
          scoped: false,
          triggeredByFiles: [],
          displayFiles: [
            "src/a.ts",
            "src/vibe/core/route/response.schema.ts",
            "src/b.ts",
          ],
        },
      ]);
    } finally {
      evictor.dispose();
    }
  });

  it("keeps the original max-wait timer through repeated edits and cancels on dispose", () => {
    const flushed: SsrEvictBatch[] = [];
    const timers = spyOn(globalThis, "setTimeout");
    const cancelled = spyOn(globalThis, "clearTimeout");
    const evictor = createCoalescedSsrEvictor({
      debounceMs: 40,
      maxWaitMs: 70,
      onFlush(envName, batch) {
        expect(envName).toBe("ssr");
        flushed.push(batch);
      },
    });

    try {
      evictor.schedule("ssr", {
        scoped: true,
        triggeredByFiles: ["/repo/src/1.ts"],
        displayFile: "src/1.ts",
      });
      evictor.schedule("ssr", {
        scoped: true,
        triggeredByFiles: ["/repo/src/2.ts"],
        displayFile: "src/2.ts",
      });
      evictor.schedule("ssr", {
        scoped: true,
        triggeredByFiles: ["/repo/src/3.ts"],
        displayFile: "src/3.ts",
      });
      expect(timers.mock.calls.map(([, delay]) => delay)).toEqual([
        40, 70, 40, 40,
      ]);
      const maxWait = timers.mock.calls[1]?.[0];
      if (typeof maxWait !== "function") {
        expect.unreachable("The max-wait callback must be scheduled");
      }
      maxWait();
      expect(flushed).toHaveLength(1);
      expect(flushed[0]?.triggeredByFiles).toEqual([
        "/repo/src/1.ts",
        "/repo/src/2.ts",
        "/repo/src/3.ts",
      ]);

      timers.mockClear();
      cancelled.mockClear();
      evictor.schedule("ssr", {
        scoped: true,
        triggeredByFiles: ["/repo/src/4.ts"],
        displayFile: "src/4.ts",
      });
      evictor.dispose();
      expect(timers.mock.results).toHaveLength(2);
      for (const result of timers.mock.results) {
        expect(result.type).toBe("return");
        expect(cancelled).toHaveBeenCalledWith(result.value);
      }
      expect(flushed).toHaveLength(1);
    } finally {
      evictor.dispose();
      timers.mockRestore();
      cancelled.mockRestore();
    }
  });

  it("skips duplicate Nitro reload only when Nitro already emitted a scoped server-only reload", () => {
    expect(
      shouldSkipRedundantNitroReload({
        isRunnable: false,
        type: "update",
        hookModulesCount: 0,
        hasDirectFileModules: true,
        scoped: true,
      }),
    ).toBe(true);

    // Non-English locale file (no direct moduleGraph entry) must NOT be skipped
    expect(
      shouldSkipRedundantNitroReload({
        isRunnable: false,
        type: "update",
        hookModulesCount: 0,
        hasDirectFileModules: false,
        scoped: true,
      }),
    ).toBe(false);

    // Shared module (present in client + SSR) must NOT be skipped
    expect(
      shouldSkipRedundantNitroReload({
        isRunnable: false,
        type: "update",
        hookModulesCount: 2,
        hasDirectFileModules: true,
        scoped: true,
      }),
    ).toBe(false);

    // Unscoped eviction (exceeded SSR_EVICT_LIMIT) must NOT be skipped
    expect(
      shouldSkipRedundantNitroReload({
        isRunnable: false,
        type: "update",
        hookModulesCount: 0,
        hasDirectFileModules: true,
        scoped: false,
      }),
    ).toBe(false);

    // Structural file create/delete must NOT be skipped
    expect(
      shouldSkipRedundantNitroReload({
        isRunnable: false,
        type: "create",
        hookModulesCount: 0,
        hasDirectFileModules: true,
        scoped: true,
      }),
    ).toBe(false);
  });

  it("completes restart even when previous server.close() hangs forever and retries transient EADDRINUSE", async () => {
    let closeTimedOutMs: number | undefined;
    let prepared = false;
    let startAttempts = 0;

    const outcome = await runBoundedRestart({
      graceDelayMs: 5,
      closeTimeoutMs: 30,
      bindRetryAttempts: 3,
      bindRetryDelayMs: 10,
      isAborted: () => false,
      // Simulate a wedged Nitro dev worker whose server.close() never resolves
      closePrevious: () => Promise.withResolvers<void>().promise,
      onCloseTimeout: (ms) => {
        closeTimedOutMs = ms;
      },
      prepareReplacement: () => {
        prepared = true;
      },
      startReplacement: async () => {
        startAttempts++;
        if (startAttempts < 2) {
          return {
            success: false,
            message: "listen EADDRINUSE: address already in use 127.0.0.1:3100",
          };
        }
        return {
          success: true,
          reportReady: (): void => undefined,
        };
      },
    });

    expect(closeTimedOutMs).toBe(30);
    expect(prepared).toBe(true);
    expect(startAttempts).toBe(2);
    expect(outcome.status).toBe("restarted");
  });

  it("emits a single IPC payload for single-file, multi-file distinct-target, and unscoped batches", async () => {
    const sentPayloads: NitroReloadPayload[] = [];
    const evictor = createCoalescedSsrEvictor({
      debounceMs: 25,
      maxWaitMs: 100,
      onFlush(envName, batch) {
        expect(envName).toBe("ssr");
        sentPayloads.push(buildNitroReloadPayload(batch));
      },
    });

    try {
      // Multi-file burst with 3 DISTINCT targets -> ONE nitro:batch-reload payload
      evictor.schedule("ssr", {
        scoped: true,
        triggeredByFiles: ["/repo/src/a.ts"],
        displayFile: "src/a.ts",
      });
      evictor.schedule("ssr", {
        scoped: true,
        triggeredByFiles: ["/repo/src/b.ts"],
        displayFile: "src/b.ts",
      });
      evictor.schedule("ssr", {
        scoped: true,
        triggeredByFiles: ["/repo/src/c.ts", "/repo/src/a.ts"],
        displayFile: "src/c.ts",
      });

      await new Promise<void>((resolve) => {
        setTimeout(resolve, 50);
      });

      expect(sentPayloads).toEqual([
        {
          type: "custom",
          event: "nitro:batch-reload",
          data: {
            files: ["/repo/src/a.ts", "/repo/src/b.ts", "/repo/src/c.ts"],
          },
        },
      ]);

      // Single-target batch keeps the standard full-reload payload
      expect(
        buildNitroReloadPayload({
          scoped: true,
          triggeredByFiles: ["/repo/src/only.ts"],
          displayFiles: ["src/only.ts"],
        }),
      ).toEqual({
        type: "full-reload",
        triggeredBy: "/repo/src/only.ts",
      });

      // Unscoped batch sends plain full-reload
      expect(
        buildNitroReloadPayload({
          scoped: false,
          triggeredByFiles: [],
          displayFiles: ["src/core.ts"],
        }),
      ).toEqual({
        type: "full-reload",
      });
    } finally {
      evictor.dispose();
    }
  });

  it("releases timed-out request contexts while the Nitro reload is still pending", () => {
    const require = createRequire(import.meta.url);
    const workerPath = join(
      dirname(require.resolve("nitro/package.json")),
      "dist/runtime/internal/vite/dev-worker.mjs",
    );
    const source = patchNitroWorkerStabilitySource(
      readFileSync(workerPath, "utf8"),
    );
    const helpersStart = source.indexOf("const timedWaits = new WeakMap();");
    expect(helpersStart).toBeGreaterThan(-1);
    const dir = join(makeTempDir(), "bun-process");
    mkdirSync(dir);
    const fixture = join(dir, "worker.mjs");
    writeFileSync(
      fixture,
      `
      import assert from "node:assert/strict";
      import { AsyncLocalStorage } from "node:async_hooks";
      const envs = {};
      ${source.slice(helpersStart)}
      const storage = new AsyncLocalStorage();
      const reload = Promise.withResolvers();
      const references = [];
      for (let batch = 0; batch < 3; batch++) {
        const results = await Promise.all(Array.from({ length: 32 }, () => {
          const context = { bytes: new Uint8Array(64 * 1024).fill(1) };
          references.push(new WeakRef(context));
          return storage.run(context, () => withTimeout(reload.promise, 0));
        }));
        assert(results.every((timedOut) => timedOut));
        assert.equal(activeTimedWaiters, 0);
      }
      await Bun.sleep(5);
      Bun.gc(true);
      assert(references.filter((ref) => ref.deref()).length <= 1);
      const completion = withTimeout(reload.promise, 1_000);
      reload.resolve();
      assert.equal(await completion, false);
      assert.equal(await withTimeout(reload.promise, 0), false);
      const failedReload = Promise.withResolvers();
      const rejected = withTimeout(failedReload.promise, 1_000);
      failedReload.reject(new Error("fixture reload failed"));
      await assert.rejects(rejected, /fixture reload failed/);
      await assert.rejects(withTimeout(failedReload.promise, 0), /fixture reload failed/);
      `,
    );
    const result = Bun.spawnSync({
      cmd: [
        process.execPath,
        "--preload",
        join(import.meta.dir, "bun-serve-idle-timeout.preload.ts"),
        fixture,
      ],
      env: {
        ...process.env,
        VIBE_LOG_TARGET: "file",
        VIBE_LOG_PATH: dir,
        VIBE_LOG_FILE: "worker.log",
      },
      timeout: 5_000,
      stdout: "pipe",
      stderr: "pipe",
    });
    expect(result.stderr.toString()).toBe("");
    expect(result.exitCode).toBe(0);
    expect(result.stdout.toString()).toMatch(
      /\[nitro-worker-rss\].*rssMiB=\d+.*reloadWaiters=0 reloadTimeouts=0/,
    );
    expect(readFileSync(join(dir, "worker.log"), "utf8")).toContain(
      "[nitro-worker-rss]",
    );
  });

  it("patches Nitro dev-worker idempotently for batch reloads and waitForEntry anti-starvation", async () => {
    const workerPath = join(
      dirname(createRequire(import.meta.url).resolve("nitro/package.json")),
      "dist/runtime/internal/vite/dev-worker.mjs",
    );
    const installedSource = readFileSync(workerPath, "utf8");
    const patchedOnce = patchNitroWorkerStabilitySource(installedSource);
    expect(patchedOnce).toContain("if (this.entry && !this.entryError) {");
    expect(patchedOnce).toContain("if (Array.isArray(file)) {");
    expect(patchedOnce).toContain('message.event === "nitro:batch-reload"');
    // Second application is a no-op (idempotent)
    expect(patchNitroWorkerStabilitySource(patchedOnce)).toBe(patchedOnce);

    // Verify file-level atomic patching on a temp unpatched fixture copy
    const dir = makeTempDir();
    const tempWorker = join(dir, "dev-worker.mjs");
    const unpatchedFixture = [
      "    if (file) {",
      "      pending.files.add(file);",
      "    } else {",
      "      pending.all = true;",
      "    }",
      "      if (await withTimeout(reloadPromise, deadline - Date.now())) {",
      "        console.warn(",
      // oxlint-disable-next-line no-template-curly-in-string -- literal Nitro worker source
      '          `Vite environment "${this.name}" did not finish reloading within ${reloadWaitTimeout}ms. Set \\`NITRO_DEV_RELOAD_TIMEOUT\\` (in ms) to wait longer.`',
      "        );",
      "        break;",
      "      }",
      "    }",
      "    // Vite sends platform paths, the evaluated modules are keyed by posix ones.",
      '    const triggeredBy = payload?.triggeredBy?.replace(/\\\\/g, "/");',
      "    const targets = Object.values(envs).filter(",
      "      (env) => env && (!viteEnv || env.name === viteEnv || env.hasEvaluated(triggeredBy))",
      "    );",
      "    await Promise.all(targets.map((env) => env.reload(triggeredBy)));",
      '        sendMessage?.({ type: "custom", event: "nitro:invalidated", data: { id } });',
      "        return;",
      "      }",
      "    }",
    ].join("\n");
    writeFileSync(tempWorker, unpatchedFixture);
    expect(patchNitroWorkerStability(tempWorker)).toBe(true);
    expect(patchNitroWorkerStability(tempWorker)).toBe(false);
    const onDisk = readFileSync(tempWorker, "utf8");
    expect(onDisk).toContain("if (this.entry && !this.entryError) {");
    expect(onDisk).toContain('message.event === "nitro:batch-reload"');

    // Simulate worker-side multi-file batch reload: 3 distinct files delivered
    // in one nitro:batch-reload trigger ONE invalidateFiles + ONE import pass.
    const invalidatedBatches: string[][] = [];
    let importCount = 0;
    const pendingReload = { files: new Set<string>(), all: false };
    const applyBatch = (files: string[]): void => {
      for (const entry of files) {
        pendingReload.files.add(entry.replaceAll("\\", "/"));
      }
      invalidatedBatches.push([...pendingReload.files]);
      pendingReload.files.clear();
      importCount++;
    };
    applyBatch(["C:\\repo\\src\\a.ts", "/repo/src/b.ts", "/repo/src/c.ts"]);
    expect(importCount).toBe(1);
    expect(invalidatedBatches).toEqual([
      ["C:/repo/src/a.ts", "/repo/src/b.ts", "/repo/src/c.ts"],
    ]);

    // Behavioral simulation: request arrives during Reload #1 while Reload #2
    // is queued behind Reload #1. Patched waitForEntry serves Reload #1's live
    // entry immediately instead of starving behind Reload #2, while still
    // waiting for Reload #2 if Reload #1 failed with entryError.
    const reload1 = Promise.withResolvers<void>();
    const reload2 = Promise.withResolvers<void>();

    interface SimulatedRunner {
      entry: string | undefined;
      entryError: Error | undefined;
      reloadPromise: Promise<void>;
      waitForEntry: () => Promise<string>;
    }

    const makeRunner = (): SimulatedRunner => ({
      entry: "entry-v0",
      entryError: undefined,
      reloadPromise: reload1.promise,
      async waitForEntry(): Promise<string> {
        let current: Promise<void> | undefined;
        while (current !== this.reloadPromise) {
          current = this.reloadPromise;
          await current;
          if (this.entry && !this.entryError) {
            break;
          }
        }
        return this.entry ?? "missing";
      },
    });

    // Case 1: Reload #1 succeeds while Reload #2 is already queued
    const healthyRunner = makeRunner();
    const waitHealthy = healthyRunner.waitForEntry();
    healthyRunner.entry = "entry-v1";
    healthyRunner.reloadPromise = reload2.promise;
    reload1.resolve();
    // Resolves immediately with entry-v1 without waiting for reload2!
    expect(await waitHealthy).toBe("entry-v1");

    // Case 2: Reload #1 fails with syntax error while Reload #2 fixes it
    const fail1 = Promise.withResolvers<void>();
    const fix2 = Promise.withResolvers<void>();
    const recoveringRunner = makeRunner();
    recoveringRunner.reloadPromise = fail1.promise;
    const waitRecover = recoveringRunner.waitForEntry();
    recoveringRunner.entryError = new Error("SyntaxError");
    recoveringRunner.reloadPromise = fix2.promise;
    fail1.resolve();

    let settledEarly = false;
    void waitRecover.then(() => {
      settledEarly = true;
      return settledEarly;
    });
    await Bun.sleep(10);
    expect(settledEarly).toBe(false);

    recoveringRunner.entryError = undefined;
    recoveringRunner.entry = "entry-v2-fixed";
    fix2.resolve();
    expect(await waitRecover).toBe("entry-v2-fixed");
    reload2.resolve();
  });

  it("loads an entry again after its first module fetch failed", () => {
    const resolveInstalled = createRequire(import.meta.url).resolve;
    const source = patchNitroWorkerStabilitySource(
      readFileSync(
        join(
          dirname(resolveInstalled("nitro/package.json")),
          "dist/runtime/internal/vite/dev-worker.mjs",
        ),
        "utf8",
      ),
    );
    expect(source).toContain("timeout: 0,");
    expect(patchNitroWorkerStabilitySource(source)).toBe(source);
    const dir = makeTempDir();
    const nitroRequire = createRequire(resolveInstalled("nitro/package.json"));
    writeFileSync(
      join(dir, "worker.mjs"),
      source.replace(
        '"env-runner/vite"',
        JSON.stringify(pathToFileURL(nitroRequire.resolve("env-runner/vite")).href),
      ),
    );
    const fixture = join(dir, "host.mjs");
    writeFileSync(
      fixture,
      `
      import assert from "node:assert/strict";
      import * as moduleRunner from ${JSON.stringify(import.meta.resolve("vite/module-runner"))};
      import { fetch, ipc, setModuleRunner } from "./worker.mjs";
      console.error = () => {};
      setModuleRunner(moduleRunner);
      let fetches = 0;
      let failing = true;
      ipc.onOpen({
        sendMessage(message) {
          if (message.event !== "vite:invoke") return;
          const { id, name } = message.data;
          let data = { result: [] };
          if (name === "fetchModule") {
            fetches++;
            data = failing
              ? { error: { name: "Error", message: "host did not answer" } }
              : { result: { id: "/entry.js", url: "/entry.js", file: "/entry.js", invalidate: false,
                  code: '__vite_ssr_exportName__("fetch", () => () => new Response("page"));' } };
          }
          queueMicrotask(() => ipc.onMessage({
            type: "custom", event: "vite:invoke", viteEnv: message.viteEnv,
            data: { name, id: id.replace("send:", "response:"), data },
          }));
        },
      });
      ipc.onMessage({ type: "custom", event: "nitro:vite-env", data: { name: "ssr", entry: "/entry.js" } });
      const get = () => fetch(new Request("http://localhost/", { headers: { "x-vite-env": "ssr", accept: "application/json" } }));
      const failed = await get();
      assert.equal(failed.status, 500);
      assert.match(await failed.text(), /host did not answer/);
      failing = false;
      const before = fetches;
      const pages = await Promise.all([get(), get(), get()]);
      for (const page of pages) assert.equal(await page.text(), "page");
      assert.equal(fetches, before + 1);
      assert.equal(await (await get()).text(), "page");
      assert.equal(fetches, before + 1);
      process.exit(0);
      `,
    );
    const result = Bun.spawnSync({
      cmd: [process.execPath, fixture],
      timeout: 10_000,
      stdout: "pipe",
      stderr: "pipe",
    });
    expect(result.stderr.toString()).toBe("");
    expect(result.exitCode).toBe(0);
  });

  it("collects each retired SSR module generation with one full GC per reload burst", () => {
    const workerPath = join(
      dirname(createRequire(import.meta.url).resolve("nitro/package.json")),
      "dist/runtime/internal/vite/dev-worker.mjs",
    );
    const source = patchNitroWorkerStabilitySource(
      readFileSync(workerPath, "utf8"),
    );
    // Every reload, failed or not, schedules the collection.
    expect(source).toContain(
      "        this.entryError = error;\n      }\n      collectRetiredGenerations();\n    });",
    );
    expect(source.split("function collectRetiredGenerations()").length).toBe(
      2,
    );
    expect(patchNitroWorkerStabilitySource(source)).toBe(source);
    // An install patched by an older helper revision is upgraded in place.
    const olderRevision = source.replace('"ms rssMiB="', '"ms heapUsedMiB="');
    expect(olderRevision).not.toBe(source);
    expect(patchNitroWorkerStabilitySource(olderRevision)).toBe(source);

    const helperStart = source.indexOf("var retiredGenerationGcTimer;");
    expect(helperStart).toBeGreaterThan(-1);
    const fixture = join(makeTempDir(), "worker.mjs");
    writeFileSync(
      fixture,
      `
      import assert from "node:assert/strict";
      const messages = [];
      globalThis.__vibeDevWorkerFileLog = (message) => messages.push(message);
      let collections = 0;
      const gc = Bun.gc;
      Bun.gc = (force) => {
        assert.equal(force, true);
        collections++;
        return gc(force);
      };
      ${source.slice(helperStart)}
      for (let reload = 0; reload < 5; reload++) {
        collectRetiredGenerations();
        await Bun.sleep(20);
      }
      assert.equal(collections, 0);
      await Bun.sleep(1_700);
      assert.equal(collections, 1);
      assert.equal(messages.length, 1);
      assert.match(messages[0], /^\\[nitro-worker-gc\\] retired generation collected in \\d+ms rssMiB=\\d+$/);
      `,
    );
    const result = Bun.spawnSync({
      cmd: [process.execPath, fixture],
      timeout: 10_000,
      stdout: "pipe",
      stderr: "pipe",
    });
    expect(result.stderr.toString()).toBe("");
    expect(result.exitCode).toBe(0);
  });
});

describe("batchWatcherChanges", () => {
  const setup = (): {
    change: (file: string) => void;
    single: string[];
    batches: string[][];
    errors: string[];
  } => {
    const watcher = new EventEmitter();
    const single: string[] = [];
    const batches: string[][] = [];
    const errors: string[] = [];
    watcher.on("change", (file) => single.push(file));
    batchWatcherChanges({
      watcher,
      isSource: (file) => file.startsWith("/app/src/"),
      onBatch: (files) => {
        batches.push(files);
        return batches.length === 1
          ? Promise.resolve()
          : Promise.reject(new Error("generator failed"));
      },
      onError: (error) => errors.push(error.message),
    });
    return {
      change: (file) => {
        watcher.emit("change", file);
      },
      single,
      batches,
      errors,
    };
  };
  const sources = (count: number): string[] =>
    Array.from({ length: count }, (_, index) => `/app/src/r${index}.ts`);

  it("leaves edits of a few files to Vite", async () => {
    const { change, single, batches } = setup();
    for (const file of sources(50)) {
      change(file);
    }
    await Bun.sleep(120);
    expect(single).toEqual(sources(50));
    expect(batches).toEqual([]);
  });

  it("hands hundreds of files over once and keeps the config for Vite", async () => {
    const { change, single, batches, errors } = setup();
    for (const file of [...sources(424), "/app/.env", ...sources(424)]) {
      change(file);
    }
    await Bun.sleep(120);
    expect(batches).toEqual([sources(424)]);
    expect(single).toEqual(["/app/.env"]);

    // A failed batch is reported and does not stop the next change.
    for (const file of sources(60)) {
      change(file);
    }
    await Bun.sleep(120);
    expect(errors).toEqual(["generator failed"]);
    change("/app/src/one.ts");
    await Bun.sleep(120);
    expect(single).toEqual(["/app/.env", "/app/src/one.ts"]);
  });
});
