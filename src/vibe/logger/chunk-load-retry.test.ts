import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
  mock,
  spyOn,
} from "bun:test";

import {
  type ChunkRetryEnvironment,
  chunkAttemptEvidence,
  chunkRetryFor,
  installChunkLoadRetry,
  missingChunkRetryReason,
  resetChunkLoadRetryForTests,
  retryableChunkPath,
  type WebpackChunkRuntime,
  withChunkLoadRetry,
} from "./chunk-load-retry";
import * as diagnostics from "./resource-diagnostics";

const CHUNK_URL =
  "https://unbottled.ai/_next/static/chunks/111787.29ce893a04249802.js";
const CHUNK_PATH = "/_next/static/chunks/111787.29ce893a04249802.js";

function chunkError(kind: string, url = CHUNK_URL): Error {
  const error = new Error(`Loading chunk 111787 failed.\n(${kind}: ${url})`);
  error.name = "ChunkLoadError";
  return error;
}

function readyEnvironment(): ChunkRetryEnvironment {
  return { isReady: () => true, watchReadiness: () => () => undefined };
}

/** A tab that starts hidden; `show()` fires the readiness change. */
function hiddenEnvironment(): ChunkRetryEnvironment & {
  show: () => void;
  hide: () => void;
} {
  let ready = false;
  const listeners = new Set<() => void>();
  return {
    isReady: () => ready,
    watchReadiness: (onChange) => {
      listeners.add(onChange);
      return (): void => {
        listeners.delete(onChange);
      };
    },
    hide: () => {
      ready = false;
    },
    show: (): void => {
      ready = true;
      for (const listener of [...listeners]) {
        listener();
      }
    },
  };
}

/** ensureChunk that fails with the given errors in order, then loads. */
function flakyEnsureChunk(failures: Error[]): {
  ensureChunk: (chunkId: string | number) => Promise<void>;
  calls: () => number;
} {
  let calls = 0;
  return {
    ensureChunk: async (): Promise<void> => {
      const failure = failures[calls];
      calls += 1;
      if (failure) {
        throw failure;
      }
    },
    calls: () => calls,
  };
}

/** What webpack does for one chunk: name its file, hand it to the loader. */
function askScript(
  runtime: WebpackChunkRuntime,
  chunkId: string | number,
): void {
  runtime.l?.(
    runtime.u?.(chunkId) ?? "",
    () => undefined,
    undefined,
    chunkId,
  );
}

