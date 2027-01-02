import { afterEach, beforeEach, describe, expect, it } from "bun:test";

import { fingerprintFromEvidence } from "../../../logger/fingerprint-evidence";
import {
  isClientOperationalOutcome,
  OperationalOutcome,
} from "../../../logger/operational-outcomes";
import type { EndpointLogger, LoggerMetadata } from "../../../logger/types";
import {
  classifyWebStorageEnvironment,
  createIndexedDbBackend,
  createLargeStorage,
  getLocalItem,
  isIndexedDbServerLostError,
  type LargeStoreBackend,
  type LargeStoreResult,
  removeLocalItem,
  resetQuotaOverflowForTests,
  resetWebStorageFallbackForTests,
  setIndexedDbBackendForTests,
  setLocalItem,
  storage,
  type WebStorageEnvironment,
} from "./storage";

interface LoggedCall {
  level: "error" | "warn" | "info";
  message: string;
  context: LoggerMetadata;
}

function createCapturingLogger(
  calls: LoggedCall[],
  captureInfo = false,
): EndpointLogger {
  return {
    info: (message, context) => {
      if (captureInfo) {
        calls.push({ level: "info", message, context });
      }
    },
    vibe: () => undefined,
    debug: () => undefined,
    isDebugEnabled: false,
    error: (message, context) => {
      calls.push({ level: "error", message, context });
    },
    warn: (message, context) => {
      calls.push({ level: "warn", message, context });
    },
  };
}

/** Web Storage stand-in with an optional character quota. */
class FakeLocalStorage {
  readonly items = new Map<string, string>();
  constructor(private readonly quotaChars = Number.POSITIVE_INFINITY) {}
  get length(): number {
    return this.items.size;
  }
  key(index: number): string | null {
    return [...this.items.keys()][index] ?? null;
  }
  getItem(key: string): string | null {
    return this.items.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    let used = key.length + value.length;
    for (const [k, v] of this.items) {
      if (k !== key) {
        used += k.length + v.length;
      }
    }
    if (used > this.quotaChars) {
      const error = new Error("The quota has been exceeded.");
      error.name = "QuotaExceededError";
      // oxlint-disable-next-line no-restricted-syntax -- mimics DOMException from localStorage.setItem
      throw error;
    }
    this.items.set(key, value);
  }
  removeItem(key: string): void {
    this.items.delete(key);
  }
}

const ok = <T>(value: T): Promise<LargeStoreResult<T>> =>
  Promise.resolve({ ok: true, value });

function createMemoryBackend(failPut = false): {
  backend: LargeStoreBackend;
  data: Map<string, string>;
} {
  const data = new Map<string, string>();
  return {
    data,
    backend: {
      get: (key) => ok(data.get(key) ?? null),
      put: (key, value) => {
        if (failPut) {
          return Promise.resolve({
            ok: false,
            error: "QuotaExceededError",
            stage: "transaction-abort",
          });
        }
        data.set(key, value);
        return ok(true);
      },
      delete: (key) => {
        data.delete(key);
        return ok(true);
      },
      usage: () =>
        Promise.resolve({ originUsageBytes: 1, originQuotaBytes: 2 }),
    },
  };
}

function installLocalStorage(fake: FakeLocalStorage | undefined | null): void {
  Object.defineProperty(globalThis, "localStorage", {
    value: fake,
    configurable: true,
    writable: true,
  });
}

