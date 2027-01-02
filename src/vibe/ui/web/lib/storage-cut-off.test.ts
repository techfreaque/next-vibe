/** What happens to a value when the browser takes the database away from it. */

import { afterEach, beforeEach, describe, expect, it } from "bun:test";

import type { EndpointLogger, LoggerMetadata } from "../../../logger/types";
import {
  createIndexedDbBackend,
  createLargeStorage,
  resetQuotaOverflowForTests,
  type LargeStorage,
} from "./storage";

type Ending =
  | "commit"
  | "cut-off"
  | "blob-failure"
  | "abort-before-read"
  | "abort-after-return"
  | "read-without-transaction"
  | "unreadable-value";

type StoreKey = string | string[];

/** An IndexedDB of one store. `endings` says how the next transactions end. */
class FakeIndexedDb {
  readonly stored = new Map<string, string>();
  readonly endings: Ending[] = [];
  opens = 0;

  private transaction(): EventTarget {
    const ending = this.endings.shift() ?? "commit";
    const staged = new Map<string, string | undefined>();
    const { stored } = this;
    let open = 0;
    let isOver = false;
    const tx = Object.assign(new EventTarget(), {
      error: null as DOMException | null,
      durability: "default",
      abort: () => undefined,
      objectStore: () => ({
        get: (key: StoreKey) =>
          run(() => stored.get(String(key)), !Array.isArray(key)),
        getKey: (key: StoreKey) =>
          run(() => (stored.has(String(key)) ? String(key) : undefined)),
        put: (value: string, key: StoreKey) =>
          run(() => void staged.set(String(key), value)),
        delete: (key: StoreKey) =>
          run(() => void staged.set(String(key), undefined)),
      }),
    });
    const abort = (message: string, name: string): void => {
      isOver = true;
      tx.error = new DOMException(message, name);
      tx.dispatchEvent(new Event("abort"));
    };
    const run = (
      work: () => string | undefined,
      readsValue = false,
    ): EventTarget => {
      const request = Object.assign(new EventTarget(), {
        result: undefined as string | undefined,
        error: null as DOMException | null,
      });
      open += 1;
      queueMicrotask(() => {
        if (isOver) {
          return;
        }
        if (ending === "abort-before-read") {
          abort("transaction aborted", "UnknownError");
          return;
        }
        if (ending === "abort-after-return") {
          Object.assign(document, { visibilityState: "visible" });
          document.dispatchEvent(new Event("visibilitychange"));
          isOver = true;
          // iOS gives no error object here.
          tx.dispatchEvent(new Event("abort"));
          return;
        }
        if (ending === "read-without-transaction") {
          isOver = true;
          request.error = new DOMException(
            "Attempt to get a record from database without an in-progress transaction",
            "UnknownError",
          );
          request.dispatchEvent(new Event("error"));
          return;
        }
        if (ending === "unreadable-value" && readsValue) {
          isOver = true;
          request.error = new DOMException(
            "Failed to read large IndexedDB value",
            "DataError",
          );
          request.dispatchEvent(new Event("error"));
          return;
        }
        if (ending === "cut-off") {
          isOver = true;
          request.error = new DOMException("aborted", "AbortError");
          request.dispatchEvent(new Event("error"));
          return;
        }
        request.result = work();
        request.dispatchEvent(new Event("success"));
        open -= 1;
        queueMicrotask(() => {
          if (open > 0 || isOver) {
            return;
          }
          if (ending === "blob-failure") {
            abort("Failed to write blobs (IOError)", "DataError");
            return;
          }
          isOver = true;
          for (const [key, value] of staged) {
            if (value === undefined) {
              stored.delete(key);
            } else {
              stored.set(key, value);
            }
          }
          tx.dispatchEvent(new Event("complete"));
        });
      });
      return request;
    };
    return tx;
  }

  open(): EventTarget {
    this.opens += 1;
    const request = Object.assign(new EventTarget(), {
      result: Object.assign(new EventTarget(), {
        version: 1,
        objectStoreNames: { contains: () => true },
        transaction: () => this.transaction(),
        close: () => undefined,
      }),
    });
    queueMicrotask(() => request.dispatchEvent(new Event("success")));
    return request;
  }
}

const THREADS = "incognito_message_threads";
const DRAFT = "chat-draft:new-attachments";