describe("chunk load retry", () => {
  beforeEach(() => {
    resetChunkLoadRetryForTests();
    // describeUrl names same-origin bundle chunks by path.
    Object.defineProperty(globalThis, "window", {
      value: {
        location: {
          href: "https://unbottled.ai/en-GLOBAL/threads/incognito/new",
          origin: "https://unbottled.ai",
        },
      },
      configurable: true,
      writable: true,
    });
  });

  afterEach(() => {
    Object.defineProperty(globalThis, "window", {
      value: undefined,
      configurable: true,
      writable: true,
    });
  });

  it("downloads a chunk lost without an HTTP answer once more and resolves the importer", async () => {
    const flaky = flakyEnsureChunk([chunkError("error")]);
    const ensure = withChunkLoadRetry(flaky.ensureChunk, readyEnvironment());

    await expect(ensure(111787)).resolves.toBeUndefined();
    expect(flaky.calls()).toBe(2);
    const record = chunkRetryFor(CHUNK_PATH);
    expect(record?.retryStartedAt).not.toBeNull();
    expect(await record?.settlement).toBe(true);
  });

  it("tells a failure it refused from a chunk nobody asked it for", async () => {
    const url = "https://cdn.example.com/chunk.js";
    const flaky = flakyEnsureChunk([chunkError("missing", url)]);
    const ensure = withChunkLoadRetry(flaky.ensureChunk, readyEnvironment());

    await expect(ensure(111787)).rejects.toThrow("Loading chunk");
    expect(flaky.calls()).toBe(1);
    expect(missingChunkRetryReason(url)).toBe("refused");
    expect(missingChunkRetryReason(CHUNK_PATH)).not.toBe("refused");
  });

  it("uses transport backoff for a chunk that the browser never dispatched", async () => {
    const timings = spyOn(diagnostics, "chunkLoadDiagnostics").mockReturnValue({
      chunkUrl: CHUNK_PATH,
      chunkFailKind: "error",
      responseStatus: 0,
      responseSource: "never-sent",
    });
    try {
      const flaky = flakyEnsureChunk([chunkError("error")]);
      const waitForTransport = mock(async () => undefined);
      const ensure = withChunkLoadRetry(flaky.ensureChunk, {
        ...readyEnvironment(),
        waitForTransport,
      });
      await ensure(111787);
      expect(waitForTransport).toHaveBeenCalledWith(expect.any(Number), true);
    } finally {
      timings.mockRestore();
    }
  });

  it("treats a WebKit chunk failure without any timing entry as never sent (prod mcX2W3v6NqI7ghpt)", async () => {
    const timings = spyOn(diagnostics, "chunkLoadDiagnostics").mockReturnValue({
      chunkUrl: CHUNK_PATH,
      chunkFailKind: "error",
      responseStatus: null,
      responseSource: null,
      resourceOrigin: "same-origin",
      resourceFailureKind: "no-resource-timing",
      resourceTimingCandidateCount: 0,
      otherResourceTimingsPresent: true,
    });
    try {
      const flaky = flakyEnsureChunk([
        chunkError("error"),
        chunkError("error"),
      ]);
      const waitForTransport = mock(async () => undefined);
      const waitForReachable = mock(async () => undefined);
      const ensure = withChunkLoadRetry(flaky.ensureChunk, {
        ...readyEnvironment(),
        waitForTransport,
        waitForReachable,
      });
      await expect(ensure(111787)).resolves.toBeUndefined();
      // Backoff before the retry, then one more load once the network answers.
      expect(waitForTransport).toHaveBeenCalledWith(expect.any(Number), true);
      expect(waitForReachable).toHaveBeenCalledTimes(1);
      expect(flaky.calls()).toBe(3);
    } finally {
      timings.mockRestore();
    }
  });

  it.each([true, false])("records only the failed retry's own timing (timing published: %s)", async (published) => {
    const second = chunkError("error");
    const edgeRequestId = "2035bc99-b7b3-47e8-92c7-db5c8c325d60";
    const original = Object.getOwnPropertyDescriptor(globalThis, "PerformanceResourceTiming");
    class Sample {
      readonly name = CHUNK_URL;
      readonly entryType = "resource";
      readonly initiatorType = "script";
      readonly duration = 10;
      readonly responseStart: number;
      readonly responseEnd: number;
      constructor(
        readonly startTime: number,
        readonly responseStatus: number,
        readonly serverTiming: PerformanceServerTiming[],
      ) {
        this.responseStart = startTime + 5;
        this.responseEnd = startTime + this.duration;
      }
      toJSON(): string { return ""; }
    }
    Object.defineProperty(globalThis, "PerformanceResourceTiming", {
      configurable: true,
      value: Sample,
    });
    const first = new Sample(100, 0, []);
    const retry = new Sample(125, 503, [
      { name: "vibe-edge-request", description: edgeRequestId, duration: 0, toJSON: () => "" },
    ]);
    const timings = spyOn(performance, "getEntriesByName").mockReturnValue([first]);
    const now = spyOn(performance, "now").mockReturnValue(120);
    try {
      let downloads = 0;
      const ensure = withChunkLoadRetry(async () => {
        downloads += 1;
        if (downloads === 1) {
          return Promise.reject(chunkError("error"));
        }
        now.mockReturnValue(140);
        if (published) {
          timings.mockReturnValue([first, retry]);
        }
        return Promise.reject(second);
      }, readyEnvironment());

      await expect(ensure(111787)).rejects.toBe(second);
      expect(downloads).toBe(2);
      const record = chunkRetryFor(CHUNK_PATH);
      expect(await record?.settlement).toBe(false);
      expect(record?.retryFailure).toMatchObject({
        attempts: 1,
        failKind: "error",
        failedAt: expect.any(Number),
        responseStatus: published ? 503 : null,
        resourceTimingPhase: published ? "response" : "unavailable",
      });
      expect(record?.retryFailure?.edgeRequestId).toBe(published ? edgeRequestId : undefined);
    } finally {
      timings.mockRestore();
      now.mockRestore();
      if (original) {
        Object.defineProperty(globalThis, "PerformanceResourceTiming", original);
      } else {
        Reflect.deleteProperty(globalThis, "PerformanceResourceTiming");
      }
    }
  });

  it("loads once more after the network answers when the retry never left the browser either (prod UKPfGQ4O2Dx4ztjM)", async () => {
    const timings = spyOn(diagnostics, "chunkLoadDiagnostics").mockReturnValue({
      chunkUrl: CHUNK_PATH,
      chunkFailKind: "error",
      responseStatus: 0,
      responseSource: "never-sent",
    });
    try {
      const flaky = flakyEnsureChunk([
        chunkError("error"),
        chunkError("error"),
      ]);
      const gate: { open: (() => void) | null } = { open: null };
      const freshUrls: number[] = [];
      const ensure = withChunkLoadRetry(
        flaky.ensureChunk,
        {
          ...readyEnvironment(),
          waitForTransport: async () => undefined,
          waitForReachable: () =>
            new Promise<void>((resolve) => {
              gate.open = resolve;
            }),
        },
        () => {
          freshUrls.push(flaky.calls());
          return () => undefined;
        },
      );
      const load = ensure(111787);
      for (let i = 0; i < 10 && gate.open === null; i++) {
        await Promise.resolve();
      }
      expect(flaky.calls()).toBe(2);
      expect(gate.open).not.toBeNull();
      gate.open?.();
      await expect(load).resolves.toBeUndefined();
      expect(flaky.calls()).toBe(3);
      // Only the third download asks under a new URL.
      expect(freshUrls).toEqual([2]);
      expect(await chunkRetryFor(CHUNK_PATH)?.settlement).toBe(true);
    } finally {
      timings.mockRestore();
    }
  });

  it("keeps rejecting a retry that reached the network", async () => {
    const second = chunkError("error");
    const flaky = flakyEnsureChunk([chunkError("error"), second]);
    const waitForReachable = mock(async () => undefined);
    const ensure = withChunkLoadRetry(flaky.ensureChunk, {
      ...readyEnvironment(),
      waitForReachable,
    });
    await expect(ensure(111787)).rejects.toBe(second);
    expect(waitForReachable).not.toHaveBeenCalled();
    expect(flaky.calls()).toBe(2);
  });

  it("waits for a visible, online tab before the second download", async () => {
    const environment = hiddenEnvironment();
    const flaky = flakyEnsureChunk([chunkError("error")]);
    const ensure = withChunkLoadRetry(flaky.ensureChunk, environment);

    const pending = ensure(111787);
    await Promise.resolve();
    await Promise.resolve();
    expect(flaky.calls()).toBe(1);
    expect(chunkRetryFor(CHUNK_PATH)?.retryStartedAt).toBeNull();

    environment.show();
    await expect(pending).resolves.toBeUndefined();
    expect(flaky.calls()).toBe(2);
  });

  it("recovers a first download that times out as a hidden tab wakes", async () => {
    const download = Promise.withResolvers<void>();
    const waitForTransport = mock(async () => undefined);
    let visibility: DocumentVisibilityState = "hidden";
    let calls = 0;
    const ensure = withChunkLoadRetry(
      async () => {
        calls += 1;
        if (calls === 1) {
          await download.promise;
        }
      },
      {
        ...readyEnvironment(),
        isReady: () => visibility === "visible",
        getVisibility: () => visibility,
        waitForTransport,
      },
    );
    const pending = ensure(111787);
    visibility = "visible";
    download.reject(chunkError("timeout"));

    await expect(pending).resolves.toBeUndefined();
    expect(calls).toBe(2);
    expect(waitForTransport).toHaveBeenCalledWith(expect.any(Number), true);
  });

  it("restarts a second download that failed while the page was suspended", async () => {
    const environment = hiddenEnvironment();
    environment.show();
    const retryStarted = Promise.withResolvers<void>();
    const interruptedRetry = Promise.withResolvers<void>();
    const lastAttempt = chunkError("error");
    let calls = 0;
    const ensure = withChunkLoadRetry(() => {
      calls++;
      if (calls === 2) {
        retryStarted.resolve();
        return interruptedRetry.promise;
      }
      return Promise.reject(lastAttempt);
    }, environment);
    const pending = ensure(111787);
    await retryStarted.promise;
    environment.hide();
    interruptedRetry.reject(chunkError("error"));
    await Promise.resolve();
    expect(calls).toBe(2);
    environment.show();
    await expect(pending).rejects.toBe(lastAttempt);
    expect(calls).toBe(3);
    expect(await chunkRetryFor(CHUNK_PATH)?.settlement).toBe(false);
  });

  it("restarts a suspended retry whose rejection only arrives on return", async () => {
    let visibilityChangedAt = 0;
    const retryStarted = Promise.withResolvers<void>();
    const interruptedRetry = Promise.withResolvers<void>();
    let calls = 0;
    const ensure = withChunkLoadRetry(
      () => {
        calls += 1;
        if (calls === 1) {
          return Promise.reject(chunkError("error"));
        }
        if (calls === 2) {
          retryStarted.resolve();
          return interruptedRetry.promise;
        }
        return Promise.resolve();
      },
      {
        ...readyEnvironment(),
        getLastVisibilityChangeAt: () => visibilityChangedAt,
      },
    );
    const pending = ensure(111787);
    await retryStarted.promise;
    visibilityChangedAt += 1;
    interruptedRetry.reject(chunkError("timeout"));
    await expect(pending).resolves.toBeUndefined();
    expect(calls).toBe(3);
  });

  it("shares the pending retry and terminal receipt with concurrent importers", async () => {
    const environment = hiddenEnvironment();
    const first = chunkError("error");
    const second = chunkError("error");
    const flaky = flakyEnsureChunk([first, second]);
    const ensure = withChunkLoadRetry(flaky.ensureChunk, environment);

    const pending = ensure(111787);
    await Promise.resolve();
    expect(ensure("111787")).toBe(pending);
    expect(flaky.calls()).toBe(1);
    const receipt = chunkRetryFor(CHUNK_PATH);

    environment.show();
    await expect(pending).rejects.toBe(second);
    expect(flaky.calls()).toBe(2);
    expect(chunkRetryFor(CHUNK_PATH)).toBe(receipt);
    expect(await receipt?.settlement).toBe(false);
    expect(chunkAttemptEvidence(second)).toEqual({
      webpackFirstLoadStartedAtMs: expect.any(Number),
      webpackFirstLoadFailedAtMs: expect.any(Number),
      webpackFirstLoadVisibilityAtStart: null,
      webpackFirstLoadVisibilityAtFailure: null,
      webpackLastVisibilityChangeAtMs: null,
      webpackFirstLoadReadyAtFailure: false,
      webpackRetryStartedAtMs: expect.any(Number),
      webpackFirstFailure: expect.objectContaining({ attempts: 1 }),
      webpackLastRetryStartedAtMonotonicMs: expect.any(Number),
      webpackSecondCopyStartedAtMs: null,
    });
    expect(chunkAttemptEvidence(second)?.webpackRetryStartedAtMs).toBe(
      receipt?.retryStartedAt,
    );

    await expect(ensure(111787)).resolves.toBeUndefined();
    await expect(ensure(111787)).resolves.toBeUndefined();
    expect(flaky.calls()).toBe(4);
  });

  it("leaves other errors to chunk reload", async () => {
    const failure = new TypeError("Cannot read properties of undefined");
    const flaky = flakyEnsureChunk([failure]);
    const ensure = withChunkLoadRetry(flaky.ensureChunk, readyEnvironment());
    await expect(ensure(111787)).rejects.toBe(failure);
    expect(flaky.calls()).toBe(1);
    expect(chunkRetryFor(CHUNK_PATH)).toBeNull();
  });

  it("loads a chunk that never came again under a new URL once the line works (prod ziWYYq4JzxoT_IZi)", async () => {
    const order: string[] = [];
    const flaky = flakyEnsureChunk([chunkError("timeout")]);
    const ensure = withChunkLoadRetry(
      flaky.ensureChunk,
      {
        ...readyEnvironment(),
        waitForTransport: async (_failedAt, isLineSuspect) => {
          order.push(`waited:${isLineSuspect}`);
        },
      },
      () => {
        order.push("new URL");
        return () => undefined;
      },
    );
    await expect(ensure(111787)).resolves.toBeUndefined();
    expect(flaky.calls()).toBe(2);
    expect(order).toEqual(["waited:true", "new URL"]);
  });

  it("asks only once more for a chunk that times out twice", async () => {
    const second = chunkError("timeout");
    const flaky = flakyEnsureChunk([chunkError("timeout"), second]);
    const ensure = withChunkLoadRetry(flaky.ensureChunk, readyEnvironment());
    await expect(ensure(111787)).rejects.toBe(second);
    expect(flaky.calls()).toBe(2);
    expect(await chunkRetryFor(CHUNK_PATH)?.settlement).toBe(false);
  });

  it("retries a visible loader timeout the browser never dispatched", async () => {
    const timings = spyOn(diagnostics, "chunkLoadDiagnostics").mockReturnValue({
      chunkUrl: CHUNK_PATH,
      chunkFailKind: "timeout",
      responseStatus: 0,
      responseSource: "never-sent",
      resourceTimingCandidateCount: 1,
    });
    try {
      const flaky = flakyEnsureChunk([chunkError("timeout")]);
      const ensure = withChunkLoadRetry(flaky.ensureChunk, readyEnvironment());
      await expect(ensure(111787)).resolves.toBeUndefined();
      expect(flaky.calls()).toBe(2);
    } finally {
      timings.mockRestore();
    }
  });

  it("retries a timeout reported after connectivity has already returned", async () => {
    let connectivityEpoch = 0;
    const stale = Promise.withResolvers<void>();
    let downloads = 0;
    const waitForTransport = mock(async () => undefined);
    const ensure = withChunkLoadRetry(
      () => (++downloads === 1 ? stale.promise : Promise.resolve()),
      {
        ...readyEnvironment(),
        getConnectivityEpoch: () => connectivityEpoch,
        waitForTransport,
      },
    );

    const pending = ensure(111787);
    connectivityEpoch += 1;
    stale.reject(chunkError("timeout"));
    await expect(pending).resolves.toBeUndefined();
    expect(downloads).toBe(2);
    expect(waitForTransport).toHaveBeenCalledWith(expect.any(Number), true);
  });

  it("retries an empty edge script even when webpack reported a missing module", async () => {
    const empty = {
      chunkUrl: CHUNK_PATH,
      chunkFailKind: "missing",
      responseStatus: 200,
      responseSource: "edge",
      responseMediaType: "javascript",
      resourceTimingCandidateCount: 1,
      encodedBodySize: 0,
      decodedBodySize: 0,
    } satisfies ReturnType<typeof diagnostics.chunkLoadDiagnostics>;
    const timings = spyOn(diagnostics, "chunkLoadDiagnostics").mockReturnValue(
      empty,
    );
    try {
      expect(retryableChunkPath(chunkError("missing"))).toBe(CHUNK_PATH);
      timings.mockReturnValue({
        ...empty,
        encodedBodySize: 512,
        decodedBodySize: 512,
      });
      expect(retryableChunkPath(chunkError("missing"))).toBeNull();
    } finally {
      timings.mockRestore();
    }
  });

  it("bypasses a cached script that did not register its webpack chunk", async () => {
    const cached = {
      chunkUrl: CHUNK_PATH,
      chunkFailKind: "missing",
      resourceOrigin: "same-origin",
      resourceTimingInitiator: "script",
      resourceTimingCandidateCount: 1,
      responseStatus: 200,
      deliveryType: "cache",
    } satisfies ReturnType<typeof diagnostics.chunkLoadDiagnostics>;
    const timings = spyOn(diagnostics, "chunkLoadDiagnostics").mockReturnValue(
      cached,
    );
    try {
      const urls: string[] = [];
      const runtime: WebpackChunkRuntime = {
        u: () => CHUNK_PATH,
        l: (url) => {
          urls.push(url);
        },
        e: (chunkId) => {
          askScript(runtime, chunkId);
          return urls.length === 1
            ? Promise.reject(chunkError("missing"))
            : Promise.resolve();
        },
      };
      installChunkLoadRetry(runtime, readyEnvironment());
      await expect(runtime.e(111787)).resolves.toBeUndefined();
      expect(urls).toEqual([
        CHUNK_PATH,
        expect.stringContaining("?vibe-retry="),
      ]);
      askScript(runtime, 111787);
      expect(urls.at(-1)).toBe(CHUNK_PATH);
      // Firefox names neither a cache delivery nor a status (prod uHVkvhY3ZF2YEMH0).
      timings.mockReturnValue({
        ...cached,
        deliveryType: null,
        responseStatus: null,
      });
      expect(retryableChunkPath(chunkError("missing"))).toBe(CHUNK_PATH);
      timings.mockReturnValue({ ...cached, responseStatus: 404 });
      expect(retryableChunkPath(chunkError("missing"))).toBeNull();
    } finally {
      timings.mockRestore();
    }
  });

  it("keeps bypassing the bad cache after the first fresh download is interrupted", async () => {
    const first = chunkError("missing");
    const interrupted = chunkError("error");
    const timings = spyOn(
      diagnostics,
      "chunkLoadDiagnostics",
    ).mockImplementation((message) =>
      message === first.message
        ? {
            chunkUrl: CHUNK_PATH,
            chunkFailKind: "missing",
            resourceOrigin: "same-origin",
            resourceTimingInitiator: "script",
            resourceTimingCandidateCount: 1,
            responseStatus: 200,
            deliveryType: "cache",
          }
        : { chunkUrl: CHUNK_PATH, chunkFailKind: "error" },
    );
    try {
      let connectivityEpoch = 0;
      const urls: string[] = [];
      const runtime: WebpackChunkRuntime = {
        u: () => CHUNK_PATH,
        l: (url) => {
          urls.push(url);
        },
        e: (chunkId) => {
          askScript(runtime, chunkId);
          if (urls.length === 1) {
            return Promise.reject(first);
          }
          if (urls.length === 2) {
            connectivityEpoch += 1;
            return Promise.reject(interrupted);
          }
          return Promise.resolve();
        },
      };
      installChunkLoadRetry(runtime, {
        ...readyEnvironment(),
        getConnectivityEpoch: () => connectivityEpoch,
      });

      await expect(runtime.e(111787)).resolves.toBeUndefined();
      expect(urls).toEqual([
        CHUNK_PATH,
        expect.stringContaining("?vibe-retry="),
        expect.stringContaining("?vibe-retry="),
      ]);
      askScript(runtime, 111787);
      expect(urls.at(-1)).toBe(CHUNK_PATH);
      expect(await chunkRetryFor(CHUNK_PATH)?.settlement).toBe(true);
    } finally {
      timings.mockRestore();
    }
  });

  it("retries a partially received edge script that missed registration during suspension", async () => {
    const timings = spyOn(diagnostics, "chunkLoadDiagnostics").mockReturnValue({
      chunkUrl: CHUNK_PATH,
      chunkFailKind: "missing",
      responseStatus: 200,
      responseSource: "edge",
      resourceTimingCandidateCount: 1,
      encodedBodySize: 4096,
      decodedBodySize: 512,
    });
    try {
      const environment = hiddenEnvironment();
      const flaky = flakyEnsureChunk([chunkError("missing")]);
      const ensure = withChunkLoadRetry(flaky.ensureChunk, environment);
      const waiting = ensure(111787);
      await Promise.resolve();
      expect(flaky.calls()).toBe(1);
      environment.show();
      await expect(waiting).resolves.toBeUndefined();
      expect(flaky.calls()).toBe(2);
    } finally {
      timings.mockRestore();
    }
  });

  it("preserves the first timeout's original loader interval without a resource entry", async () => {
    const timeout = chunkError("timeout");
    const flaky = flakyEnsureChunk([timeout]);
    const ensure = withChunkLoadRetry(flaky.ensureChunk, readyEnvironment());

    await expect(ensure(111787)).resolves.toBeUndefined();
    expect(chunkAttemptEvidence(timeout)).toEqual({
      webpackFirstLoadStartedAtMs: expect.any(Number),
      webpackFirstLoadFailedAtMs: expect.any(Number),
      webpackFirstLoadVisibilityAtStart: null,
      webpackFirstLoadVisibilityAtFailure: null,
      webpackLastVisibilityChangeAtMs: null,
      webpackFirstLoadReadyAtFailure: true,
      webpackRetryStartedAtMs: expect.any(Number),
      webpackFirstFailure: expect.objectContaining({ attempts: 1 }),
      webpackLastRetryStartedAtMonotonicMs: null,
      webpackSecondCopyStartedAtMs: null,
    });
    expect(chunkAttemptEvidence(chunkError("timeout"))).toBeUndefined();
  });

  it("retains the first loader visibility when retrying after wake", async () => {
    let visibility: DocumentVisibilityState = "hidden";
    let visibilityChangedAt = 0;
    const timeout = chunkError("timeout");
    const flaky = flakyEnsureChunk([timeout]);
    const ensure = withChunkLoadRetry(flaky.ensureChunk, {
      ...readyEnvironment(),
      getVisibility: () => visibility,
      getLastVisibilityChangeAt: () => visibilityChangedAt,
    });

    const pending = ensure(111787);
    visibility = "visible";
    visibilityChangedAt = 1;
    await expect(pending).resolves.toBeUndefined();
    visibility = "hidden";
    visibilityChangedAt = 2;

    expect(flaky.calls()).toBe(2);
    expect(chunkAttemptEvidence(timeout)).toMatchObject({
      webpackFirstLoadVisibilityAtStart: "hidden",
      webpackFirstLoadVisibilityAtFailure: "visible",
      webpackLastVisibilityChangeAtMs: 1,
      webpackFirstLoadReadyAtFailure: true,
    });
  });

  it("names the chunk path only for a no-response ChunkLoadError or a timeout", () => {
    expect(retryableChunkPath(chunkError("error"))).toBe(CHUNK_PATH);
    expect(retryableChunkPath(chunkError("timeout"), true)).toBe(CHUNK_PATH);
    expect(retryableChunkPath(chunkError("timeout"), false)).toBe(CHUNK_PATH);
    const plain = new Error("Loading chunk 111787 failed.");
    expect(retryableChunkPath(plain)).toBeNull();
  });

  it("retries a chunk that timed out while the tab was hidden once it returns visible (prod B5bUR-h5qBQqXoY3)", async () => {
    const environment = hiddenEnvironment();
    const flaky = flakyEnsureChunk([chunkError("timeout")]);
    const ensure = withChunkLoadRetry(flaky.ensureChunk, environment);

    const pending = ensure(111787);
    await Promise.resolve();
    await Promise.resolve();
    expect(flaky.calls()).toBe(1);
    expect(chunkRetryFor(CHUNK_PATH)?.retryStartedAt).toBeNull();

    environment.show();
    await expect(pending).resolves.toBeUndefined();
    expect(flaky.calls()).toBe(2);
    expect(await chunkRetryFor(CHUNK_PATH)?.settlement).toBe(true);
  });

  it("retries a 504 from a gateway outside our edges once with a cache-busting URL (prod dHsTHhN_HuniknE9)", async () => {
    const gateway = {
      chunkUrl: CHUNK_PATH,
      chunkFailKind: "error",
      responseStatus: 504,
      responseSource: null,
      resourceOrigin: "same-origin",
      edgeRequestId: null,
    } satisfies ReturnType<typeof diagnostics.chunkLoadDiagnostics>;
    const timings = spyOn(diagnostics, "chunkLoadDiagnostics").mockReturnValue(
      gateway,
    );
    try {
      const urls: string[] = [];
      let calls = 0;
      const runtime: WebpackChunkRuntime = {
        u: (chunkId) => `static/chunks/${String(chunkId)}.js?dpl=abc`,
        l: (url) => {
          urls.push(url);
        },
        e: async (chunkId): Promise<void> => {
          // webpack starts the script synchronously inside ensureChunk.
          askScript(runtime, chunkId);
          calls += 1;
          if (calls === 1) {
            throw chunkError("error");
          }
        },
      };
      installChunkLoadRetry(runtime, readyEnvironment());
      await expect(runtime.e(111787)).resolves.toBeUndefined();
      expect(urls[0]).toBe("static/chunks/111787.js?dpl=abc");
      expect(urls[1]).toMatch(
        /^static\/chunks\/111787\.js\?dpl=abc&vibe-retry=[0-9a-z]+$/,
      );
      // Only that one download was busted.
      askScript(runtime, 111787);
      expect(urls.at(-1)).toBe("static/chunks/111787.js?dpl=abc");
      expect(await chunkRetryFor(CHUNK_PATH)?.settlement).toBe(true);

      // A 5xx our edge answered is a server error chunk-reload owns.
      timings.mockReturnValue({
        ...gateway,
        edgeRequestId: "e1",
        responseSource: "edge",
      });
      expect(retryableChunkPath(chunkError("error"))).toBeNull();
      timings.mockReturnValue({ ...gateway, responseStatus: 404 });
      expect(retryableChunkPath(chunkError("error"))).toBeNull();
    } finally {
      timings.mockRestore();
    }
  });

  it("wraps a webpack runtime once even if instrumentation runs again", async () => {
    const flaky = flakyEnsureChunk([chunkError("error"), chunkError("error")]);
    const runtime: WebpackChunkRuntime = { e: flaky.ensureChunk };
    installChunkLoadRetry(runtime, readyEnvironment());
    installChunkLoadRetry(runtime, readyEnvironment());

    // Double wrapping would retry the retry (3 calls); one wrapper makes 2.
    await expect(runtime.e(111787)).rejects.toThrow("Loading chunk 111787");
    expect(flaky.calls()).toBe(2);
  });

  describe("a download that hangs (prod hkF-Yy2OrfEKYymq)", () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });
    afterEach(() => {
      jest.useRealTimers();
    });

    async function pass(ms: number): Promise<void> {
      jest.advanceTimersByTime(ms);
      for (let tick = 0; tick < 10; tick++) {
        await Promise.resolve();
      }
    }

    /** webpack's runtime with one chunk whose downloads the test ends. */
    function hangingRuntime(): {
      runtime: WebpackChunkRuntime;
      copies: string[];
      end: PromiseWithResolvers<void>[];
    } {
      const copies: string[] = [];
      const end: PromiseWithResolvers<void>[] = [];
      return {
        copies,
        end,
        runtime: {
          p: "/_next/",
          u: () => "static/chunks/111787.29ce893a04249802.js",
          e: () => {
            const download = Promise.withResolvers<void>();
            end.push(download);
            return download.promise;
          },
          l: (url) => {
            copies.push(url);
          },
        },
      };
    }

    it("loads a second copy once our hub answers, and the importer gets the chunk", async () => {
      const { runtime, copies, end } = hangingRuntime();
      const answers = [false, true, true];
      installChunkLoadRetry(runtime, {
        ...readyEnvironment(),
        isLineAnswering: async () => answers.shift() ?? true,
      });
      const loaded = runtime.e(111787);
      await pass(4_900);
      expect(answers).toHaveLength(3);
      await pass(200);
      // The line itself is silent: a second copy would hang as well.
      expect(answers).toHaveLength(2);
      expect(copies).toEqual([]);
      await pass(3_000);
      expect(copies).toEqual([
        expect.stringMatching(
          /^\/_next\/static\/chunks\/111787\.29ce893a04249802\.js\?vibe-retry=/,
        ),
      ]);
      await pass(60_000);
      expect(copies).toHaveLength(1);
      // A lost script of either copy waits for what becomes of the chunk.
      const record = chunkRetryFor(CHUNK_PATH);
      expect(record?.retryStartedAt).toBeNull();
      end[0]?.resolve();
      await loaded;
      expect(await record?.settlement).toBe(true);
    });

    it("asks for the second copy under the name Flight gave webpack after the install", async () => {
      const { runtime, copies, end } = hangingRuntime();
      // The runtime compares ids with ===, so a string id misses every entry.
      runtime.u = (id): string =>
        id === 111787
          ? "static/chunks/111787.29ce893a04249802.js"
          : `static/chunks/locales/build-x/${id}.js`;
      installChunkLoadRetry(runtime, {
        ...readyEnvironment(),
        isLineAnswering: async () => true,
      });
      const runtimeName = runtime.u;
      runtime.u = (id): string =>
        id === "111787"
          ? "static/chunks/111787.29ce893a04249802.js"
          : (runtimeName?.(id) ?? "");
      const loaded = runtime.e("111787");
      await pass(5_100);
      expect(copies).toEqual([
        expect.stringMatching(
          /^\/_next\/static\/chunks\/111787\.29ce893a04249802\.js\?vibe-retry=/,
        ),
      ]);
      end[0]?.resolve();
      await loaded;
    });

    it("leaves a download alone that arrives in time or waits in the background", async () => {
      const { runtime, copies, end } = hangingRuntime();
      const isLineAnswering = mock(async () => true);
      let ready = true;
      installChunkLoadRetry(runtime, {
        ...readyEnvironment(),
        isReady: () => ready,
        isLineAnswering,
      });
      const loaded = runtime.e(111787);
      end[0]?.resolve();
      await loaded;
      await pass(20_000);
      ready = false;
      void runtime.e(222);
      await pass(20_000);
      expect(isLineAnswering).not.toHaveBeenCalled();
      expect(copies).toEqual([]);
    });

    it("still retries when the hanging download fails, and says that a copy ran", async () => {
      const { runtime, copies, end } = hangingRuntime();
      installChunkLoadRetry(runtime, {
        ...readyEnvironment(),
        isLineAnswering: async () => true,
      });
      const loaded = runtime.e(111787);
      const outcome = loaded.then(
        () => null,
        (error: Error) => error,
      );
      await pass(5_000);
      const whileHanging = chunkRetryFor(CHUNK_PATH);
      end[0]?.reject(chunkError("error"));
      await pass(0);
      expect(end).toHaveLength(2);
      await pass(5_000);
      expect(copies).toHaveLength(2);
      end[1]?.reject(chunkError("error"));
      const error = await outcome;
      expect(error?.name).toBe("ChunkLoadError");
      expect(
        error && chunkAttemptEvidence(error)?.webpackSecondCopyStartedAtMs,
      ).toEqual(expect.any(Number));
      expect(await whileHanging?.settlement).toBe(false);
      expect(await chunkRetryFor(CHUNK_PATH)?.settlement).toBe(false);
    });
  });
});