describe("largeStorage (IndexedDB with localStorage migration)", () => {
  let calls: LoggedCall[];
  let logger: EndpointLogger;

  beforeEach(() => {
    calls = [];
    logger = createCapturingLogger(calls);
  });

  afterEach(() => {
    installLocalStorage(undefined);
  });

  it("stores values bigger than the localStorage quota in the backend", async () => {
    const local = new FakeLocalStorage(1000);
    installLocalStorage(local);
    const { backend, data } = createMemoryBackend();
    const store = createLargeStorage(() => backend);

    const big = "x".repeat(10_000);
    await store.setItem("incognito_messages", big, logger);

    expect(data.get("incognito_messages")).toBe(big);
    expect(local.items.has("incognito_messages")).toBe(false);
    expect(await store.getItem("incognito_messages", logger)).toBe(big);
    expect(calls).toEqual([]);
  });

  it("reads a legacy localStorage value and moves it to the backend", async () => {
    const local = new FakeLocalStorage();
    local.items.set("chat-draft:abc-attachments", "[legacy]");
    installLocalStorage(local);
    const { backend, data } = createMemoryBackend();
    const store = createLargeStorage(() => backend);

    expect(await store.getItem("chat-draft:abc-attachments", logger)).toBe(
      "[legacy]",
    );
    expect(data.get("chat-draft:abc-attachments")).toBe("[legacy]");
    expect(local.items.has("chat-draft:abc-attachments")).toBe(false);
    expect(calls).toEqual([]);
  });

  it("answers a read as empty when the browser aborts creating the database", async () => {
    const descriptor = Object.getOwnPropertyDescriptor(globalThis, "indexedDB");
    let oldVersion = 0;
    Object.defineProperty(globalThis, "indexedDB", {
      configurable: true,
      value: {
        open: () => {
          const opening = Object.assign(new EventTarget(), {
            result: { objectStoreNames: { contains: () => true } },
            error: new DOMException("The connection was closed.", "AbortError"),
          });
          queueMicrotask(() => {
            opening.dispatchEvent(
              Object.assign(new Event("upgradeneeded"), { oldVersion }),
            );
            opening.dispatchEvent(new Event("error"));
          });
          return opening;
        },
      },
    });

    try {
      const backend = createIndexedDbBackend();
      expect(await backend?.get("incognito_messages")).toEqual({
        ok: true,
        value: null,
      });
      // The write is lost either way, and an existing database holds data.
      expect((await backend?.put("incognito_messages", "x"))?.ok).toBe(false);
      oldVersion = 1;
      expect((await backend?.get("incognito_messages"))?.ok).toBe(false);
    } finally {
      if (descriptor) {
        Object.defineProperty(globalThis, "indexedDB", descriptor);
      } else {
        Reflect.deleteProperty(globalThis, "indexedDB");
      }
    }
  });

  it("reads the schema another tab committed during a missing-store repair", async () => {
    const requestedVersions: Array<number | undefined> = [];
    const descriptor = Object.getOwnPropertyDescriptor(globalThis, "indexedDB");
    const initialDb = {
      objectStoreNames: { contains: () => false },
      version: 1,
      close: () => undefined,
    };
    const currentDb = Object.assign(new EventTarget(), {
      objectStoreNames: { contains: () => true },
      version: 3,
      transaction: () => ({
        objectStore: () => ({
          get: () => {
            const read = Object.assign(new EventTarget(), { result: "stored" });
            queueMicrotask(() => read.dispatchEvent(new Event("success")));
            return read;
          },
        }),
      }),
    });
    Object.defineProperty(globalThis, "indexedDB", {
      configurable: true,
      value: {
        open: (_name: string, version?: number) => {
          requestedVersions.push(version);
          const opening = Object.assign(new EventTarget(), {
            result: requestedVersions.length === 1 ? initialDb : currentDb,
            error: new DOMException("A newer version exists", "VersionError"),
          });
          queueMicrotask(() =>
            opening.dispatchEvent(new Event(version === 2 ? "error" : "success")),
          );
          return opening;
        },
      },
    });

    try {
      const store = createLargeStorage(() => createIndexedDbBackend());
      expect(await store.getItem("incognito_messages", logger)).toBe("stored");
      expect(requestedVersions).toEqual([undefined, 2, undefined]);
      expect(calls).toEqual([]);
    } finally {
      if (descriptor) {
        Object.defineProperty(globalThis, "indexedDB", descriptor);
      } else {
        Reflect.deleteProperty(globalThis, "indexedDB");
      }
    }
  });

  it("reports which versions a repair opened when the store is still missing", async () => {
    const descriptor = Object.getOwnPropertyDescriptor(globalThis, "indexedDB");
    let opened = 0;
    Object.defineProperty(globalThis, "indexedDB", {
      configurable: true,
      value: {
        open: () => {
          opened += 1;
          const opening = Object.assign(new EventTarget(), {
            result: {
              objectStoreNames: { contains: () => false, length: opened - 1 },
              version: opened,
              close: () => undefined,
            },
          });
          queueMicrotask(() => opening.dispatchEvent(new Event("success")));
          return opening;
        },
      },
    });
    try {
      const store = createLargeStorage(() => createIndexedDbBackend());
      expect(await store.getItem("incognito_messages", logger)).toBeNull();
      expect(calls[0]?.context).toMatchObject({
        indexedDbStage: "store-missing",
        indexedDbOpenUpgradeStarted: false,
        indexedDbRequestedVersion: 2,
        indexedDbOpenedVersion: 2,
        indexedDbStoreCount: 1,
      });
    } finally {
      if (descriptor) {
        Object.defineProperty(globalThis, "indexedDB", descriptor);
      } else {
        Reflect.deleteProperty(globalThis, "indexedDB");
      }
    }
  });

  it("keeps the legacy value readable and reports when the move fails", async () => {
    const local = new FakeLocalStorage();
    local.items.set("incognito_messages", "{}");
    installLocalStorage(local);
    const { backend } = createMemoryBackend(true);
    const store = createLargeStorage(() => backend);

    expect(await store.getItem("incognito_messages", logger)).toBe("{}");
    expect(local.items.get("incognito_messages")).toBe("{}");
    expect(calls).toHaveLength(1);
    // Nothing is lost (still readable from localStorage), so it is a warning
    expect(calls[0]?.level).toBe("warn");
    expect(calls[0]?.message).toBe("[storage] indexedDB.migrate failed");
  });

  it("reports a failed backend write as an error with usage context", async () => {
    installLocalStorage(new FakeLocalStorage());
    const { backend } = createMemoryBackend(true);
    const store = createLargeStorage(() => backend);

    await store.setItem("incognito_messages", "{}", logger);

    expect(calls).toHaveLength(1);
    expect(calls[0]?.level).toBe("error");
    expect(calls[0]?.message).toBe("[storage] indexedDB.set failed");
    expect(calls[0]?.context).toMatchObject({
      key: "incognito_messages",
      valueLength: 2,
      originQuotaBytes: 2,
      indexedDbStage: "transaction-abort",
    });
  });

  it("reports a hidden write request that lost its transaction when the page leaves before the retry (prod M0R6EE2tiQE0zur0)", async () => {
    const open = new EventTarget();
    const request = new EventTarget();
    const transaction = new EventTarget();
    Object.assign(transaction, {
      error: null,
      durability: "default",
      objectStore: () => ({
        put: (): EventTarget => {
          queueMicrotask(() => {
            request.dispatchEvent(new Event("error"));
            transaction.dispatchEvent(new Event("error"));
          });
          return request;
        },
      }),
    });
    Object.assign(request, {
      error: new DOMException(
        "Attempt to delete range from database without an in-progress transaction",
        "UnknownError",
      ),
    });
    Object.assign(open, {
      result: Object.assign(new EventTarget(), {
        objectStoreNames: { contains: () => true },
        version: 1,
        transaction: () => transaction,
      }),
    });
    const original = Object.getOwnPropertyDescriptor(globalThis, "indexedDB");
    const originalDoc = Object.getOwnPropertyDescriptor(globalThis, "document");
    const originalWin = Object.getOwnPropertyDescriptor(globalThis, "window");
    const winTarget = new EventTarget();
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: Object.assign(new EventTarget(), { visibilityState: "hidden" }),
    });
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: winTarget,
    });
    Object.defineProperty(globalThis, "indexedDB", {
      configurable: true,
      value: {
        open: () => {
          queueMicrotask(() => open.dispatchEvent(new Event("success")));
          return open;
        },
      },
    });
    try {
      const backend = createIndexedDbBackend();
      const store = createLargeStorage(() => backend);
      await store.setItem("incognito_messages", "{}", logger);
      // Queued for the foreground retry, not reported yet.
      expect(calls).toHaveLength(0);
      // A back-forward cache pagehide keeps it queued.
      winTarget.dispatchEvent(
        Object.assign(new Event("pagehide"), { persisted: true }),
      );
      await new Promise((resolve) => setTimeout(resolve, 0));
      expect(calls).toHaveLength(0);
      winTarget.dispatchEvent(
        Object.assign(new Event("pagehide"), { persisted: false }),
      );
      await new Promise((resolve) => setTimeout(resolve, 0));
      expect(calls).toHaveLength(1);
      expect(calls[0]?.level).toBe("error");
      expect(calls[0]?.context).toMatchObject({
        errorName: "UnknownError",
        errorMessage:
          "Attempt to delete range from database without an in-progress transaction",
        indexedDbStage: "write-request",
        indexedDbRequestSucceeded: false,
        indexedDbDurability: "default",
        indexedDbConnectionState: "open",
        indexedDbVersion: 1,
        indexedDbPageVisibility: "hidden",
        indexedDbRetainedForPage: true,
      });
    } finally {
      if (originalDoc) {
        Object.defineProperty(globalThis, "document", originalDoc);
      } else {
        Reflect.deleteProperty(globalThis, "document");
      }
      if (originalWin) {
        Object.defineProperty(globalThis, "window", originalWin);
      } else {
        Reflect.deleteProperty(globalThis, "window");
      }
      if (original) {
        Object.defineProperty(globalThis, "indexedDB", original);
      } else {
        Reflect.deleteProperty(globalThis, "indexedDB");
      }
    }
  });

  it("reports a commit abort with the request and database lifecycle evidence", async () => {
    const originalDocument = Object.getOwnPropertyDescriptor(
      globalThis,
      "document",
    );
    const page: { visibilityState: DocumentVisibilityState } = {
      visibilityState: "visible",
    };
    const request = new EventTarget();
    const transaction = Object.assign(new EventTarget(), {
      error: new DOMException(
        "Internal error committing transaction.",
        "OperationError",
      ),
      durability: "default",
      objectStore: () => ({
        put: (): EventTarget => {
          queueMicrotask(() => {
            request.dispatchEvent(new Event("success"));
            page.visibilityState = "hidden";
            transaction.dispatchEvent(new Event("abort"));
          });
          return request;
        },
      }),
    });
    const open = Object.assign(new EventTarget(), {
      result: Object.assign(new EventTarget(), {
        version: 3,
        objectStoreNames: { contains: () => true },
        transaction: () => transaction,
      }),
    });
    const original = Object.getOwnPropertyDescriptor(globalThis, "indexedDB");
    Object.defineProperty(globalThis, "indexedDB", {
      configurable: true,
      value: {
        open: () => {
          queueMicrotask(() => open.dispatchEvent(new Event("success")));
          return open;
        },
      },
    });
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: page,
    });
    try {
      const backend = createIndexedDbBackend();
      const store = createLargeStorage(() => backend);
      await store.setItem("incognito_messages", "fixture", logger);
      expect(calls[0]?.context).toMatchObject({
        indexedDbStage: "transaction-abort",
        indexedDbRequestSucceeded: true,
        indexedDbRequestSucceededAfterMs: expect.any(Number),
        indexedDbRequestSucceededVisibility: "visible",
        indexedDbTransactionStartVisibility: "visible",
        indexedDbPageVisibility: "hidden",
        indexedDbDurability: "default",
        indexedDbConnectionAgeMs: expect.any(Number),
        indexedDbConnectionState: "open",
        indexedDbVersion: 3,
      });
    } finally {
      if (originalDocument) {
        Object.defineProperty(globalThis, "document", originalDocument);
      } else {
        Reflect.deleteProperty(globalThis, "document");
      }
      if (original) {
        Object.defineProperty(globalThis, "indexedDB", original);
      } else {
        Reflect.deleteProperty(globalThis, "indexedDB");
      }
    }
  });

  it.each([
    ["UnknownError", true, 2],
    ["UnknownError", false, 2],
    ["InvalidStateError", true, 3],
    ["InvalidStateError", false, 3],
  ])(
    "shares bounded retries after IndexedDB open fails (%s, recovers: %s)",
    async (errorName, recovered, expectedOpens) => {
      installLocalStorage(new FakeLocalStorage());
      let openCalls = 0;
      let readCalls = 0;
      const database = Object.assign(new EventTarget(), {
        objectStoreNames: { contains: () => true },
        transaction: () => ({
          objectStore: (): { get: () => EventTarget } => ({
            get: (): EventTarget => {
              readCalls += 1;
              const request = Object.assign(new EventTarget(), {
                result: "[saved]",
              });
              queueMicrotask(() => request.dispatchEvent(new Event("success")));
              return request;
            },
          }),
        }),
      });
      const original = Object.getOwnPropertyDescriptor(globalThis, "indexedDB");
      Object.defineProperty(globalThis, "indexedDB", {
        configurable: true,
        value: {
          open: () => {
            openCalls += 1;
            const failed = openCalls < expectedOpens || !recovered;
            const request = Object.assign(new EventTarget(), {
              error: failed
                ? new DOMException(
                    errorName === "InvalidStateError"
                      ? "A mutation operation was attempted on a database that did not allow mutations."
                      : "Internal error.",
                    errorName,
                  )
                : null,
              result: database,
            });
            queueMicrotask(() =>
              request.dispatchEvent(new Event(failed ? "error" : "success")),
            );
            return request;
          },
        },
      });
      try {
        const backend = createIndexedDbBackend({
          serverLostRetryDelaysMs: [1, 1],
        });
        const store = createLargeStorage(() => backend);
        const values = await Promise.all([
          store.getItem("incognito_messages", logger),
          store.getItem("incognito_threads", logger),
        ]);
        expect(openCalls).toBe(expectedOpens);
        if (recovered) {
          expect(values).toEqual(["[saved]", "[saved]"]);
          expect(readCalls).toBe(2);
          expect(calls).toEqual([]);
        } else {
          expect(values).toEqual([null, null]);
          expect(readCalls).toBe(0);
          if (errorName === "UnknownError") {
            // Nothing was ever stored here, so nothing is out of reach.
            expect(calls).toEqual([]);
            setLocalItem("vibe-idb-used", "1", logger);
            await store.getItem("incognito_messages", logger);
            await store.getItem("incognito_threads", logger);
          }
          expect(calls).toHaveLength(2);
          for (const call of calls) {
            expect(call.context).toMatchObject({
              errorName,
              indexedDbStage: "open-request",
              indexedDbOpenRetried: true,
              indexedDbOpenRequestElapsedMs: expect.any(Number),
              indexedDbOpenUpgradeStarted: false,
            });
          }
        }
      } finally {
        if (original) {
          Object.defineProperty(globalThis, "indexedDB", original);
        } else {
          Reflect.deleteProperty(globalThis, "indexedDB");
        }
      }
    },
  );

  it("backs off open retries when Safari loses its IndexedDB server connection", async () => {
    installLocalStorage(new FakeLocalStorage());
    expect(
      isIndexedDbServerLostError(
        new DOMException(
          "Connection to Indexed Database server lost. Refresh the page to try again",
          "UnknownError",
        ),
      ),
    ).toBe(true);
    expect(
      isIndexedDbServerLostError(
        new DOMException("Internal error.", "UnknownError"),
      ),
    ).toBe(false);
    expect(
      isIndexedDbServerLostError(
        new DOMException(
          "Connection to Indexed Database server lost.",
          "QuotaExceededError",
        ),
      ),
    ).toBe(false);

    let openCalls = 0;
    const database = Object.assign(new EventTarget(), {
      objectStoreNames: { contains: () => true },
      version: 1,
      close: () => undefined,
      transaction: () => ({
        objectStore: (): { get: () => EventTarget } => ({
          get: (): EventTarget => {
            const request = Object.assign(new EventTarget(), {
              result: "[recovered-folders]",
            });
            queueMicrotask(() => request.dispatchEvent(new Event("success")));
            return request;
          },
        }),
      }),
    });
    const original = Object.getOwnPropertyDescriptor(globalThis, "indexedDB");
    Object.defineProperty(globalThis, "indexedDB", {
      configurable: true,
      value: {
        open: () => {
          openCalls += 1;
          const failed = openCalls < 3;
          const request = Object.assign(new EventTarget(), {
            error: failed
              ? new DOMException(
                  "Connection to Indexed Database server lost. Refresh the page to try again",
                  "UnknownError",
                )
              : null,
            result: database,
          });
          queueMicrotask(() =>
            request.dispatchEvent(new Event(failed ? "error" : "success")),
          );
          return request;
        },
      },
    });
    try {
      const backend = createIndexedDbBackend({
        serverLostRetryDelaysMs: [10, 15],
      });
      const store = createLargeStorage(() => backend);
      const startedAt = Date.now();
      const value = await store.getItem("incognito_folders", logger);
      expect(Date.now() - startedAt).toBeGreaterThanOrEqual(20);
      expect(openCalls).toBe(3);
      expect(value).toBe("[recovered-folders]");
      expect(calls).toEqual([]);
    } finally {
      if (original) {
        Object.defineProperty(globalThis, "indexedDB", original);
      } else {
        Reflect.deleteProperty(globalThis, "indexedDB");
      }
    }
  });

  it("reports an IndexedDB open failure on reads and keeps legacy data readable", async () => {
    const local = new FakeLocalStorage();
    local.items.set("incognito_messages", "[legacy]");
    installLocalStorage(local);
    const { backend } = createMemoryBackend();
    backend.get = (): ReturnType<LargeStoreBackend["get"]> =>
      Promise.resolve({
        ok: false,
        error: "QuotaExceededError",
        stage: "open-request",
      });
    const store = createLargeStorage(() => backend);

    expect(await store.getItem("incognito_messages", logger)).toBe("[legacy]");
    expect(calls[0]?.context).toMatchObject({
      quotaExceeded: true,
      originUsageBytes: 1,
      originQuotaBytes: 2,
      indexedDbStage: "open-request",
      fallbackValueFound: true,
    });
    expect(await store.getItem("incognito_threads", logger)).toBeNull();
    expect(calls[1]?.context).toMatchObject({
      indexedDbStage: "open-request",
      fallbackValueFound: false,
    });
  });

  it.each([true, false])(
    "retries an aborted IndexedDB read open once and retains its warning (%s)",
    async (recovered) => {
      installLocalStorage(new FakeLocalStorage());
      const { backend } = createMemoryBackend();
      let reads = 0;
      backend.get = (): ReturnType<LargeStoreBackend["get"]> => {
        reads++;
        return Promise.resolve(
          reads === 2 && recovered
            ? { ok: true, value: "[saved attachment]" }
            : {
                ok: false,
                error: new DOMException(
                  "The operation was aborted.",
                  "AbortError",
                ),
                stage: "open-request",
              },
        );
      };
      const store = createLargeStorage(() => backend);
      const result = await store.getItem("incognito_attachments", logger);
      expect(result).toBe(recovered ? "[saved attachment]" : null);
      expect(reads).toBe(2);
      expect(calls).toHaveLength(1);
      expect(calls[0]?.context).toMatchObject({
        errorName: "AbortError",
        indexedDbStage: "open-request",
        indexedDbReadRetryRecovered: recovered,
      });
    },
  );

  it.each([true, false])(
    "counts an open abort that arrives after a hidden spell as the hidden-tab read (prod Sm4R8jqe_DSwzOl4, recovered %s)",
    async (recovered) => {
      // iOS GSA 12-17 22:00: the upgrade open aborted after 129.5 s while the
      // page was visible again; the retry read the value.
      installLocalStorage(new FakeLocalStorage());
      const captured: LoggedCall[] = [];
      const infoLogger = createCapturingLogger(captured, true);
      const { backend } = createMemoryBackend();
      let reads = 0;
      backend.get = (): ReturnType<LargeStoreBackend["get"]> => {
        reads++;
        return Promise.resolve(
          reads === 2 && recovered
            ? { ok: true, value: "[saved attachment]" }
            : {
                ok: false,
                error: new DOMException(
                  "The operation was aborted.",
                  "AbortError",
                ),
                stage: "open-request",
                openRequest: {
                  elapsedMs: 129_569,
                  upgradeStarted: true,
                  hiddenDuringRequest: true,
                },
              },
        );
      };
      const store = createLargeStorage(() => backend);
      const result = await store.getItem("incognito_attachments", infoLogger);
      expect(result).toBe(recovered ? "[saved attachment]" : null);
      expect(reads).toBe(2);
      if (recovered) {
        expect(captured).toEqual([
          {
            level: "info",
            message: OperationalOutcome.INDEXED_DB_HIDDEN_READ_RECOVERED,
            context: { key: "incognito_attachments" },
          },
        ]);
      } else {
        expect(captured).toHaveLength(1);
        expect(captured[0]).toMatchObject({
          level: "warn",
          context: {
            indexedDbStage: "open-request",
            indexedDbOpenHiddenDuringRequest: true,
            indexedDbReadRetryRecovered: false,
          },
        });
      }
    },
  );

  it("reconnects concurrent reads on a closing database and keeps the new connection", async () => {
    installLocalStorage(new FakeLocalStorage());
    const closing = Object.assign(new EventTarget(), {
      objectStoreNames: { contains: () => true },
      version: 1,
      transaction: () => {
        throw new DOMException(
          "Failed to execute 'transaction' on 'IDBDatabase': The database connection is closing.",
          "InvalidStateError",
        );
      },
    });
    const fresh = Object.assign(new EventTarget(), {
      objectStoreNames: { contains: () => true },
      version: 1,
      transaction: () => ({
        objectStore: () => ({
          get: (key: string) => {
            const request = Object.assign(new EventTarget(), {
              result: `[value for ${key}]`,
            });
            queueMicrotask(() => request.dispatchEvent(new Event("success")));
            return request;
          },
        }),
      }),
    });
    let opens = 0;
    const original = Object.getOwnPropertyDescriptor(globalThis, "indexedDB");
    Object.defineProperty(globalThis, "indexedDB", {
      configurable: true,
      value: {
        open: () => {
          opens++;
          const request = Object.assign(new EventTarget(), {
            result: opens === 1 ? closing : fresh,
          });
          queueMicrotask(() => request.dispatchEvent(new Event("success")));
          return request;
        },
      },
    });
    try {
      const backend = createIndexedDbBackend();
      const store = createLargeStorage(() => backend);
      expect(
        await Promise.all([
          store.getItem("incognito_threads", logger),
          store.getItem("incognito_folders", logger),
        ]),
      ).toEqual([
        "[value for incognito_threads]",
        "[value for incognito_folders]",
      ]);
      expect(opens).toBe(2);
      expect(calls).toHaveLength(2);
      for (const warning of calls) {
        expect(warning).toMatchObject({
          level: "warn",
          message: "[storage] indexedDB.get failed",
          context: {
            errorName: "InvalidStateError",
            indexedDbStage: "transaction-setup",
            indexedDbReadRetryRecovered: true,
          },
        });
      }

      closing.dispatchEvent(new Event("close"));
      expect(await store.getItem("incognito_threads", logger)).toBe(
        "[value for incognito_threads]",
      );
      expect(opens).toBe(2);
    } finally {
      if (original) {
        Object.defineProperty(globalThis, "indexedDB", original);
      } else {
        Reflect.deleteProperty(globalThis, "indexedDB");
      }
    }
  });

  it.each([
    ["an UnknownError", new DOMException("transaction aborted", "UnknownError")],
    ["no error object", null],
  ])("reopens IndexedDB after WebKit rolls back a commit whose put succeeded with %s (prod BLJ3Ray5Lq6jVpFN)", async (_label, abortError) => {
    function database(abort: boolean): EventTarget & {
      closed: boolean;
      close: () => void;
    } {
      const db = Object.assign(new EventTarget(), {
        closed: false,
        close: () => {
          db.closed = true;
        },
        objectStoreNames: { contains: () => true },
        version: 1,
        transaction: () => {
          const tx = Object.assign(new EventTarget(), {
            durability: "default",
            error: abort ? abortError : null,
            objectStore: () => ({
              put: () => {
                const request = Object.assign(new EventTarget(), {
                  error: null,
                });
                queueMicrotask(() => {
                  request.dispatchEvent(new Event("success"));
                  tx.dispatchEvent(new Event(abort ? "abort" : "complete"));
                });
                return request;
              },
            }),
          });
          return tx;
        },
      });
      return db;
    }
    const broken = database(true);
    const fresh = database(false);
    let opens = 0;
    const original = Object.getOwnPropertyDescriptor(globalThis, "indexedDB");
    Object.defineProperty(globalThis, "indexedDB", {
      configurable: true,
      value: {
        open: () => {
          opens++;
          const request = Object.assign(new EventTarget(), {
            result: opens === 1 ? broken : fresh,
          });
          queueMicrotask(() => request.dispatchEvent(new Event("success")));
          return request;
        },
      },
    });
    try {
      const backend = createIndexedDbBackend();
      expect(await backend?.put("incognito_threads", "[]")).toMatchObject({
        ok: false,
        stage: "transaction-abort",
      });
      expect(broken.closed).toBe(true);
      expect(await backend?.put("incognito_threads", "[]")).toEqual({
        ok: true,
        value: true,
      });
      expect(opens).toBe(2);
    } finally {
      if (original) {
        Object.defineProperty(globalThis, "indexedDB", original);
      } else {
        Reflect.deleteProperty(globalThis, "indexedDB");
      }
    }
  });

  it("closes a blocked IndexedDB open that finishes after the next reader succeeds", async () => {
    let abandonedClosed = false;
    const abandoned = Object.assign(new EventTarget(), {
      close: () => {
        abandonedClosed = true;
      },
    });
    const active = Object.assign(new EventTarget(), {
      objectStoreNames: { contains: () => true },
      version: 1,
      transaction: () => ({
        objectStore: () => ({
          get: () => {
            const request = Object.assign(new EventTarget(), {
              result: "draft",
            });
            queueMicrotask(() => request.dispatchEvent(new Event("success")));
            return request;
          },
        }),
      }),
    });
    const blocked = Object.assign(new EventTarget(), { result: abandoned });
    const original = Object.getOwnPropertyDescriptor(globalThis, "indexedDB");
    let opens = 0;
    Object.defineProperty(globalThis, "indexedDB", {
      configurable: true,
      value: {
        open: () => {
          opens += 1;
          if (opens === 1) {
            queueMicrotask(() => blocked.dispatchEvent(new Event("blocked")));
            return blocked;
          }
          const request = Object.assign(new EventTarget(), { result: active });
          queueMicrotask(() => request.dispatchEvent(new Event("success")));
          return request;
        },
      },
    });
    try {
      const backend = createIndexedDbBackend();
      expect(await backend?.get("draft")).toMatchObject({
        ok: false,
        stage: "open-blocked",
      });
      expect(await backend?.get("draft")).toEqual({ ok: true, value: "draft" });
      blocked.dispatchEvent(new Event("success"));
      expect(abandonedClosed).toBe(true);
      expect(await backend?.get("draft")).toEqual({ ok: true, value: "draft" });
      expect(opens).toBe(2);
    } finally {
      if (original) {
        Object.defineProperty(globalThis, "indexedDB", original);
      } else {
        Reflect.deleteProperty(globalThis, "indexedDB");
      }
    }
  });

  it("counts an unopenable IndexedDB backing store and keeps values in localStorage", async () => {
    const local = new FakeLocalStorage();
    installLocalStorage(local);
    const { backend } = createMemoryBackend();
    const broken = (): Promise<{
      ok: false;
      error: DOMException;
      stage: "open-request";
    }> =>
      Promise.resolve({
        ok: false,
        error: new DOMException(
          "Internal error opening backing store for indexedDB.open.",
          "UnknownError",
        ),
        stage: "open-request",
      });
    backend.put = broken;
    backend.delete = broken;
    backend.get = broken;
    const outcomes: string[] = [];
    logger.info = (message) => {
      outcomes.push(message);
    };
    const store = createLargeStorage(() => backend);

    await store.setItem("incognito_messages", "[msg]", logger);
    expect(local.items.get("incognito_messages")).toBe("[msg]");
    expect(await store.getItem("incognito_messages", logger)).toBe("[msg]");
    await store.removeItem("incognito_messages", logger);
    expect(local.items.has("incognito_messages")).toBe(false);
    expect(calls).toEqual([]);
    expect(outcomes).toEqual([
      OperationalOutcome.INDEXED_DB_BACKING_STORE_UNAVAILABLE,
      OperationalOutcome.INDEXED_DB_BACKING_STORE_UNAVAILABLE,
      OperationalOutcome.INDEXED_DB_BACKING_STORE_UNAVAILABLE,
    ]);
  });

  it("saves an oversized draft when IndexedDB returns after both stores refused it", async () => {
    const key = "chat-draft:large-fixture-attachments";
    const draft = "x".repeat(1_000);
    installLocalStorage(new FakeLocalStorage(100));
    const { backend, data } = createMemoryBackend();
    const put = backend.put;
    const doc = new EventTarget();
    const original = Object.getOwnPropertyDescriptor(globalThis, "document");
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: Object.assign(doc, { visibilityState: "visible" }),
    });
    backend.put = async () => ({
      ok: false,
      error: new DOMException(
        "Internal error opening backing store for indexedDB.open.",
        "UnknownError",
      ),
      stage: "open-request",
    });
    try {
      const store = createLargeStorage(() => backend);
      await store.setItem(key, draft, logger);
      expect(await store.getItem(key, logger)).toBe(draft);
      expect(data.has(key)).toBe(false);
      doc.dispatchEvent(new Event("visibilitychange"));
      await Bun.sleep(0);
      backend.put = put;
      doc.dispatchEvent(new Event("visibilitychange"));
      await Bun.sleep(0);
      expect(data.get(key)).toBe(draft);
      expect(await createLargeStorage(() => backend).getItem(key, logger)).toBe(draft);
    } finally {
      resetQuotaOverflowForTests();
      if (original) {
        Object.defineProperty(globalThis, "document", original);
      } else {
        Reflect.deleteProperty(globalThis, "document");
      }
    }
  });

  it("keeps edits and deletes readable in the page when WebKit cannot open its database file", async () => {
    installLocalStorage(new FakeLocalStorage());
    const { backend, data } = createMemoryBackend();
    const put = backend.put;
    const remove = backend.delete;
    const fileFailure = {
      ok: false,
      stage: "open-request",
      error: new DOMException(
        "Unable to open database file on disk",
        "UnknownError",
      ),
    } as const;
    backend.put = async () => fileFailure;
    backend.delete = async () => fileFailure;
    data.set("incognito_threads", "[older copy]");
    data.set("incognito_folders", "[old folders]");
    const store = createLargeStorage(() => backend);

    await store.setItem("incognito_threads", "[new chat]", logger);
    await store.removeItem("incognito_folders", logger);
    expect(await store.getItem("incognito_threads", logger)).toBe("[new chat]");
    expect(await store.getItem("incognito_folders", logger)).toBeNull();
    // Both survive a reload in localStorage: nothing is lost.
    expect(localStorage.getItem("incognito_threads")).toBe("[new chat]");
    expect(calls.filter((call) => call.level === "error")).toEqual([]);

    backend.put = put;
    backend.delete = remove;
    expect(data.get("incognito_threads")).toBe("[older copy]");
    expect(data.get("incognito_folders")).toBe("[old folders]");
    await store.setItem("incognito_threads", "[saved chat]", logger);
    await store.removeItem("incognito_folders", logger);
    expect(await store.getItem("incognito_threads", logger)).toBe(
      "[saved chat]",
    );
    expect(data.get("incognito_threads")).toBe("[saved chat]");
    expect(data.has("incognito_folders")).toBe(false);
  });

  it.each(["set", "remove"])(
    "keeps the latest edit when a superseded %s shares a rejected IndexedDB open",
    async (operation) => {
      const local = new FakeLocalStorage();
      installLocalStorage(local);
      const { backend } = createMemoryBackend();
      const rejectedOpen = Promise.resolve({
        ok: false,
        stage: "open-request",
        error: new DOMException(
          "Internal error opening backing store for indexedDB.open.",
          "UnknownError",
        ),
        openRetried: true,
      } as const);
      backend.put = () => rejectedOpen;
      backend.delete = () => rejectedOpen;
      const store = createLargeStorage(() => backend);
      const key = "incognito_threads";
      const previous =
        operation === "set"
          ? store.setItem(key, "older edit", logger)
          : store.removeItem(key, logger);
      await Promise.all([previous, store.setItem(key, "latest edit", logger)]);
      expect(local.getItem(key)).toBe("latest edit");
      expect(calls).toEqual([]);
    },
  );

  it("keeps values across reloads in localStorage when IndexedDB never opens (prod YR-zKOx9X4hi2S6T)", async () => {
    const local = new FakeLocalStorage();
    installLocalStorage(local);
    const { backend, data } = createMemoryBackend();
    const put = backend.put;
    const get = backend.get;
    const persistent = {
      ok: false,
      stage: "open-request",
      error: new DOMException(
        "Unable to open database file on disk",
        "UnknownError",
      ),
      openRetried: true,
    } as const;
    backend.put = async () => persistent;
    backend.get = async () => persistent;
    data.set("incognito_threads", "[older copy]");

    await createLargeStorage(() => backend).setItem(
      "incognito_threads",
      "[new chat]",
      logger,
    );
    expect(local.items.get("incognito_threads")).toBe("[new chat]");
    // Persisted: no lost-write error
    expect(calls).toHaveLength(0);
    // Reload, IndexedDB still closed: the localStorage copy answers.
    expect(
      await createLargeStorage(() => backend).getItem(
        "incognito_threads",
        logger,
      ),
    ).toBe("[new chat]");

    // Reload, IndexedDB opens again with its older copy: the newer local
    // copy wins and moves over.
    backend.put = put;
    backend.get = get;
    expect(
      await createLargeStorage(() => backend).getItem(
        "incognito_threads",
        logger,
      ),
    ).toBe("[new chat]");
    expect(data.get("incognito_threads")).toBe("[new chat]");
    expect(local.items.has("incognito_threads")).toBe(false);
    expect(local.items.has("vibe-idb-deferred:incognito_threads")).toBe(false);
    expect(
      await createLargeStorage(() => backend).getItem(
        "incognito_threads",
        logger,
      ),
    ).toBe("[new chat]");

    // zca0NX1rhFZkxwhN: a delete while IndexedDB cannot open stays deleted
    // after IndexedDB opens again with the old copy.
    const remove = backend.delete;
    backend.delete = async () => persistent;
    backend.get = async () => persistent;
    await createLargeStorage(() => backend).removeItem(
      "incognito_threads",
      logger,
    );
    expect(calls).toHaveLength(0);
    expect(
      await createLargeStorage(() => backend).getItem(
        "incognito_threads",
        logger,
      ),
    ).toBeNull();
    backend.delete = remove;
    backend.get = get;
    expect(data.get("incognito_threads")).toBe("[new chat]");
    expect(
      await createLargeStorage(() => backend).getItem(
        "incognito_threads",
        logger,
      ),
    ).toBeNull();
    expect(data.has("incognito_threads")).toBe(false);
    expect(local.items.has("vibe-idb-deferred:incognito_threads")).toBe(false);
  });

  it("keeps incognito changes readable after an open fails before any upgrade", async () => {
    const { backend, data } = createMemoryBackend();
    const put = backend.put;
    const remove = backend.delete;
    const openFailure = {
      ok: false,
      stage: "open-request",
      error: new DOMException(
        "A mutation operation was attempted on a database that did not allow mutations.",
        "InvalidStateError",
      ),
      openRequest: { elapsedMs: 17, upgradeStarted: false },
    } as const;
    backend.put = async () => openFailure;
    backend.delete = async () => openFailure;
    data.set("incognito_threads", "older thread");
    data.set("chat-draft:attachments", "deleted draft");
    const store = createLargeStorage(() => backend);

    await store.setItem("incognito_threads", "new thread", logger);
    await store.removeItem("chat-draft:attachments", logger);
    expect(await store.getItem("incognito_threads", logger)).toBe("new thread");
    expect(await store.getItem("chat-draft:attachments", logger)).toBeNull();
    expect(calls).toMatchObject([
      { level: "error", context: { indexedDbRetainedForPage: true } },
      { level: "warn", context: { indexedDbRetainedForPage: true } },
    ]);

    backend.put = put;
    backend.delete = remove;
    await store.setItem("incognito_threads", "saved thread", logger);
    await store.removeItem("chat-draft:attachments", logger);
    expect(data.get("incognito_threads")).toBe("saved thread");
    expect(data.has("chat-draft:attachments")).toBe(false);
  });

  it("keeps a removed draft hidden when the delete retry cannot reopen IndexedDB", async () => {
    installLocalStorage(new FakeLocalStorage());
    const { backend, data } = createMemoryBackend();
    const key = "chat-draft:fixture-attachments";
    data.set(key, "[old draft]");
    let removes = 0;
    backend.delete = async () => {
      removes += 1;
      return removes === 1
        ? {
            ok: false,
            stage: "transaction-abort",
            error: new DOMException("transaction aborted", "UnknownError"),
          }
        : {
            ok: false,
            stage: "open-request",
            error: new DOMException(
              "Unable to open database file on disk",
              "UnknownError",
            ),
          };
    };
    const store = createLargeStorage(() => backend);
    await store.removeItem(key, logger);

    expect(removes).toBe(2);
    expect(data.get(key)).toBe("[old draft]");
    expect(await store.getItem(key, logger)).toBeNull();
    expect(calls).toMatchObject([
      { level: "warn", context: { indexedDbRetainedForPage: true } },
    ]);
    await store.setItem(key, "[new draft]", logger);
    expect(await store.getItem(key, logger)).toBe("[new draft]");
  });

  it("recovers an inactive read transaction without losing the stored value", async () => {
    installLocalStorage(new FakeLocalStorage());
    const { backend, data } = createMemoryBackend();
    data.set("incognito_threads", "[saved]");
    const read = backend.get;
    let attempts = 0;
    backend.get = async (key): ReturnType<LargeStoreBackend["get"]> => {
      attempts++;
      return attempts === 1
        ? {
            ok: false,
            error:
              "Attempt to get a record from database without an in-progress transaction",
            stage: "read-request",
          }
        : read(key);
    };
    const store = createLargeStorage(() => backend);
    expect(await store.getItem("incognito_threads", logger)).toBe("[saved]");
    expect(attempts).toBe(2);
    expect(calls).toHaveLength(0);
  });

  it("removes the key from both stores", async () => {
    const local = new FakeLocalStorage();
    local.items.set("k", "old");
    installLocalStorage(local);
    const { backend, data } = createMemoryBackend();
    data.set("k", "new");
    const store = createLargeStorage(() => backend);

    await store.removeItem("k", logger);

    expect(data.has("k")).toBe(false);
    expect(local.items.has("k")).toBe(false);
  });

  it("verifies an interrupted draft deletion without erasing a newer attachment", async () => {
    const key = "chat-draft:fixture-attachments";
    const local = new FakeLocalStorage();
    installLocalStorage(local);
    const { backend, data } = createMemoryBackend();
    const outcomes: string[] = [];
    logger.info = (message) => {
      outcomes.push(message);
    };
    const store = createLargeStorage(() => backend);
    let removes = 0;
    backend.delete = async () => {
      removes++;
      return {
        ok: false,
        stage: "write-request",
        error: new DOMException(
          "Attempt to delete a record without an in-progress transaction",
          "UnknownError",
        ),
      };
    };

    await store.removeItem(key, logger);
    expect(outcomes).toEqual([OperationalOutcome.INDEXED_DB_REMOVE_VERIFIED]);
    expect(isClientOperationalOutcome(outcomes[0] ?? "")).toBe(true);
    expect(calls).toEqual([]);

    data.set(key, "[new attachments]");
    await store.removeItem(key, logger);
    expect(data.get(key)).toBe("[new attachments]");
    expect(removes).toBe(2);
    expect(outcomes).toHaveLength(1);
    expect(calls).toHaveLength(1);
    expect(calls[0]).toMatchObject({
      level: "warn",
      message: "[storage] indexedDB.remove failed",
      context: {
        indexedDbStage: "write-request",
        indexedDbRemoveVerification: "present",
      },
    });

    backend.get = async () => ({
      ok: false,
      stage: "read-request",
      error: new DOMException("Database closed", "InvalidStateError"),
    });
    await store.removeItem(key, logger);
    expect(outcomes).toHaveLength(1);
    expect(calls[1]?.context).toMatchObject({
      indexedDbRemoveVerification: "unavailable",
      errorName: "UnknownError",
    });
  });

  it("falls back to localStorage where IndexedDB is unavailable", async () => {
    const local = new FakeLocalStorage();
    installLocalStorage(local);
    const store = createLargeStorage(() => null);

    await store.setItem("k", "v", logger);
    expect(local.items.get("k")).toBe("v");
    expect(await store.getItem("k", logger)).toBe("v");
  });

  it("never writes draft attachment bytes to localStorage (prod T6Sjd8NVh7DV8kJO)", async () => {
    const local = new FakeLocalStorage();
    const key = "chat-draft:incognito:new-attachments";
    local.items.set(key, "[old bytes]");
    installLocalStorage(local);
    const outcomes: string[] = [];
    logger.info = (message) => {
      outcomes.push(message);
    };
    const store = createLargeStorage(() => null);

    await store.setItem(key, "[photo bytes]", logger);
    expect(local.items.has(key)).toBe(false);
    // Kept for this page view only.
    expect(await store.getItem(key, logger)).toBe("[photo bytes]");
    expect(outcomes).toContain(OperationalOutcome.LARGE_VALUE_KEPT_FOR_PAGE);
    await store.removeItem(key, logger);
    expect(await store.getItem(key, logger)).toBeNull();
    // A text draft still uses localStorage without IndexedDB.
    await store.setItem("chat-draft:incognito:new", "hello", logger);
    expect(local.items.get("chat-draft:incognito:new")).toBe("hello");
    expect(calls.filter(({ level }) => level === "error")).toEqual([]);
  });

  it("moves a legacy localStorage attachment draft into page memory", async () => {
    const local = new FakeLocalStorage();
    const key = "chat-draft:thread-1-attachments";
    local.items.set(key, "[legacy bytes]");
    installLocalStorage(local);
    const store = createLargeStorage(() => null);

    expect(await store.getItem(key, logger)).toBe("[legacy bytes]");
    expect(local.items.has(key)).toBe(false);
    expect(await store.getItem(key, logger)).toBe("[legacy bytes]");
  });

  it("defers hidden-tab transaction aborts and flushes on visibility restore", async () => {
    const local = new FakeLocalStorage();
    local.items.set("incognito_messages", "[legacy]");
    installLocalStorage(local);
    const docTarget = new EventTarget();
    let visibilityState: DocumentVisibilityState = "hidden";
    Object.defineProperty(docTarget, "visibilityState", {
      get: () => visibilityState,
      configurable: true,
    });
    const originalDoc = Object.getOwnPropertyDescriptor(globalThis, "document");
    Object.defineProperty(globalThis, "document", {
      value: docTarget,
      configurable: true,
    });
    try {
      const { backend, data } = createMemoryBackend();
      const realPut = backend.put;
      let attempts = 0;
      backend.put = async (key, value) => {
        attempts += 1;
        if (attempts === 1) {
          return {
            ok: false,
            error: new DOMException("transaction aborted", "UnknownError"),
            stage: "transaction-abort",
            transaction: {
              requestSucceeded: true,
              elapsedMs: 575,
              durability: "default",
              connectionAgeMs: 12_000,
              connectionState: "open",
              databaseVersion: 1,
              pageVisibility: "hidden",
            },
          };
        }
        return realPut(key, value);
      };
      const outcomes: string[] = [];
      logger.info = (message) => {
        outcomes.push(message);
      };
      const store = createLargeStorage(() => backend);

      await store.setItem("incognito_messages", "[saved-while-hidden]", logger);

      // Value is immediately readable in-session and no error was emitted
      expect(await store.getItem("incognito_messages", logger)).toBe(
        "[saved-while-hidden]",
      );
      expect(data.has("incognito_messages")).toBe(false);
      expect(calls).toEqual([]);

      // Returning to visible flushes the pending write to IndexedDB
      visibilityState = "visible";
      docTarget.dispatchEvent(new Event("visibilitychange"));
      for (let i = 0; i < 10; i++) {
        await Promise.resolve();
      }

      expect(attempts).toBe(2);
      expect(data.get("incognito_messages")).toBe("[saved-while-hidden]");
      expect(local.items.has("incognito_messages")).toBe(false);
      expect(outcomes).toEqual([
        OperationalOutcome.INDEXED_DB_HIDDEN_WRITE_RECOVERED,
      ]);
      expect(isClientOperationalOutcome(outcomes[0] ?? "")).toBe(true);
      expect(calls).toEqual([]);
    } finally {
      if (originalDoc) {
        Object.defineProperty(globalThis, "document", originalDoc);
      } else {
        Reflect.deleteProperty(globalThis, "document");
      }
    }
  });

  it("keeps a failed WebKit retry queued while other keys persist on resume", async () => {
    installLocalStorage(new FakeLocalStorage());
    const docTarget = new EventTarget();
    let visibilityState: DocumentVisibilityState = "hidden";
    Object.defineProperty(docTarget, "visibilityState", {
      get: () => visibilityState,
    });
    const originalDoc = Object.getOwnPropertyDescriptor(globalThis, "document");
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: docTarget,
    });
    try {
      const { backend, data } = createMemoryBackend();
      const put = backend.put;
      let writes = 0;
      let firstKeyCanCommit = false;
      backend.put = async (key, value) => {
        writes++;
        if (
          visibilityState === "visible" &&
          (key !== "incognito_threads" || firstKeyCanCommit)
        ) {
          return put(key, value);
        }
        return {
          ok: false,
          error: new DOMException(
            "Attempt to delete range from database without an in-progress transaction",
            "UnknownError",
          ),
          stage: "write-request",
          transaction: {
            requestSucceeded: false,
            elapsedMs: 498,
            durability: "default",
            connectionAgeMs: 1000,
            connectionState: "open",
            databaseVersion: 1,
            // The browser can report the transaction failure while the tab
            // is hidden, then resume before the pending write loop handles it.
            pageVisibility: "hidden",
          },
        };
      };
      const store = createLargeStorage(() => backend);
      await store.setItem("incognito_threads", "[first]", logger);
      await store.setItem("incognito_threads", "[latest]", logger);
      await store.setItem("incognito_folders", "[folder]", logger);
      expect(await store.getItem("incognito_threads", logger)).toBe("[latest]");
      expect(writes).toBe(2);
      expect(data.has("incognito_threads")).toBe(false);
      // Queued for the foreground retry: nothing reported yet.
      expect(calls).toHaveLength(0);

      visibilityState = "visible";
      docTarget.dispatchEvent(new Event("visibilitychange"));
      for (let tick = 0; tick < 10; tick++) {
        await Promise.resolve();
      }
      expect(writes).toBe(4);
      expect(data.has("incognito_threads")).toBe(false);
      expect(data.get("incognito_folders")).toBe("[folder]");
      expect(await store.getItem("incognito_threads", logger)).toBe("[latest]");
      expect(calls).toHaveLength(1);
      expect(calls[0]).toMatchObject({
        level: "error",
        message: "[storage] indexedDB.set failed",
        context: {
          indexedDbStage: "write-request",
          indexedDbRequestSucceeded: false,
          indexedDbRetainedForPage: true,
          indexedDbForegroundWriteRetry: true,
        },
      });

      firstKeyCanCommit = true;
      docTarget.dispatchEvent(new Event("visibilitychange"));
      for (let tick = 0; tick < 10; tick++) {
        await Promise.resolve();
      }
      expect(writes).toBe(5);
      expect(data.get("incognito_threads")).toBe("[latest]");
    } finally {
      if (originalDoc) {
        Object.defineProperty(globalThis, "document", originalDoc);
      } else {
        Reflect.deleteProperty(globalThis, "document");
      }
    }
  });

  it("reports an error when a deferred hidden-tab write still fails while visible, and never defers quota or visible aborts", async () => {
    installLocalStorage(new FakeLocalStorage());
    const docTarget = new EventTarget();
    let visibilityState: DocumentVisibilityState = "hidden";
    Object.defineProperty(docTarget, "visibilityState", {
      get: () => visibilityState,
      configurable: true,
    });
    const originalDoc = Object.getOwnPropertyDescriptor(globalThis, "document");
    Object.defineProperty(globalThis, "document", {
      value: docTarget,
      configurable: true,
    });
    try {
      const { backend } = createMemoryBackend();
      let putCount = 0;
      backend.put = async () => {
        putCount += 1;
        return {
          ok: false,
          error:
            putCount === 1
              ? new DOMException("transaction aborted", "UnknownError")
              : new DOMException("disk IO failure", "UnknownError"),
          stage: "transaction-abort",
          transaction: {
            requestSucceeded: true,
            elapsedMs: 120,
            durability: "default",
            connectionAgeMs: 5_000,
            connectionState: "open",
            databaseVersion: 1,
            pageVisibility: visibilityState,
          },
        };
      };
      const store = createLargeStorage(() => backend);

      await store.setItem("incognito_messages", "[v1]", logger);
      expect(calls).toEqual([]);

      visibilityState = "visible";
      docTarget.dispatchEvent(new Event("visibilitychange"));
      for (let i = 0; i < 10; i++) {
        await Promise.resolve();
      }
      expect(calls).toHaveLength(1);
      expect(calls[0]?.level).toBe("error");
      expect(calls[0]?.message).toBe("[storage] indexedDB.set failed");

      // Quota error while hidden is reported immediately without deferral
      expect(await store.getItem("incognito_messages", logger)).toBe("[v1]");
      expect(calls[0]?.context).toMatchObject({
        indexedDbRetainedForPage: true,
        indexedDbForegroundWriteRetry: true,
      });
      visibilityState = "hidden";
      backend.put = async () => ({
        ok: false,
        error: new DOMException("Quota exceeded", "QuotaExceededError"),
        stage: "transaction-abort",
        transaction: {
          requestSucceeded: false,
          elapsedMs: 10,
          durability: "default",
          connectionAgeMs: 5_000,
          connectionState: "open",
          databaseVersion: 1,
          pageVisibility: "hidden",
        },
      });
      await store.setItem("incognito_folders", "[v2]", logger);
      expect(calls).toHaveLength(2);
      expect(calls[1]?.context).toMatchObject({
        quotaExceeded: true,
        indexedDbPageVisibility: "hidden",
      });
    } finally {
      if (originalDoc) {
        Object.defineProperty(globalThis, "document", originalDoc);
      } else {
        Reflect.deleteProperty(globalThis, "document");
      }
    }
  });

  it.each(["aborted commit", "read-only open"] as const)(
    "keeps the edit readable and persists it on resume after a %s",
    async (failure) => {
      const docTarget = new EventTarget();
      Object.defineProperty(docTarget, "visibilityState", { value: "visible" });
      const originalDoc = Object.getOwnPropertyDescriptor(
        globalThis,
        "document",
      );
      Object.defineProperty(globalThis, "document", {
        value: docTarget,
        configurable: true,
      });
      try {
        installLocalStorage(new FakeLocalStorage());
        const { backend, data } = createMemoryBackend();
        const key = "incognito_messages:00000000-0000-4000-8000-000000000001";
        const uncommitted = "x".repeat(65_536);
        data.set(key, "committed");
        const realPut = backend.put;
        backend.put = async () =>
          failure === "read-only open"
            ? {
                ok: false,
                error: new DOMException(
                  "A mutation operation was attempted on a database that did not allow mutations.",
                  "InvalidStateError",
                ),
                stage: "open-request",
                openRequest: { elapsedMs: 0, upgradeStarted: false },
              }
            : {
                ok: false,
                error: "transaction aborted",
                stage: "transaction-abort",
                transaction: {
                  requestSucceeded: true,
                  elapsedMs: 120,
                  durability: "default",
                  connectionAgeMs: 5_000,
                  connectionState: "open",
                  databaseVersion: 1,
                  pageVisibility: "visible",
                },
              };
        const store = createLargeStorage(() => backend);

        await store.setItem(key, uncommitted, logger);
        for (let tick = 0; tick < 10; tick++) {
          await Promise.resolve();
        }
        expect(await store.getItem(key, logger)).toBe(uncommitted);
        expect(data.get(key)).toBe("committed");
        expect(calls).toHaveLength(1);
        expect(calls[0]).toMatchObject({
          level: "error",
          message: "[storage] indexedDB.set failed",
          context: {
            indexedDbStage:
              failure === "read-only open"
                ? "open-request"
                : "transaction-abort",
            ...(failure === "aborted commit" && {
              indexedDbRequestSucceeded: true,
              // Reported only after the immediate retry failed too.
              indexedDbForegroundWriteRetry: true,
            }),
            indexedDbRetainedForPage: true,
          },
        });

        if (failure === "read-only open") {
          docTarget.dispatchEvent(new Event("visibilitychange"));
          for (let tick = 0; tick < 10; tick++) {
            await Promise.resolve();
          }
          expect(await store.getItem(key, logger)).toBe(uncommitted);
          expect(data.get(key)).toBe("committed");
        }
        backend.put = realPut;
        docTarget.dispatchEvent(new Event("visibilitychange"));
        for (let tick = 0; tick < 10; tick++) {
          await Promise.resolve();
        }
        expect(await store.getItem(key, logger)).toBe(uncommitted);
        expect(data.get(key)).toBe(uncommitted);
      } finally {
        if (originalDoc) {
          Object.defineProperty(globalThis, "document", originalDoc);
        } else {
          Reflect.deleteProperty(globalThis, "document");
        }
      }
    },
  );

  it.each([
    new DOMException("transaction aborted", "UnknownError"),
    new DOMException("Quota exceeded", "QuotaExceededError"),
  ])("retries a staged value after a visible commit rollback (%s)", async (error) => {
    const docTarget = new EventTarget();
    Object.defineProperty(docTarget, "visibilityState", { value: "visible" });
    const originalDoc = Object.getOwnPropertyDescriptor(globalThis, "document");
    Object.defineProperty(globalThis, "document", {
      value: docTarget,
      configurable: true,
    });
    try {
      installLocalStorage(new FakeLocalStorage());
      const { backend, data } = createMemoryBackend();
      const key = "incognito_messages:00000000-0000-4000-8000-000000000002";
      const realPut = backend.put;
      let putCount = 0;
      backend.put = async (k, v) => {
        putCount += 1;
        if (putCount === 1) {
          return {
            ok: false,
            error,
            stage: "transaction-abort",
            transaction: {
              requestSucceeded: true,
              elapsedMs: 13,
              durability: "default",
              connectionAgeMs: 99_424,
              connectionState: "open",
              databaseVersion: 1,
              pageVisibility: "visible",
            },
          };
        }
        return realPut(k, v);
      };
      const store = createLargeStorage(() => backend);

      await store.setItem(key, "[v1]", logger);
      for (let tick = 0; tick < 10; tick++) {
        await Promise.resolve();
      }

      expect(putCount).toBe(2);
      expect(data.get(key)).toBe("[v1]");
      expect(calls.filter((call) => call.level === "error")).toEqual([]);
    } finally {
      if (originalDoc) {
        Object.defineProperty(globalThis, "document", originalDoc);
      } else {
        Reflect.deleteProperty(globalThis, "document");
      }
    }
  });

  it("drops a queued hidden write if removeItem supersedes it before resume", async () => {
    installLocalStorage(new FakeLocalStorage());
    const docTarget = new EventTarget();
    let visibilityState: DocumentVisibilityState = "hidden";
    Object.defineProperty(docTarget, "visibilityState", {
      get: () => visibilityState,
      configurable: true,
    });
    const originalDoc = Object.getOwnPropertyDescriptor(globalThis, "document");
    Object.defineProperty(globalThis, "document", {
      value: docTarget,
      configurable: true,
    });
    try {
      const { backend, data } = createMemoryBackend();
      let putCount = 0;
      const realPut = backend.put;
      backend.put = async (key, value) => {
        putCount += 1;
        if (putCount === 1) {
          return {
            ok: false,
            error: new DOMException("transaction aborted", "UnknownError"),
            stage: "transaction-abort",
            transaction: {
              requestSucceeded: true,
              elapsedMs: 50,
              durability: "default",
              connectionAgeMs: 1_000,
              connectionState: "open",
              databaseVersion: 1,
              pageVisibility: "hidden",
            },
          };
        }
        return realPut(key, value);
      };
      const store = createLargeStorage(() => backend);

      await store.setItem("incognito_messages", "[old]", logger);
      await store.removeItem("incognito_messages", logger);

      visibilityState = "visible";
      docTarget.dispatchEvent(new Event("visibilitychange"));
      for (let i = 0; i < 10; i++) {
        await Promise.resolve();
      }

      expect(putCount).toBe(1);
      expect(data.has("incognito_messages")).toBe(false);
      expect(await store.getItem("incognito_messages", logger)).toBeNull();
      expect(calls).toEqual([]);
    } finally {
      if (originalDoc) {
        Object.defineProperty(globalThis, "document", originalDoc);
      } else {
        Reflect.deleteProperty(globalThis, "document");
      }
    }
  });
});