describe("a value the browser's database does not take", () => {
  const local = new Map<string, string>();
  const reports: { message: string; context: LoggerMetadata }[] = [];
  const report = (message: string, context?: LoggerMetadata): void => {
    reports.push({ message, context: context ?? {} });
  };
  const logger: EndpointLogger = {
    info: () => undefined,
    vibe: () => undefined,
    debug: () => undefined,
    isDebugEnabled: false,
    error: report,
    warn: report,
  };
  const originals = (["indexedDB", "document", "localStorage"] as const).map(
    (name) =>
      [name, Object.getOwnPropertyDescriptor(globalThis, name)] as const,
  );
  let database: FakeIndexedDb;
  let page: EventTarget & { visibilityState: DocumentVisibilityState };

  const install = (name: string, value: object): void => {
    Object.defineProperty(globalThis, name, { configurable: true, value });
  };
  const newPage = (): LargeStorage => {
    const backend = createIndexedDbBackend();
    return createLargeStorage(() => backend, [0, 1, 2]);
  };
  const show = (visibilityState: DocumentVisibilityState): void => {
    page.visibilityState = visibilityState;
    page.dispatchEvent(new Event("visibilitychange"));
  };

  beforeEach(() => {
    local.clear();
    reports.length = 0;
    resetQuotaOverflowForTests();
    database = new FakeIndexedDb();
    page = Object.assign(new EventTarget(), {
      visibilityState: "visible" as const,
    });
    install("indexedDB", database);
    install("document", page);
    install("localStorage", {
      getItem: (key: string) => local.get(key) ?? null,
      setItem: (key: string, value: string) => void local.set(key, value),
      removeItem: (key: string) => void local.delete(key),
    });
  });

  afterEach(() => {
    for (const [name, original] of originals) {
      if (original) {
        Object.defineProperty(globalThis, name, original);
      } else {
        Reflect.deleteProperty(globalThis, name);
      }
    }
  });

  it("goes out again on a new connection when another write took the database down (prod wXXQWW4sfn57Hk3X)", async () => {
    const storage = newPage();
    database.endings.push("cut-off", "cut-off");
    await storage.setItem(THREADS, "[a]", logger);
    expect(database.stored.get(THREADS)).toBe("[a]");
    expect(database.opens).toBe(3);
    expect(reports).toEqual([]);
  });

  it("is read again the same way (prod yYCvY2jVbU2xjqAH)", async () => {
    const storage = newPage();
    database.stored.set(THREADS, "[a]");
    database.endings.push("cut-off", "cut-off");
    expect(await storage.getItem(THREADS, logger)).toBe("[a]");
    expect(reports).toEqual([]);
  });

  it("survives a reload when the database stays away, and wins over the older copy", async () => {
    database.stored.set(THREADS, "[old]");
    database.endings.push("cut-off", "cut-off", "cut-off", "cut-off");
    const storage = newPage();
    await storage.setItem(THREADS, "[new]", logger);
    expect(reports).toHaveLength(1);
    expect(reports[0]?.context).toMatchObject({
      errorName: "AbortError",
      indexedDbRetainedForPage: true,
    });
    expect(await newPage().getItem(THREADS, logger)).toBe("[new]");
    expect(database.stored.get(THREADS)).toBe("[new]");
    expect(local.has(THREADS)).toBe(false);
  });

  it("does not put an older value over a newer one after the pause", async () => {
    const storage = newPage();
    database.endings.push("cut-off", "cut-off");
    const first = storage.setItem(THREADS, "[first]", logger);
    await Bun.sleep(0);
    expect(await storage.getItem(THREADS, logger)).toBe("[first]");
    await storage.setItem(THREADS, "[second]", logger);
    await first;
    expect(database.stored.get(THREADS)).toBe("[second]");
    expect(await storage.getItem(THREADS, logger)).toBe("[second]");
    expect(reports).toEqual([]);
  });

  it("stays readable when the disk refuses it, and is stored once it can be (prod W_sCFhExu-dHD6Pz)", async () => {
    const storage = newPage();
    database.endings.push("blob-failure", "blob-failure");
    await storage.setItem(DRAFT, "[photo]", logger);
    await Bun.sleep(1);
    expect(reports).toHaveLength(1);
    expect(reports[0]?.context).toMatchObject({
      errorName: "DataError",
      indexedDbForegroundWriteRetry: true,
      indexedDbRetainedForPage: true,
    });
    expect(await storage.getItem(DRAFT, logger)).toBe("[photo]");
    expect(local.has(DRAFT)).toBe(false);
    show("visible");
    await Bun.sleep(1);
    expect(database.stored.get(DRAFT)).toBe("[photo]");
  });

  it("survives a reload when the disk refuses it twice (prod W_sCFhExu-dHD6Pz)", async () => {
    const key = "incognito_messages:thread";
    database.stored.set(key, "[old]");
    database.endings.push("blob-failure", "blob-failure");
    await newPage().setItem(key, "[new]", logger);
    await Bun.sleep(1);
    expect(reports).toHaveLength(1);
    expect(await newPage().getItem(key, logger)).toBe("[new]");
    expect(database.stored.get(key)).toBe("[new]");
    expect(local.has(key)).toBe(false);
  });

  it("is told apart from an empty one when its file cannot be read (prod LXnCraGxt3TYmBf8)", async () => {
    const storage = newPage();
    await storage.setItem(THREADS, "{}", logger);
    database.endings.push("unreadable-value", "unreadable-value");
    expect(await storage.readItem(THREADS, logger)).toEqual({
      readable: false,
      outOfReach: false,
    });
    expect(await storage.getItem(THREADS, logger)).toBeNull();
    expect(reports).toHaveLength(2);
    expect(await storage.readItem("never-stored", logger)).toEqual({
      readable: true,
      value: null,
    });
  });

  it("is out of reach when the database itself gives no answer", async () => {
    const storage = newPage();
    await storage.setItem(THREADS, "{}", logger);
    database.endings.push("cut-off", "cut-off", "cut-off", "cut-off");
    expect(await storage.readItem(THREADS, logger)).toEqual({
      readable: false,
      outOfReach: true,
    });
  });

  it("is removed without reading it (prod bApKSM-LvaZDYoUo)", async () => {
    const storage = newPage();
    await storage.setItem(DRAFT, "[photo]", logger);
    database.endings.push("unreadable-value");
    await storage.removeItem(DRAFT, logger);
    expect(database.stored.has(DRAFT)).toBe(false);
    expect(reports).toEqual([]);
  });

  describe("removed while the page is hidden and ended before it was read (prod zQ4g6C_WSbDu5V5A)", () => {
    const removeWhileHidden = async (storage: LargeStorage): Promise<void> => {
      show("hidden");
      database.endings.push("abort-before-read");
      const removed = storage.removeItem(DRAFT, logger);
      await Bun.sleep(1);
      expect(reports).toEqual([]);
      return removed;
    };

    it("is finished when the page returns", async () => {
      const storage = newPage();
      await storage.setItem(DRAFT, "[photo]", logger);
      const removed = removeWhileHidden(storage);
      await Bun.sleep(3);
      expect(await storage.getItem(DRAFT, logger)).toBeNull();
      show("visible");
      await removed;
      expect(database.stored.has(DRAFT)).toBe(false);
      expect(reports).toEqual([]);
    });

    it("is finished when a read lost its transaction (prod LyNJOjT9f0nSFh9q)", async () => {
      const storage = newPage();
      await storage.setItem(DRAFT, "[photo]", logger);
      show("hidden");
      database.endings.push("read-without-transaction");
      const removed = storage.removeItem(DRAFT, logger);
      await Bun.sleep(3);
      expect(await storage.getItem(DRAFT, logger)).toBeNull();
      show("visible");
      await removed;
      expect(database.stored.has(DRAFT)).toBe(false);
      expect(reports).toEqual([]);
    });

    it("is finished when the page learns of it only after its return", async () => {
      const storage = newPage();
      await storage.setItem(DRAFT, "[photo]", logger);
      show("hidden");
      database.endings.push("abort-after-return");
      await storage.removeItem(DRAFT, logger);
      expect(database.stored.has(DRAFT)).toBe(false);
      expect(reports).toEqual([]);
    });

    it("is a save that goes out again after the return", async () => {
      const storage = newPage();
      show("hidden");
      database.endings.push("abort-after-return");
      await storage.setItem(DRAFT, "[photo]", logger);
      await Bun.sleep(3);
      expect(database.stored.get(DRAFT)).toBe("[photo]");
      expect(reports).toEqual([]);
    });

    it("has nothing to do when nothing was stored", async () => {
      const removed = removeWhileHidden(newPage());
      await Bun.sleep(3);
      show("visible");
      await removed;
      expect(reports).toEqual([]);
    });

    it("leaves what another tab stored meanwhile, and says so", async () => {
      const storage = newPage();
      await storage.setItem(DRAFT, "[photo]", logger);
      const removed = removeWhileHidden(storage);
      await Bun.sleep(3);
      await newPage().setItem(DRAFT, "[other tab]", logger);
      show("visible");
      await removed;
      expect(database.stored.get(DRAFT)).toBe("[other tab]");
      expect(reports).toHaveLength(1);
      expect(reports[0]?.context).toMatchObject({
        indexedDbRemoveVerification: "present",
      });
    });
  });
});