describe("setLocalItem quota failure", () => {
  afterEach(() => {
    installLocalStorage(undefined);
    resetQuotaOverflowForTests();
    setIndexedDbBackendForTests(undefined);
  });

  it("reports once per key, keeps the value in memory, stops retrying", async () => {
    const local = new FakeLocalStorage(100);
    local.items.set("hog", "y".repeat(90));
    installLocalStorage(local);
    setIndexedDbBackendForTests(null);
    const calls: LoggedCall[] = [];
    const logger = createCapturingLogger(calls);

    setLocalItem("draft", "z".repeat(50), logger);
    setLocalItem("draft", "z".repeat(51), logger);
    setLocalItem("draft", "z".repeat(52), logger);
    await Promise.resolve();
    await Promise.resolve();

    // The page keeps working with the latest value
    expect(getLocalItem("draft", logger)).toBe("z".repeat(52));
    expect(local.items.has("draft")).toBe(false);
    expect(calls).toHaveLength(1);
    expect(calls[0]?.level).toBe("error");
    expect(calls[0]?.message).toBe("[storage] localStorage.set failed");
    expect(calls[0]?.context).toMatchObject({
      key: "draft",
      valueLength: 50,
      quotaExceeded: true,
      usedChars: 93,
      keyCount: 1,
      largestKey: "hog",
      largestChars: 93,
      fallback: "memory",
      recoveredAfterCleanup: false,
    });
  });

  it("keeps a value larger than the whole budget in memory as an outcome, not an error", async () => {
    // Prod qET0Izu: 11.4 M chars of draft attachments, ~4 K chars stored.
    const local = new FakeLocalStorage(1_000);
    local.items.set("chat-favorites-v2", "f".repeat(5));
    installLocalStorage(local);
    setIndexedDbBackendForTests(null);
    const calls: LoggedCall[] = [];
    const logger = createCapturingLogger(calls, true);

    setLocalItem("chat-draft:incognito:new-attachments", "a".repeat(5_000), logger);
    for (let i = 0; i < 10; i++) {
      await Promise.resolve();
    }

    expect(getLocalItem("chat-draft:incognito:new-attachments", logger)).toBe(
      "a".repeat(5_000),
    );
    expect(calls.filter((call) => call.level !== "info")).toEqual([]);
    const outcome = calls.find(
      (call) =>
        call.message === OperationalOutcome.LOCAL_STORAGE_VALUE_OVER_BUDGET,
    );
    expect(outcome?.context).toMatchObject({
      key: "chat-draft:incognito:new-attachments",
      valueLength: 5_000,
      usedCharsAfterCleanup: 22,
      fallback: "memory",
    });
  });

  it("moves another thread's large text draft to IndexedDB and keeps it readable (prod c6j1fLLr6CEcS91e)", async () => {
    const big = 120_000;
    const local = new FakeLocalStorage(big * 2);
    local.items.set("chat-draft:old-thread", "o".repeat(big + 10));
    installLocalStorage(local);
    const { backend, data } = createMemoryBackend();
    setIndexedDbBackendForTests(backend);
    const calls: LoggedCall[] = [];
    const logger = createCapturingLogger(calls);

    setLocalItem("chat-draft:incognito:new", "n".repeat(big), logger);
    for (let i = 0; i < 10; i++) {
      await Promise.resolve();
    }

    expect(local.items.has("chat-draft:old-thread")).toBe(false);
    expect(data.get("chat-draft:old-thread")).toBe("o".repeat(big + 10));
    expect(local.items.get("chat-draft:incognito:new")).toBe("n".repeat(big));
    expect(await storage.getItem("chat-draft:old-thread", logger)).toBe(
      "o".repeat(big + 10),
    );
    expect(calls).toHaveLength(1);
    expect(calls[0]?.context).toMatchObject({
      key: "chat-draft:incognito:new",
      recoveredAfterCleanup: true,
    });

    await storage.removeItem("chat-draft:old-thread", logger);
    expect(data.has("chat-draft:old-thread")).toBe(false);
  });

  it("keeps a long text and its copy while it is sent out of localStorage (prod AGrwwxKhWGDx24A9)", async () => {
    const long = "t".repeat(120_000);
    const local = new FakeLocalStorage(150_000);
    installLocalStorage(local);
    const { backend, data } = createMemoryBackend();
    setIndexedDbBackendForTests(backend);
    const calls: LoggedCall[] = [];
    const logger = createCapturingLogger(calls);
    const keys = ["chat-draft:thread", "chat-draft:unsent:chat-draft:thread"];

    await storage.setItem("chat-draft:thread", "short", logger);
    for (const key of keys) {
      await storage.setItem(key, long, logger);
    }
    for (const key of keys) {
      expect(await storage.getItem(key, logger)).toBe(long);
      expect(local.items.has(key)).toBe(false);
    }
    expect(calls).toEqual([]);

    await storage.setItem("chat-draft:thread", "short again", logger);
    expect(await storage.getItem("chat-draft:thread", logger)).toBe(
      "short again",
    );
    await storage.removeItem("chat-draft:thread", logger);
    expect(await storage.getItem("chat-draft:thread", logger)).toBeNull();
    expect(data.has("chat-draft:thread")).toBe(false);
  });

  it("leaves small text drafts in localStorage", async () => {
    const local = new FakeLocalStorage(100);
    local.items.set("chat-draft:old-thread", "o".repeat(80));
    installLocalStorage(local);
    const { backend, data } = createMemoryBackend();
    setIndexedDbBackendForTests(backend);
    const logger = createCapturingLogger([]);

    setLocalItem("chat-draft:incognito:new", "n".repeat(50), logger);
    for (let i = 0; i < 10; i++) {
      await Promise.resolve();
    }
    expect(local.items.get("chat-draft:old-thread")).toBe("o".repeat(80));
    expect(data.has("chat-draft:old-thread")).toBe(false);
  });

  it("moves a stale large value to IndexedDB and restores the overflowed write", async () => {
    const local = new FakeLocalStorage(100);
    local.items.set("incognito_messages", "m".repeat(90));
    installLocalStorage(local);
    const { backend, data } = createMemoryBackend();
    setIndexedDbBackendForTests(backend);
    const calls: LoggedCall[] = [];
    const logger = createCapturingLogger(calls);

    setLocalItem("chat-draft:new", "hello there", logger);
    for (let i = 0; i < 10; i++) {
      await Promise.resolve();
    }

    expect(data.get("incognito_messages")).toBe("m".repeat(90));
    expect(local.items.has("incognito_messages")).toBe(false);
    expect(local.items.get("chat-draft:new")).toBe("hello there");
    expect(calls).toHaveLength(1);
    expect(calls[0]?.context).toMatchObject({
      key: "chat-draft:new",
      largestKey: "incognito_messages",
      recoveredAfterCleanup: true,
    });
  });
});

const ALOHA_ANDROID_WEBVIEW =
  "Mozilla/5.0 (Linux; Android 11; 21121119SG Build/RP1A.200720.011; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/151.0.7922.199 Mobile Safari/537.36 AlohaLite/1.7.3 AlohaBrowser/4.1.4";

const DESKTOP_CHROME =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36";

function installUserAgent(userAgent: string | undefined): void {
  Object.defineProperty(globalThis, "navigator", {
    value:
      userAgent === undefined ? undefined : { userAgent, cookieEnabled: true },
    configurable: true,
    writable: true,
  });
}

describe("localStorage disabled by the browser (null, Android WebView)", () => {
  const realNavigator = globalThis.navigator;
  afterEach(() => {
    installLocalStorage(undefined);
    resetWebStorageFallbackForTests();
    Object.defineProperty(globalThis, "navigator", {
      value: realNavigator,
      configurable: true,
      writable: true,
    });
  });

  it("counts a host app WebView once per page and keeps values in memory for the page view", () => {
    installLocalStorage(null);
    installUserAgent(ALOHA_ANDROID_WEBVIEW);
    const calls: LoggedCall[] = [];
    const logger = createCapturingLogger(calls, true);

    expect(getLocalItem("theme_v2", logger)).toBeNull();
    setLocalItem("locale", "en-GLOBAL", logger);
    setLocalItem("chat-draft:incognito:new", "hello", logger);
    expect(getLocalItem("locale", logger)).toBe("en-GLOBAL");
    removeLocalItem("locale", logger);
    expect(getLocalItem("locale", logger)).toBeNull();
    expect(getLocalItem("chat-draft:incognito:new", logger)).toBe("hello");

    expect(calls).toHaveLength(1);
    expect(calls[0]?.level).toBe("info");
    expect(calls[0]?.message).toBe(
      OperationalOutcome.WEB_STORAGE_DISABLED_BY_HOST_APP,
    );
    expect(calls[0]?.context).toMatchObject({
      key: "theme_v2",
      operation: "open",
      disabled: true,
      uaFamily: "android-webview",
      disabledAreas: "localStorage",
      errorName: "UnknownError",
    });
  });

  it("counts a host app that hides its WebView, and keeps a throwing Android browser an error", () => {
    const unmarked =
      "Mozilla/5.0 (Linux; Android 10; Phone-1) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/112.0.0.0 Mobile Safari/537.36";
    installUserAgent(unmarked);
    installLocalStorage(null);
    const hostApp: LoggedCall[] = [];
    getLocalItem("theme_v2", createCapturingLogger(hostApp, true));
    expect(hostApp.map(({ level }) => level)).toEqual(["info"]);
    expect(hostApp[0]?.context).toMatchObject({ uaFamily: "android-webview" });

    resetWebStorageFallbackForTests();
    Object.defineProperty(globalThis, "localStorage", {
      get: (): never => {
        throw new DOMException("Access is denied.", "SecurityError");
      },
      configurable: true,
    });
    const browser: LoggedCall[] = [];
    getLocalItem("theme_v2", createCapturingLogger(browser));
    expect(browser[0]?.level).toBe("error");
    expect(browser[0]?.context).toMatchObject({ uaFamily: "chromium" });
  });

  it("keeps a real browser an error, one row per environment across routes and first keys", () => {
    const sample = (route: string, key: string): string | undefined => {
      installLocalStorage(null);
      installUserAgent(DESKTOP_CHROME);
      const calls: LoggedCall[] = [];
      getLocalItem(key, createCapturingLogger(calls));
      resetWebStorageFallbackForTests();
      const call = calls[0];
      if (!call) {
        return undefined;
      }
      return fingerprintFromEvidence(
        "error",
        null,
        `[client] ${call.message}`,
        [
          { locale: "en-GLOBAL" },
          call.context,
          { route, userAgent: DESKTOP_CHROME },
        ],
      );
    };
    const first = sample("/en-GLOBAL/story", "theme_v2");
    expect(first).toBeDefined();
    expect(sample("/de-DE/threads/private/new", "locale")).toBe(first);

    installUserAgent(
      "Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0",
    );
    installLocalStorage(null);
    const calls: LoggedCall[] = [];
    getLocalItem("theme_v2", createCapturingLogger(calls));
    expect(calls[0]?.level).toBe("error");
    expect(calls[0]?.message).toBe(
      "[storage] localStorage disabled by the browser (firefox), using in-memory storage for this page",
    );
    const firefox = fingerprintFromEvidence(
      "error",
      null,
      `[client] ${calls[0]?.message ?? ""}`,
      [calls[0]?.context ?? null],
    );
    expect(firefox).toBeDefined();
    expect(firefox).not.toBe(first);
  });

  it("falls back to in-memory storage when localStorage and sessionStorage getters throw SecurityError (Safari)", async () => {
    const throwingGetter = (): never => {
      throw new DOMException("The operation is insecure.", "SecurityError");
    };
    Object.defineProperty(globalThis, "localStorage", {
      get: throwingGetter,
      configurable: true,
    });
    Object.defineProperty(globalThis, "sessionStorage", {
      get: throwingGetter,
      configurable: true,
    });
    try {
      installUserAgent(
        "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.4 Mobile/15E148 Safari/604.1",
      );
      const calls: LoggedCall[] = [];
      const logger = createCapturingLogger(calls);

      expect(await storage.getItem("locale", logger)).toBeNull();
      expect(getLocalItem("theme_v2", logger)).toBeNull();
      setLocalItem("locale", "en-GB", logger);
      expect(await storage.getItem("locale", logger)).toBe("en-GB");

      expect(calls).toHaveLength(1);
      expect(calls[0]?.level).toBe("error");
      expect(calls[0]?.message).toBe(
        "[storage] localStorage disabled by the browser (safari), using in-memory storage for this page",
      );
      expect(calls[0]?.context).toMatchObject({
        operation: "open",
        disabled: true,
        uaFamily: "safari",
        disabledAreas: "localStorage+sessionStorage",
        errorName: "SecurityError",
        otherAreaErrorName: "SecurityError",
      });
    } finally {
      Object.defineProperty(globalThis, "sessionStorage", {
        value: undefined,
        configurable: true,
        writable: true,
      });
    }
  });

  it("still uses real storage when it works", () => {
    const local = new FakeLocalStorage();
    installLocalStorage(local);
    const calls: LoggedCall[] = [];

    setLocalItem("k", "v", createCapturingLogger(calls));

    expect(local.items.get("k")).toBe("v");
    expect(calls).toHaveLength(0);
  });
});

const ENVIRONMENT_CASES: readonly (readonly [string, WebStorageEnvironment])[] =
  [
    [ALOHA_ANDROID_WEBVIEW, "android-webview"],
    [
      "Mozilla/5.0 (Linux; Android 14; Pixel 8 Build/AP2A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/150.0.0.0 Mobile Safari/537.36 Instagram 350.0.0.0 Android",
      "instagram-webview",
    ],
    [
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/480.0]",
      "facebook-webview",
    ],
    [
      "Mozilla/5.0 (Linux; Android 13; SM-A536B; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/150.0 Mobile Safari/537.36 musical_ly_2023",
      "tiktok-webview",
    ],
    [
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148",
      "ios-webview",
    ],
    [
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
      "safari",
    ],
    [
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36",
      "chromium",
    ],
    [
      "Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0",
      "firefox",
    ],
  ];

describe("classifyWebStorageEnvironment", () => {
  it.each(ENVIRONMENT_CASES)("classifies %s", (userAgent, expected) => {
    expect(classifyWebStorageEnvironment(userAgent)).toBe(expected);
  });

  it("returns unknown without a user agent", () => {
    expect(classifyWebStorageEnvironment(null)).toBe("unknown");
  });
});

describe("hidden-tab IndexedDB open AbortError recovery (prod Sm4R8jqe_DSwzOl4)", () => {
  it.each([false, true])(
    "finishes a suspended draft deletion unless a newer edit superseded it (%s)",
    async (replaced) => {
      const doc = new EventTarget();
      const win = new EventTarget();
      let visibility = "hidden";
      Object.defineProperty(doc, "visibilityState", { get: () => visibility });
      const originalDocument = Object.getOwnPropertyDescriptor(globalThis, "document");
      const originalWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
      Object.defineProperty(globalThis, "document", { configurable: true, value: doc });
      Object.defineProperty(globalThis, "window", { configurable: true, value: win });
      try {
        const key = "chat-draft:incognito:new-attachments";
        const { backend, data } = createMemoryBackend();
        data.set(key, "old draft");
        const remove = backend.delete;
        let attempts = 0;
        backend.delete = (pendingKey) => {
          attempts += 1;
          if (attempts > 1) {
            return remove(pendingKey);
          }
          return Promise.resolve({
            ok: false,
            error: new DOMException(
              "A mutation operation was attempted on a database that did not allow mutations.",
              "InvalidStateError",
            ),
            stage: "open-request",
            openRequest: { elapsedMs: 200, upgradeStarted: false },
          });
        };
        const calls: LoggedCall[] = [];
        const logger = createCapturingLogger(calls, true);
        const store = createLargeStorage(() => backend);
        const pending = store.removeItem(key, logger);
        await Promise.resolve();
        expect(await store.getItem(key, logger)).toBeNull();
        win.dispatchEvent(Object.assign(new Event("pagehide"), { persisted: true }));
        if (replaced) {
          await store.setItem(key, "new draft", logger);
        }
        expect(attempts).toBe(1);
        visibility = "visible";
        win.dispatchEvent(new Event("pageshow"));
        await pending;
        expect(attempts).toBe(replaced ? 1 : 2);
        expect(data.get(key)).toBe(replaced ? "new draft" : undefined);
        expect(calls.filter(({ level }) => level !== "info")).toEqual([]);
      } finally {
        Reflect.deleteProperty(globalThis, "document");
        Reflect.deleteProperty(globalThis, "window");
        if (originalDocument) {
          Object.defineProperty(globalThis, "document", originalDocument);
        }
        if (originalWindow) {
          Object.defineProperty(globalThis, "window", originalWindow);
        }
      }
    },
  );

  it.each([
    ["AbortError", false],
    ["AbortError", true],
    ["InvalidStateError", true],
  ])(
    "waits for foreground before retrying a failed open (%s, cached: %s)",
    async (errorName, cached) => {
      const local = new FakeLocalStorage();
      installLocalStorage(local);
      const docTarget = new EventTarget();
      const winTarget = new EventTarget();
      let visibilityState: DocumentVisibilityState = "hidden";
      Object.defineProperty(docTarget, "visibilityState", {
        get: () => visibilityState,
        configurable: true,
      });
      const originalDoc = Object.getOwnPropertyDescriptor(
        globalThis,
        "document",
      );
      const originalWin = Object.getOwnPropertyDescriptor(globalThis, "window");
      Object.defineProperty(globalThis, "document", {
        value: docTarget,
        configurable: true,
      });
      Object.defineProperty(globalThis, "window", {
        value: winTarget,
        configurable: true,
      });
      try {
        const { backend, data } = createMemoryBackend();
        data.set("incognito_folders", "[restored-folders]");
        const realGet = backend.get;
        let reads = 0;
        backend.get = async (key) => {
          reads += 1;
          if (reads === 1) {
            return {
              ok: false,
              error: new DOMException(
                errorName === "AbortError"
                  ? "The operation was aborted."
                  : "A mutation operation was attempted on a database that did not allow mutations.",
                errorName,
              ),
              stage: "open-request",
              openRequest: {
                elapsedMs: 557,
                upgradeStarted: errorName === "AbortError",
              },
            };
          }
          return realGet(key);
        };
        const calls: Array<{ level: string; message: string }> = [];
        const outcomes: string[] = [];
        const logger: EndpointLogger = {
          debug: () => undefined,
          info: (message) => {
            outcomes.push(message);
          },
          warn: (message) => {
            calls.push({ level: "warn", message });
          },
          error: (message) => {
            calls.push({ level: "error", message });
          },
          vibe: () => undefined,
          isDebugEnabled: false,
        };
        const store = createLargeStorage(() => backend);

        const pending = store.getItem("incognito_folders", logger);
        await Promise.resolve();
        await Promise.resolve();
        expect(reads).toBe(1);

        if (cached) {
          winTarget.dispatchEvent(
            Object.assign(new Event("pagehide"), { persisted: true }),
          );
        }
        visibilityState = "visible";
        if (cached) {
          winTarget.dispatchEvent(
            Object.assign(new Event("pageshow"), { persisted: true }),
          );
        } else {
          docTarget.dispatchEvent(new Event("visibilitychange"));
        }
        expect(await pending).toBe("[restored-folders]");
        expect(reads).toBe(2);
        expect(outcomes).toEqual([
          OperationalOutcome.INDEXED_DB_HIDDEN_READ_RECOVERED,
        ]);
        expect(isClientOperationalOutcome(outcomes[0] ?? "")).toBe(true);
        expect(calls).toEqual([]);
      } finally {
        if (originalDoc) {
          Object.defineProperty(globalThis, "document", originalDoc);
        } else {
          Reflect.deleteProperty(globalThis, "document");
        }
        if (originalWin) {
          Object.defineProperty(globalThis, "window", originalWin);
        } else {
          Reflect.deleteProperty(globalThis, "window");
        }
      }
    },
  );

  it("counts hidden-tab open-request aborts left unseen on pagehide without warning", async () => {
    const local = new FakeLocalStorage();
    local.items.set("incognito_folders", "[legacy-folders]");
    installLocalStorage(local);
    const docTarget = new EventTarget();
    const winTarget = new EventTarget();
    Object.defineProperty(docTarget, "visibilityState", {
      get: () => "hidden",
      configurable: true,
    });
    const originalDoc = Object.getOwnPropertyDescriptor(globalThis, "document");
    const originalWin = Object.getOwnPropertyDescriptor(globalThis, "window");
    Object.defineProperty(globalThis, "document", {
      value: docTarget,
      configurable: true,
    });
    Object.defineProperty(globalThis, "window", {
      value: winTarget,
      configurable: true,
    });
    try {
      const { backend } = createMemoryBackend();
      let reads = 0;
      backend.get = async () => {
        reads += 1;
        return {
          ok: false,
          error: new DOMException("The operation was aborted.", "AbortError"),
          stage: "open-request",
          openRequest: { elapsedMs: 557, upgradeStarted: true },
        };
      };
      const calls: Array<{ level: string; message: string }> = [];
      const outcomes: string[] = [];
      const logger: EndpointLogger = {
        debug: () => undefined,
        info: (message) => {
          outcomes.push(message);
        },
        warn: (message) => {
          calls.push({ level: "warn", message });
        },
        error: (message) => {
          calls.push({ level: "error", message });
        },
        vibe: () => undefined,
        isDebugEnabled: false,
      };
      const store = createLargeStorage(() => backend);

      const pending = store.getItem("incognito_folders", logger);
      await Promise.resolve();
      await Promise.resolve();
      winTarget.dispatchEvent(new Event("pagehide"));
      expect(await pending).toBe("[legacy-folders]");
      expect(reads).toBe(1);
      expect(outcomes).toEqual([
        OperationalOutcome.INDEXED_DB_HIDDEN_READ_ABORTED,
      ]);
      expect(isClientOperationalOutcome(outcomes[0] ?? "")).toBe(true);
      expect(calls).toEqual([]);
    } finally {
      if (originalDoc) {
        Object.defineProperty(globalThis, "document", originalDoc);
      } else {
        Reflect.deleteProperty(globalThis, "document");
      }
      if (originalWin) {
        Object.defineProperty(globalThis, "window", originalWin);
      } else {
        Reflect.deleteProperty(globalThis, "window");
      }
    }
  });

  it("retries removeItem once when an idle connection closes mid-delete (prod XxLMNN3pUUrq6QGt)", async () => {
    const local = new FakeLocalStorage();
    installLocalStorage(local);
    const { backend, data } = createMemoryBackend();
    data.set("chat-draft", "old draft");
    const originalDelete = backend.delete;
    let deleteAttempts = 0;
    backend.delete = async (key): ReturnType<LargeStoreBackend["delete"]> => {
      deleteAttempts += 1;
      if (deleteAttempts === 1) {
        return {
          ok: false,
          stage: "write-request",
          error: new DOMException("The transaction was aborted.", "AbortError"),
          transaction: {
            requestSucceeded: false,
            connectionState: "closed",
            connectionAgeMs: 41_000,
            elapsedMs: 22,
            durability: "default",
            databaseVersion: 1,
            pageVisibility: "visible",
          },
        };
      }
      return originalDelete(key);
    };
    const outcomes: string[] = [];
    const calls: Array<{ level: string; message: string }> = [];
    const logger: EndpointLogger = {
      debug: () => undefined,
      info: (message) => {
        outcomes.push(message);
      },
      warn: (message) => {
        calls.push({ level: "warn", message });
      },
      error: (message) => {
        calls.push({ level: "error", message });
      },
      vibe: () => undefined,
      isDebugEnabled: false,
    };
    const store = createLargeStorage(() => backend);

    await store.removeItem("chat-draft", logger);
    expect(deleteAttempts).toBe(2);
    expect(data.has("chat-draft")).toBe(false);
    expect(outcomes).toEqual([OperationalOutcome.INDEXED_DB_REMOVE_VERIFIED]);
    expect(calls).toEqual([]);
  });

  it("retries removeItem once when Firefox aborts a delete write-request on an open connection (prod XxLMNN3pUUrq6QGt)", async () => {
    const local = new FakeLocalStorage();
    installLocalStorage(local);
    const { backend, data } = createMemoryBackend();
    data.set("chat-draft:incognito:new", "old draft");
    const originalDelete = backend.delete;
    let deleteAttempts = 0;
    backend.delete = async (key): ReturnType<LargeStoreBackend["delete"]> => {
      deleteAttempts += 1;
      if (deleteAttempts === 1) {
        return {
          ok: false,
          stage: "write-request",
          error: new DOMException(
            "A request was aborted, for example through a call to IDBTransaction.abort.",
            "AbortError",
          ),
          transaction: {
            requestSucceeded: false,
            connectionState: "open",
            connectionAgeMs: 76_818,
            elapsedMs: 76,
            durability: "default",
            databaseVersion: 1,
            pageVisibility: "visible",
          },
        };
      }
      return originalDelete(key);
    };
    const outcomes: string[] = [];
    const calls: Array<{ level: string; message: string }> = [];
    const logger: EndpointLogger = {
      debug: () => undefined,
      info: (message) => {
        outcomes.push(message);
      },
      warn: (message) => {
        calls.push({ level: "warn", message });
      },
      error: (message) => {
        calls.push({ level: "error", message });
      },
      vibe: () => undefined,
      isDebugEnabled: false,
    };
    const store = createLargeStorage(() => backend);

    await store.removeItem("chat-draft:incognito:new", logger);
    expect(deleteAttempts).toBe(2);
    expect(data.has("chat-draft:incognito:new")).toBe(false);
    expect(outcomes).toEqual([OperationalOutcome.INDEXED_DB_REMOVE_VERIFIED]);
    expect(calls).toEqual([]);
  });

  it("counts persistent Firefox UnknownError open-request failures on getItem after retry without warning (prod RQk3YKC_7feCqwJE)", async () => {
    const local = new FakeLocalStorage();
    local.setItem("incognito_threads", "[]");
    installLocalStorage(local);
    const { backend } = createMemoryBackend();
    backend.get = async () => ({
      ok: false,
      stage: "open-request",
      openRetried: true,
      openRetryCount: 1,
      openRequest: {
        elapsedMs: 441,
        upgradeStarted: false,
        hiddenDuringRequest: false,
      },
      error: new DOMException(
        "The operation failed for reasons unrelated to the database itself and not covered by any other error code.",
        "UnknownError",
      ),
    });
    const outcomes: string[] = [];
    const calls: Array<{ level: string; message: string }> = [];
    const logger: EndpointLogger = {
      debug: () => undefined,
      info: (message) => {
        outcomes.push(message);
      },
      warn: (message) => {
        calls.push({ level: "warn", message });
      },
      error: (message) => {
        calls.push({ level: "error", message });
      },
      vibe: () => undefined,
      isDebugEnabled: false,
    };
    const store = createLargeStorage(() => backend);

    expect(await store.getItem("incognito_threads", logger)).toBe("[]");
    expect(outcomes).toEqual([
      OperationalOutcome.INDEXED_DB_BACKING_STORE_UNAVAILABLE,
    ]);
    expect(calls).toEqual([]);
  });

  it("counts persistent WebKit open-file failures on getItem after retry without warning (prod RQk3YKC_7feCqwJE)", async () => {
    const local = new FakeLocalStorage();
    local.setItem("chat-draft", "fallback draft");
    installLocalStorage(local);
    const { backend } = createMemoryBackend();
    backend.get = async () => ({
      ok: false,
      stage: "open-request",
      openRetried: true,
      openRetryCount: 1,
      error: new DOMException(
        "Unable to open database file on disk",
        "UnknownError",
      ),
    });
    const outcomes: string[] = [];
    const calls: Array<{ level: string; message: string }> = [];
    const logger: EndpointLogger = {
      debug: () => undefined,
      info: (message) => {
        outcomes.push(message);
      },
      warn: (message) => {
        calls.push({ level: "warn", message });
      },
      error: (message) => {
        calls.push({ level: "error", message });
      },
      vibe: () => undefined,
      isDebugEnabled: false,
    };
    const store = createLargeStorage(() => backend);

    expect(await store.getItem("chat-draft", logger)).toBe("fallback draft");
    expect(outcomes).toEqual([
      OperationalOutcome.INDEXED_DB_BACKING_STORE_UNAVAILABLE,
    ]);
    expect(calls).toEqual([]);
  });

  it("retries removeItem once on WebKit transaction-abort UnknownError (prod zQ4g6C_WSbDu5V5A)", async () => {
    const local = new FakeLocalStorage();
    installLocalStorage(local);
    const { backend, data } = createMemoryBackend();
    data.set("chat-draft:attachments", "[old]");
    const originalDelete = backend.delete;
    let deleteAttempts = 0;
    backend.delete = async (key): ReturnType<LargeStoreBackend["delete"]> => {
      deleteAttempts += 1;
      if (deleteAttempts === 1) {
        return {
          ok: false,
          stage: "transaction-abort",
          error: new DOMException("transaction aborted", "UnknownError"),
          transaction: {
            requestSucceeded: true,
            connectionState: "open",
            connectionAgeMs: 103_860,
            elapsedMs: 4_428,
            durability: "default",
            databaseVersion: 1,
            pageVisibility: "visible",
          },
        };
      }
      return originalDelete(key);
    };
    const outcomes: string[] = [];
    const calls: Array<{ level: string; message: string }> = [];
    const logger: EndpointLogger = {
      debug: () => undefined,
      info: (message) => {
        outcomes.push(message);
      },
      warn: (message) => {
        calls.push({ level: "warn", message });
      },
      error: (message) => {
        calls.push({ level: "error", message });
      },
      vibe: () => undefined,
      isDebugEnabled: false,
    };
    const store = createLargeStorage(() => backend);

    await store.removeItem("chat-draft:attachments", logger);
    expect(deleteAttempts).toBe(2);
    expect(data.has("chat-draft:attachments")).toBe(false);
    expect(outcomes).toEqual([OperationalOutcome.INDEXED_DB_REMOVE_VERIFIED]);
    expect(calls).toEqual([]);
  });

  it("retries a write-request that started hidden and lost its transaction after returning to visible (prod M0R6EE2tiQE0zur0)", async () => {
    installLocalStorage(new FakeLocalStorage());
    const docTarget = new EventTarget();
    let visibilityState: DocumentVisibilityState = "hidden";
    Object.defineProperty(docTarget, "visibilityState", {
      get: () => visibilityState,
      configurable: true,
    });
    const originalDoc = Object.getOwnPropertyDescriptor(globalThis, "document");
    Object.defineProperty(globalThis, "document", {
      value: docTarget,
      configurable: true,
    });
    try {
      const { backend, data } = createMemoryBackend();
      const originalPut = backend.put;
      let attempts = 0;
      backend.put = async (key, value) => {
        attempts += 1;
        if (attempts === 1) {
          visibilityState = "visible";
          return {
            ok: false,
            stage: "write-request",
            error: new DOMException(
              "Attempt to delete range from database without an in-progress transaction",
              "UnknownError",
            ),
            transaction: {
              requestSucceeded: false,
              startVisibility: "hidden",
              pageVisibility: "visible",
              elapsedMs: 159,
              durability: "default",
              connectionAgeMs: 42_547,
              connectionState: "open",
              databaseVersion: 1,
            },
          };
        }
        return originalPut(key, value);
      };
      const captured: LoggedCall[] = [];
      const infoLogger = createCapturingLogger(captured, true);
      const store = createLargeStorage(() => backend);

      await store.setItem("chat-draft:t1-attachments", "[img]", infoLogger);
      for (let tick = 0; tick < 10; tick++) {
        await Promise.resolve();
      }
      expect(attempts).toBe(2);
      expect(data.get("chat-draft:t1-attachments")).toBe("[img]");
      expect(captured).toEqual([
        {
          level: "info",
          message: OperationalOutcome.INDEXED_DB_HIDDEN_WRITE_RECOVERED,
          context: {
            key: "chat-draft:t1-attachments",
            valueLength: 5,
            lostWhileVisible: true,
          },
        },
      ]);
    } finally {
      if (originalDoc) {
        Object.defineProperty(globalThis, "document", originalDoc);
      } else {
        Reflect.deleteProperty(globalThis, "document");
      }
    }
  });

  it("ignores a superseded hidden-tab removeItem transaction-abort (prod zQ4g6C_WSbDu5V5A)", async () => {
    installLocalStorage(new FakeLocalStorage());
    const { backend, data } = createMemoryBackend();
    const resolvers: Array<(result: LargeStoreResult<true>) => void> = [];
    let deleteCalls = 0;
    backend.delete = (): ReturnType<LargeStoreBackend["delete"]> => {
      deleteCalls += 1;
      return new Promise((resolve) => {
        resolvers.push(resolve);
      });
    };
    const captured: LoggedCall[] = [];
    const testLogger = createCapturingLogger(captured);
    const store = createLargeStorage(() => backend);

    const firstRemove = store.removeItem("chat-draft:t1", testLogger);
    await store.setItem("chat-draft:t1", "new draft", testLogger);
    resolvers[0]?.({
      ok: false,
      stage: "transaction-abort",
      error: new DOMException("transaction aborted", "UnknownError"),
      transaction: {
        requestSucceeded: true,
        requestSucceededAfterMs: 140,
        requestSucceededVisibility: "hidden",
        startVisibility: "hidden",
        pageVisibility: "visible",
        elapsedMs: 160,
        durability: "default",
        connectionAgeMs: 42_546,
        connectionState: "open",
        databaseVersion: 1,
      },
    });
    await firstRemove;

    expect(deleteCalls).toBe(1);
    expect(data.get("chat-draft:t1")).toBe("new draft");
    expect(captured).toEqual([]);
  });

  it("retries setItem once on a fresh connection when transaction-setup throws InvalidStateError (prod 6fR2oeg7gE7RJu-w)", async () => {
    installLocalStorage(new FakeLocalStorage());
    const { backend, data } = createMemoryBackend();
    const put = backend.put;
    let attempts = 0;
    backend.put = async (key, value): ReturnType<LargeStoreBackend["put"]> => {
      attempts += 1;
      return attempts === 1
        ? {
            ok: false,
            stage: "transaction-setup",
            error: new DOMException(
              "A mutation operation was attempted on a database that did not allow mutations.",
              "InvalidStateError",
            ),
          }
        : put(key, value);
    };
    const captured: LoggedCall[] = [];
    const testLogger = createCapturingLogger(captured);
    const store = createLargeStorage(() => backend);

    await store.setItem("incognito_message_threads", '{"t1":1}', testLogger);

    expect(attempts).toBe(2);
    expect(data.get("incognito_message_threads")).toBe('{"t1":1}');
    expect(captured).toEqual([]);
  });
});
