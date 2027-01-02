import { OperationalOutcome } from "../../../logger/operational-outcomes";
import {
  reportStorageFailure,
  type StorageUsage,
} from "../../../logger/storage-failure";
import type { EndpointLogger } from "../../../logger/types";

// Cross-platform storage interface
export interface Storage {
  getItem: (key: string, logger: EndpointLogger) => Promise<string | null>;
  setItem: (
    key: string,
    value: string,
    logger: EndpointLogger,
  ) => Promise<void>;
  removeItem: (key: string, logger: EndpointLogger) => Promise<void>;
}

export type StoredItem =
  | { readable: true; value: string | null }
  | {
      readable: false;
      /** True: no key can be read, also none that was never stored. */
      outOfReach: boolean;
    };

const readable = (value: string | null): StoredItem => ({
  readable: true,
  value,
});

export interface LargeStorage extends Storage {
  /**
   * `getItem` answers null for a value that cannot be read. Whoever changes a
   * stored value and writes it back asks here, or it replaces what it could
   * not read.
   */
  readItem: (key: string, logger: EndpointLogger) => Promise<StoredItem>;
}

// Platform-specific storage for Web using localStorage
export const storage: Storage = {
  getItem: (key: string, logger: EndpointLogger): Promise<string | null> => {
    const local = getLocalItem(key, logger);
    // A large text draft the quota cleanup moved to IndexedDB.
    if (local === null && SPILLABLE_TEXT_DRAFT_KEY.test(key)) {
      return largeStorage.getItem(key, logger);
    }
    return Promise.resolve(local);
  },

  setItem: (
    key: string,
    value: string,
    logger: EndpointLogger,
  ): Promise<void> => {
    if (
      SPILLABLE_TEXT_DRAFT_KEY.test(key) &&
      value.length >= SPILL_TEXT_DRAFT_MIN_CHARS &&
      getIndexedDbBackend()
    ) {
      // A long text is kept twice while it is sent, and two of them fill
      // localStorage (prod AGrwwxKhWGDx24A9). `getItem` looks there first.
      removeLocalItem(key, logger);
      return largeStorage.setItem(key, value, logger);
    }
    setLocalItem(key, value, logger);
    return Promise.resolve();
  },

  removeItem: (key: string, logger: EndpointLogger): Promise<void> => {
    removeLocalItem(key, logger);
    if (SPILLABLE_TEXT_DRAFT_KEY.test(key)) {
      return largeStorage.removeItem(key, logger);
    }
    return Promise.resolve();
  },
};

type WebStorageArea = "localStorage" | "sessionStorage";

/** The part of the DOM `Storage` interface these helpers use. */
interface WebStorageLike {
  readonly length: number;
  key: (index: number) => string | null;
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
}

/** Page-lifetime stand-in for a Web Storage area the browser has disabled. */
class MemoryWebStorage implements WebStorageLike {
  private readonly items = new Map<string, string>();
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
    this.items.set(key, value);
  }
  removeItem(key: string): void {
    this.items.delete(key);
  }
}

const memoryFallback: Record<WebStorageArea, MemoryWebStorage | null> = {
  localStorage: null,
  sessionStorage: null,
};

/**
 * Browser environment a disabled Web Storage comes from. Small closed set so
 * every page view of one environment lands on one error row (the family is
 * part of the message); the raw user agent stays on the row as metadata.
 */
export type WebStorageEnvironment =
  | "instagram-webview"
  | "facebook-webview"
  | "tiktok-webview"
  | "snapchat-webview"
  | "line-webview"
  | "android-webview"
  | "ios-webview"
  | "safari"
  | "firefox"
  | "chromium"
  | "other"
  | "unknown";

/** Classify a user agent into the environments that disable Web Storage. */
export function classifyWebStorageEnvironment(
  userAgent: string | null,
): WebStorageEnvironment {
  if (!userAgent) {
    return "unknown";
  }
  if (/Instagram/i.test(userAgent)) {
    return "instagram-webview";
  }
  if (/FBAN|FBAV|FB_IAB|FBIOS|\[FB/.test(userAgent)) {
    return "facebook-webview";
  }
  if (/musical_ly|BytedanceWebview|TikTok/i.test(userAgent)) {
    return "tiktok-webview";
  }
  if (/Snapchat/i.test(userAgent)) {
    return "snapchat-webview";
  }
  if (/\bLine\//.test(userAgent)) {
    return "line-webview";
  }
  const isAndroid = /Android/i.test(userAgent);
  // Android System WebView marks itself with "; wv)" (third-party browsers
  // built on it, e.g. Aloha, keep the marker)
  if (isAndroid && /;\s*wv\)/.test(userAgent)) {
    return "android-webview";
  }
  const isIos = /iPhone|iPad|iPod/.test(userAgent);
  // WKWebView has no "Safari/" token; real Safari and iOS Chrome/Firefox do
  if (
    isIos &&
    userAgent.includes("AppleWebKit") &&
    !userAgent.includes("Safari/")
  ) {
    return "ios-webview";
  }
  if (/Firefox\/|FxiOS\//.test(userAgent)) {
    return "firefox";
  }
  if (/Chrome\/|Chromium\/|CriOS\/|Edg\//.test(userAgent)) {
    return "chromium";
  }
  if (userAgent.includes("Safari/") && userAgent.includes("Version/")) {
    return "safari";
  }
  return "other";
}

function currentUserAgent(): string | null {
  try {
    return typeof navigator === "undefined" ? null : navigator.userAgent;
  } catch {
    return null;
  }
}

/** The area itself, missing (SSR/worker), or refused by the browser (null or throwing getter). */
function openWebStorageArea(
  area: WebStorageArea,
):
  | { kind: "missing" }
  | { kind: "store"; store: WebStorageLike }
  | { kind: "disabled"; disabledBy: Error | string; isNull: boolean } {
  try {
    // Evaluate `typeof localStorage` / `typeof sessionStorage` inside try:
    // Safari invokes the Window getter on `typeof` and throws SecurityError
    // ("The operation is insecure.") when cookies/storage are blocked (prod
    // XHuJHLjn9P-FldQn, iHl-0W4Tc7amD4cG, zwquSIQwsUUdsIDk 2026-12-21).
    const missing =
      area === "localStorage"
        ? typeof localStorage === "undefined"
        : typeof sessionStorage === "undefined";
    if (missing) {
      return { kind: "missing" };
    }
    const store: WebStorageLike | null =
      area === "localStorage" ? localStorage : sessionStorage;
    if (store) {
      return { kind: "store", store };
    }
    return {
      kind: "disabled",
      disabledBy: `${area} is null (Web Storage disabled by the browser)`,
      isNull: true,
    };
  } catch (error) {
    return {
      kind: "disabled",
      disabledBy: error instanceof Error ? error : String(error),
      isNull: false,
    };
  }
}

/** Disabled Web Storage is reported once per page, for all areas together. */
let disabledStorageReported = false;

/**
 * The Web Storage area to use, or null when there is none (SSR / workers:
 * "nothing stored", debug-logged only).
 *
 * Some browsers disable Web Storage for the whole page: Android WebViews with
 * DOM storage off expose `localStorage === null`, sandboxed frames and some
 * privacy modes throw a SecurityError on access. Every get/set/remove would
 * then fail the same way (one log row per key per call). Instead the page
 * switches to an in-memory store and reports the condition ONCE per page
 * (both areas are probed together): values still work for this page view but
 * are lost on reload, so it is an error. The report names the browser
 * environment so one environment is one error row. Per-call failures on a
 * working area (quota) are still reported by the callers below.
 */
function resolveWebStorage(
  area: WebStorageArea,
  key: string,
  logger: EndpointLogger,
): WebStorageLike | null {
  const fallback = memoryFallback[area];
  if (fallback) {
    return fallback;
  }
  const opened = openWebStorageArea(area);
  if (opened.kind === "missing") {
    logger.debug(`[storage] ${area} unavailable (SSR/worker)`, { key });
    return null;
  }
  if (opened.kind === "store") {
    return opened.store;
  }
  const memory = new MemoryWebStorage();
  memoryFallback[area] = memory;
  if (disabledStorageReported) {
    // Already reported for this page (the other area was probed then)
    return memory;
  }
  disabledStorageReported = true;
  const otherArea: WebStorageArea =
    area === "localStorage" ? "sessionStorage" : "localStorage";
  const other = openWebStorageArea(otherArea);
  const otherDisabled = other.kind === "disabled";
  if (otherDisabled) {
    memoryFallback[otherArea] = new MemoryWebStorage();
  }
  const userAgent = currentUserAgent();
  const environment = classifyWebStorageEnvironment(userAgent);
  // Chrome for Android always has localStorage or throws. A plain null is the
  // setting of an app that embeds the WebView, also when the app sends a user
  // agent without the WebView marker.
  const isUnmarkedWebView =
    area === "localStorage" &&
    opened.isNull &&
    environment === "chromium" &&
    /Android/i.test(userAgent ?? "");
  reportStorageFailure(logger, {
    platform: "web",
    area,
    operation: "open",
    key,
    error: opened.disabledBy,
    disabled: true,
    environment: isUnmarkedWebView ? "android-webview" : environment,
    extra: {
      disabledAreas: otherDisabled ? "localStorage+sessionStorage" : area,
      otherAreaErrorName:
        other.kind === "disabled"
          ? other.disabledBy instanceof Error
            ? other.disabledBy.name
            : "UnknownError"
          : null,
      cookieEnabled:
        typeof navigator === "undefined" ? null : navigator.cookieEnabled,
    },
  });
  return memory;
}

/**
 * Whether what is stored under this key is still there after a reload. A
 * blocked or full storage keeps values in this page's memory only.
 */
export function survivesReload(key: string, logger: EndpointLogger): boolean {
  resolveWebStorage("localStorage", key, logger);
  resolveWebStorage("sessionStorage", key, logger);
  return (
    memoryFallback.localStorage === null &&
    memoryFallback.sessionStorage === null &&
    !quotaOverflow.has(key)
  );
}

/** Test hook: forget a previous disabled-storage fallback. */
export function resetWebStorageFallbackForTests(): void {
  memoryFallback.localStorage = null;
  memoryFallback.sessionStorage = null;
  disabledStorageReported = false;
}

// ─── Sync localStorage helpers ────────────────────────────────────────────────
// Use these when synchronous access is required (e.g. event handlers, bridge protocols).

/**
 * Keys that are only ever read through `largeStorage` (IndexedDB first).
 * Builds before 2026-11-13 wrote them to localStorage; a copy left there can
 * fill the whole ~5 MB origin quota (prod 2026-11-17: `incognito_messages` at
 * 5.2 MB made every draft/tour write fail, 425 failed writes from one tab).
 */
const LARGE_VALUE_KEY = /^incognito_|^chat-draft:.+-attachments$/;

/**
 * Keys holding attachment bytes (base64 drafts). They live in IndexedDB or,
 * without it, in this page's memory, never in localStorage: one photo draft
 * there took 3.25 MB of the ~5 MB origin quota and the next draft write
 * failed (prod T6Sjd8NVh7DV8kJO 12-17, iOS in-app browser).
 */
export const PAGE_OR_INDEXED_DB_ONLY_KEY = /^chat-draft:.+-attachments$/;

/**
 * Text drafts (`chat-draft:<context>`, not their attachments) are read through
 * `storage`, which falls back to IndexedDB. A large one in localStorage can
 * take most of the ~5 MB origin quota: prod c6j1fLLr6CEcS91e 12-18 (Firefox),
 * a 2.9 M char draft of another thread left no room for the next 2.9 M char
 * draft, and the cleanup moved nothing. Text drafts of at least
 * SPILL_TEXT_DRAFT_MIN_CHARS are written to IndexedDB, and the cleanup moves
 * those an older build left.
 */
const SPILLABLE_TEXT_DRAFT_KEY = /^chat-draft:(?!.*-attachments$)/;
const SPILL_TEXT_DRAFT_MIN_CHARS = 100_000;

/**
 * A quota failure while everything else stored is under 1% of the value:
 * freeing the rest could never make room for it.
 */
const VALUE_OVER_BUDGET_FACTOR = 100;

/**
 * Values a full localStorage could not take, kept for this page view. Later
 * writes of the same key go here directly (no repeated failing setItem) until
 * freeing quota lets them move back.
 */
const quotaOverflow = new Map<string, string>();
/** Keys whose quota failure was already reported on this page. */
const quotaReported = new Set<string>();
/** One quota cleanup per page: move stale large values to IndexedDB. */
let quotaCleanup: Promise<void> | null = null;

function isQuotaError(error: Error | string): boolean {
  const text =
    typeof error === "string" ? error : `${error.name} ${error.message}`;
  return /quota/i.test(text);
}

/** Test hook: forget quota overflow state. */
export function resetQuotaOverflowForTests(): void {
  quotaOverflow.clear();
  quotaReported.clear();
  quotaCleanup = null;
}

/**
 * Free localStorage quota: move stale large values (LARGE_VALUE_KEY) to
 * IndexedDB, where `largeStorage` reads them, then write back the values that
 * overflowed into memory. Runs once per page.
 */
function freeLocalQuota(
  store: WebStorageLike,
  logger: EndpointLogger,
): Promise<void> {
  if (quotaCleanup) {
    return quotaCleanup;
  }
  quotaCleanup = (async (): Promise<void> => {
    const backend = getIndexedDbBackend();
    const candidates: string[] = [];
    const spillDrafts: string[] = [];
    try {
      for (let i = 0; i < store.length; i++) {
        const storedKey = store.key(i);
        if (storedKey !== null && LARGE_VALUE_KEY.test(storedKey)) {
          candidates.push(storedKey);
        } else if (
          storedKey !== null &&
          SPILLABLE_TEXT_DRAFT_KEY.test(storedKey) &&
          (store.getItem(storedKey)?.length ?? 0) >= SPILL_TEXT_DRAFT_MIN_CHARS
        ) {
          spillDrafts.push(storedKey);
        }
      }
    } catch {
      // Enumeration failing leaves nothing to move; overflow stays in memory
    }
    const moved: string[] = [];
    const dropped: string[] = [];
    let freedChars = 0;
    if (!backend) {
      // Attachment bytes written to localStorage by older builds: without
      // IndexedDB they have nowhere to move and only block the quota.
      for (const largeKey of candidates) {
        if (!PAGE_OR_INDEXED_DB_ONLY_KEY.test(largeKey)) {
          continue;
        }
        const legacy = store.getItem(largeKey);
        try {
          store.removeItem(largeKey);
          dropped.push(largeKey);
          freedChars += largeKey.length + (legacy?.length ?? 0);
        } catch {
          // Still there; the next page's cleanup retries
        }
      }
    }
    if (backend) {
      for (const largeKey of candidates) {
        const legacy = store.getItem(largeKey);
        if (legacy === null) {
          continue;
        }
        // largeStorage reads IndexedDB first: an existing copy there is the
        // live one and the localStorage copy is dead weight, unless the copy
        // was written while IndexedDB could not open (then it is newer).
        const existing = await backend.get(largeKey);
        const deferred = isDeferredToLocal(largeKey, logger);
        if (!existing.ok && !deferred) {
          // Nobody knows what IndexedDB holds: never write over it.
          continue;
        }
        if (deferred || !(existing.ok && existing.value !== null)) {
          const put = await backend.put(largeKey, legacy);
          if (!put.ok) {
            await reportIdb(
              backend,
              "migrate",
              largeKey,
              put,
              logger,
              legacy.length,
            );
            continue;
          }
        }
        if (deferred) {
          clearDeferredToLocal(largeKey, logger);
        }
        try {
          store.removeItem(largeKey);
          moved.push(largeKey);
          freedChars += largeKey.length + legacy.length;
        } catch {
          // Still readable from IndexedDB; the next cleanup retries
        }
      }
    }
    if (backend) {
      // storage.getItem reads these from IndexedDB once localStorage has none.
      for (const draftKey of spillDrafts) {
        const draft = store.getItem(draftKey);
        if (draft === null) {
          continue;
        }
        const put = await backend.put(draftKey, draft);
        if (!put.ok) {
          await reportIdb(
            backend,
            "migrate",
            draftKey,
            put,
            logger,
            draft.length,
          );
          continue;
        }
        try {
          store.removeItem(draftKey);
          moved.push(draftKey);
          freedChars += draftKey.length + draft.length;
        } catch {
          // Still readable from localStorage; the next cleanup retries
        }
      }
    }
    const restored: string[] = [];
    for (const [overflowKey, value] of quotaOverflow) {
      try {
        store.setItem(overflowKey, value);
        quotaOverflow.delete(overflowKey);
        restored.push(overflowKey);
      } catch {
        break; // still full: the rest stays in memory for this page
      }
    }
    logger.info("[storage] localStorage quota cleanup", {
      hasIndexedDb: backend !== null,
      candidates: candidates.join(", ").slice(0, 300),
      textDrafts: spillDrafts.length,
      movedToIndexedDb: moved.join(", ").slice(0, 300),
      droppedAttachmentDrafts: dropped.length,
      freedChars,
      restoredKeys: restored.length,
      stillInMemory: quotaOverflow.size,
    });
  })();
  return quotaCleanup;
}

export function getLocalItem(
  key: string,
  logger: EndpointLogger,
): string | null {
  const overflow = quotaOverflow.get(key);
  if (overflow !== undefined) {
    return overflow;
  }
  const store = resolveWebStorage("localStorage", key, logger);
  if (!store) {
    return null;
  }
  try {
    return store.getItem(key);
  } catch (error) {
    reportStorageFailure(logger, {
      platform: "web",
      area: "localStorage",
      operation: "get",
      key,
      error: error instanceof Error ? error : String(error),
    });
    return null;
  }
}

export function setLocalItem(
  key: string,
  value: string,
  logger: EndpointLogger,
): void {
  if (quotaOverflow.has(key)) {
    // localStorage was full for this key: keep it in memory instead of
    // failing (and reporting) the same write on every keystroke
    quotaOverflow.set(key, value);
    return;
  }
  const store = resolveWebStorage("localStorage", key, logger);
  if (!store) {
    return;
  }
  try {
    store.setItem(key, value);
  } catch (error) {
    const failure = error instanceof Error ? error : String(error);
    if (!isQuotaError(failure)) {
      reportStorageFailure(logger, {
        platform: "web",
        area: "localStorage",
        operation: "set",
        key,
        error: failure,
        valueLength: value.length,
        usage: storageUsage(store),
      });
      return;
    }
    quotaOverflow.set(key, value);
    const usage = storageUsage(store);
    const firstForKey = !quotaReported.has(key);
    quotaReported.add(key);
    if (!firstForKey) {
      void freeLocalQuota(store, logger);
      return;
    }
    void freeLocalQuota(store, logger).then(() => {
      const usedCharsAfterCleanup = storageUsage(store).usedChars ?? null;
      // The area is all but empty and the write still failed: the value by
      // itself is larger than this browser's localStorage budget, so no
      // cleanup can ever make room (prod qET0Izu/30OCXFJ/gcGiCSg: 11.4 M char
      // draft attachments next to ~5 K chars in X's iOS in-app browser,
      // which has no IndexedDB). It lives in memory for this page.
      if (
        quotaOverflow.has(key) &&
        usedCharsAfterCleanup !== null &&
        usedCharsAfterCleanup * VALUE_OVER_BUDGET_FACTOR < value.length
      ) {
        logger.info(OperationalOutcome.LOCAL_STORAGE_VALUE_OVER_BUDGET, {
          key,
          valueLength: value.length,
          usedCharsAfterCleanup,
          keyCount: usage.keyCount ?? null,
          hasIndexedDb: getIndexedDbBackend() !== null,
          fallback: "memory",
        });
        return undefined;
      }
      // Reported once per key and page, after the cleanup, so the row says
      // whether the value is safe again or only lives until reload.
      reportStorageFailure(logger, {
        platform: "web",
        area: "localStorage",
        operation: "set",
        key,
        error: failure,
        valueLength: value.length,
        usage,
        extra: {
          fallback: "memory",
          recoveredAfterCleanup: !quotaOverflow.has(key),
          usedCharsAfterCleanup,
        },
      });
      return undefined;
    });
  }
}

/**
 * What fills the area right now (key names + lengths only), so a quota
 * failure says which key is hogging the ~5 MB origin budget.
 */
function storageUsage(store: WebStorageLike): StorageUsage {
  try {
    let usedChars = 0;
    let largestKey: string | null = null;
    let largestChars = 0;
    for (let i = 0; i < store.length; i++) {
      const storedKey = store.key(i);
      if (storedKey === null) {
        continue;
      }
      const chars = storedKey.length + (store.getItem(storedKey)?.length ?? 0);
      usedChars += chars;
      if (chars > largestChars) {
        largestChars = chars;
        largestKey = storedKey;
      }
    }
    return {
      usedChars,
      keyCount: store.length,
      largestKey,
      largestChars,
    };
  } catch {
    // Usage is diagnostic context only; the failure itself is still reported
    return {};
  }
}

export function removeLocalItem(key: string, logger: EndpointLogger): void {
  quotaOverflow.delete(key);
  const store = resolveWebStorage("localStorage", key, logger);
  if (!store) {
    return;
  }
  try {
    store.removeItem(key);
  } catch (error) {
    reportStorageFailure(logger, {
      platform: "web",
      area: "localStorage",
      operation: "remove",
      key,
      error: error instanceof Error ? error : String(error),
    });
  }
}

// ─── Sync sessionStorage helpers ──────────────────────────────────────────────

export function getSessionItem(
  key: string,
  logger: EndpointLogger,
): string | null {
  const store = resolveWebStorage("sessionStorage", key, logger);
  if (!store) {
    return null;
  }
  try {
    return store.getItem(key);
  } catch (error) {
    reportStorageFailure(logger, {
      platform: "web",
      area: "sessionStorage",
      operation: "get",
      key,
      error: error instanceof Error ? error : String(error),
    });
    return null;
  }
}

export function setSessionItem(
  key: string,
  value: string,
  logger: EndpointLogger,
): void {
  const store = resolveWebStorage("sessionStorage", key, logger);
  if (!store) {
    return;
  }
  try {
    store.setItem(key, value);
  } catch (error) {
    reportStorageFailure(logger, {
      platform: "web",
      area: "sessionStorage",
      operation: "set",
      key,
      error: error instanceof Error ? error : String(error),
      valueLength: value.length,
    });
  }
}

export function removeSessionItem(key: string, logger: EndpointLogger): void {
  const store = resolveWebStorage("sessionStorage", key, logger);
  if (!store) {
    return;
  }
  try {
    store.removeItem(key);
  } catch (error) {
    reportStorageFailure(logger, {
      platform: "web",
      area: "sessionStorage",
      operation: "remove",
      key,
      error: error instanceof Error ? error : String(error),
    });
  }
}

// ─── Large values: IndexedDB with localStorage migration ─────────────────────
// localStorage caps at ~5 MB per origin and blocks the main thread. Values that
// can grow past that (incognito message history with inlined attachments,
// draft attachments) go to IndexedDB, whose quota is a share of free disk.
// Values written by older builds still sit in localStorage: a read that misses
// IndexedDB falls back to localStorage and moves the value over.

/** Outcome of one key-value backend call - never thrown, never rejected. */
export type LargeStoreResult<T> = { ok: true; value: T } | LargeStoreFailure;

interface LargeStoreFailure {
  ok: false;
  openRetried?: true;
  openRetryCount?: number;
  openRequest?: {
    elapsedMs: number;
    upgradeStarted: boolean;
    /** The request was creating the database: it did not exist before. */
    creatingDatabase?: boolean;
    /**
     * The page was hidden at some point while the open request was pending.
     * Mobile WebKit suspends a hidden tab and aborts its pending open; the
     * abort can arrive after the tab is visible again.
     */
    hiddenDuringRequest?: boolean;
    /** Store-missing only: what the repair asked for and what it opened. */
    requestedVersion?: number | null;
    openedVersion?: number;
    storeCount?: number;
  };
  retainedForPage?: true;
  foregroundWriteRetry?: true;
  retryRemoval?: (isCurrent: () => boolean) => Promise<IndexedDbWriteResult>;
  removeVerification?: "present" | "unavailable";
  transaction?: {
    requestSucceeded: boolean;
    requestSucceededAfterMs?: number | null;
    requestSucceededVisibility?: DocumentVisibilityState | null;
    startVisibility?: DocumentVisibilityState | null;
    elapsedMs: number;
    durability: IDBTransactionDurability;
    connectionAgeMs: number;
    connectionState: IndexedDbConnection["state"];
    databaseVersion: number;
    pageVisibility: DocumentVisibilityState | null;
  };
  error: Error | string;
  stage?:
    | "open-call"
    | "open-request"
    | "open-blocked"
    | "store-missing"
    | "transaction-setup"
    | "transaction-error"
    | "transaction-abort"
    | "write-request"
    | "read-request";
}

function isInactiveIndexedDbTransaction(error: Error | string): boolean {
  return (
    (error instanceof Error && error.name === "TransactionInactiveError") ||
    /without an in-progress transaction/i.test(
      typeof error === "string" ? error : error.message,
    )
  );
}

/**
 * The browser took the connection away before this request had its answer, so
 * nothing was read or written. When Chromium cannot write one value to disk it
 * closes the whole database and aborts every other request open at that moment
 * (prod wXXQWW4sfn57Hk3X, yYCvY2jVbU2xjqAH: 139 characters lost beside a
 * draft with "Failed to write blobs (IOError)").
 */
function isCutOff(failure: LargeStoreFailure): boolean {
  const name = typeof failure.error === "string" ? null : failure.error.name;
  return (
    ((failure.stage === "write-request" || failure.stage === "read-request") &&
      name === "AbortError") ||
    (failure.stage === "transaction-setup" && name === "InvalidStateError")
  );
}

/** IndexedDB did not answer: only a localStorage copy can still be read. */
function readElsewhere(
  failure: LargeStoreFailure,
  fallback: string | null,
): StoredItem {
  return fallback === null
    ? {
        readable: false,
        // A value Chromium has and cannot read, by its older and newer name.
        outOfReach:
          failure.stage !== "read-request" ||
          typeof failure.error === "string" ||
          !["DataError", "NotReadableError"].includes(failure.error.name),
      }
    : readable(fallback);
}

/** Pauses before a cut off request goes out again on a new connection. */
const CUT_OFF_RETRY_DELAYS_MS: readonly number[] = [0, 150, 350];

/**
 * Mobile WebKit (iOS Safari) suspends background tabs immediately on
 * `visibilityState === "hidden"` and aborts in-flight IndexedDB readwrite
 * commits with `UnknownError: transaction aborted` / `AbortError` even after
 * the request itself succeeded. Defer those non-quota aborts and flush the
 * latest value when the tab returns to `visible` instead of losing the write.
 */
function isDocumentHidden(): boolean {
  return (
    typeof document !== "undefined" && document.visibilityState === "hidden"
  );
}

/**
 * Resolves `true` once a hidden tab becomes visible again, or `false` if the
 * tab unloads via `pagehide` without ever returning to the foreground.
 */
function waitForPageVisibleOrUnload(): Promise<boolean> {
  if (!isDocumentHidden()) {
    return Promise.resolve(true);
  }
  return new Promise((resolve) => {
    const finish = (visible: boolean): void => {
      if (typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", onVisibility);
      }
      if (typeof window !== "undefined") {
        window.removeEventListener("pageshow", onVisibility);
        window.removeEventListener("pagehide", onUnload);
      }
      resolve(visible);
    };
    const onVisibility = (): void => {
      if (!isDocumentHidden()) {
        finish(true);
      }
    };
    const onUnload = (event: PageTransitionEvent): void => {
      if (!event.persisted) {
        finish(false);
      }
    };
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", onVisibility);
    }
    if (typeof window !== "undefined") {
      window.addEventListener("pageshow", onVisibility);
      window.addEventListener("pagehide", onUnload);
    }
  });
}

/**
 * iOS suspends a hidden page together with its transaction. The page may be
 * visible again when it learns of the end (prod zQ4g6C_WSbDu5V5A).
 */
function ranWhileHidden(failure: LargeStoreFailure): boolean {
  return (
    failure.transaction?.pageVisibility === "hidden" ||
    failure.transaction?.startVisibility === "hidden"
  );
}

function isHiddenTabTransactionAbort(failure: LargeStoreFailure): boolean {
  if (
    failure.stage !== "transaction-abort" ||
    !ranWhileHidden(failure) ||
    isQuotaError(failure.error)
  ) {
    return false;
  }
  if (typeof failure.error === "string") {
    return failure.error === "transaction aborted";
  }
  return (
    failure.error.name === "UnknownError" || failure.error.name === "AbortError"
  );
}

/** The backing store rolled back after staging the value on a visible page. */
function isVisibleCommitAbort(failure: LargeStoreFailure): boolean {
  return (
    failure.stage === "transaction-abort" &&
    failure.transaction?.pageVisibility === "visible" &&
    failure.transaction.requestSucceeded
  );
}

function isHiddenTabWriteRequestWithoutTransaction(
  failure: LargeStoreFailure,
): boolean {
  return (
    failure.stage === "write-request" &&
    ranWhileHidden(failure) &&
    failure.transaction?.requestSucceeded === false &&
    isInactiveIndexedDbTransaction(failure.error)
  );
}

/**
 * Safari/WebKit drops its `WebIDBServer` IPC helper under sleep/wake or memory
 * pressure (`UnknownError: Connection to Indexed Database server lost...`).
 * Retrying on the next microtask (0 ms) hits the same dead
 * IPC channel before the daemon rebinds; a short bounded backoff gives WebKit
 * time to reconnect.
 */
export function isIndexedDbServerLostError(error: Error | string): boolean {
  const message = typeof error === "string" ? error : error.message;
  const isUnknownError =
    typeof error !== "string" && error.name === "UnknownError";
  return (
    isUnknownError &&
    /connection to indexed database server lost/i.test(message)
  );
}

const DEFAULT_IDB_SERVER_LOST_RETRY_DELAYS_MS: readonly number[] = [150, 350];

function waitDelay(delayMs: number): Promise<void> {
  if (delayMs <= 0) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    setTimeout(resolve, delayMs);
  });
}

/** Minimal async key-value backend behind `largeStorage` (IndexedDB on web). */
export interface LargeStoreBackend {
  get: (key: string) => Promise<LargeStoreResult<string | null>>;
  put: (key: string, value: string) => Promise<LargeStoreResult<true>>;
  delete: (key: string) => Promise<LargeStoreResult<true>>;
  usage: () => Promise<StorageUsage>;
}

const IDB_NAME = "next-vibe-storage";
const IDB_STORE = "kv";

interface IndexedDbConnection {
  database: IDBDatabase;
  openedAt: number;
  state: "open" | "version-change" | "closed";
}

interface IndexedDbRemovalTarget {
  revision: string | null;
}

type IndexedDbWriteResult =
  | LargeStoreFailure
  | {
      ok: true;
      value: true;
      removalSuperseded?: true;
      /** Nobody knows who stored what is there now: it was left alone. */
      removalUndecided?: true;
    };

function isClosingIndexedDbConnection(error: Error | string): boolean {
  return (
    typeof error !== "string" &&
    error.name === "InvalidStateError" &&
    /database connection is closing/i.test(error.message)
  );
}

function domError(
  error: DOMException | Error | null,
  fallback: string,
): Error | string {
  return error ?? fallback;
}

/**
 * IndexedDB backend. Opens the database lazily; returns null from `open` when
 * IndexedDB is missing (SSR, some privacy modes) so callers use localStorage.
 */
export function createIndexedDbBackend(options?: {
  serverLostRetryDelaysMs?: readonly number[];
}): LargeStoreBackend | null {
  if (typeof indexedDB === "undefined") {
    return null;
  }
  const serverLostRetryDelaysMs =
    options?.serverLostRetryDelaysMs ?? DEFAULT_IDB_SERVER_LOST_RETRY_DELAYS_MS;
  let dbPromise: Promise<LargeStoreResult<IndexedDbConnection>> | null = null;
  let activeConnection: IndexedDbConnection | null = null;
  /** The last revision this page wrote for a key. */
  const ownRevisions = new Map<string, string>();

  const discardConnection = (connection: IndexedDbConnection): void => {
    if (activeConnection === connection) {
      activeConnection = null;
      dbPromise = null;
    }
  };

  /**
   * `version` undefined opens whatever exists (creating v1 + store when new).
   * A database that exists without our store is reopened one version higher
   * so upgradeneeded creates it.
   */
  const openAt = (
    version: number | undefined,
    healAttempts: number,
  ): Promise<LargeStoreResult<IndexedDbConnection>> =>
    new Promise<LargeStoreResult<IndexedDbConnection>>((resolve) => {
      const requestStartedAt = performance.now();
      let upgradeStarted = false;
      let creatingDatabase = false;
      let blocked = false;
      let hiddenDuringRequest = isDocumentHidden();
      const onVisibility = (): void => {
        if (isDocumentHidden()) {
          hiddenDuringRequest = true;
        }
      };
      // Evidence only: a document without listeners (workers, test doubles)
      // must never stop the open itself.
      const watchVisibility =
        typeof document !== "undefined" &&
        typeof document.addEventListener === "function";
      const stopVisibilityWatch = (): void => {
        if (watchVisibility) {
          document.removeEventListener("visibilitychange", onVisibility);
        }
      };
      if (watchVisibility) {
        document.addEventListener("visibilitychange", onVisibility);
      }
      let request: IDBOpenDBRequest;
      try {
        request =
          version === undefined
            ? indexedDB.open(IDB_NAME)
            : indexedDB.open(IDB_NAME, version);
      } catch (error) {
        stopVisibilityWatch();
        resolve({
          ok: false,
          error: error instanceof Error ? error : String(error),
          stage: "open-call",
        });
        return;
      }
      request.addEventListener("upgradeneeded", (event) => {
        upgradeStarted = true;
        creatingDatabase = event.oldVersion === 0;
        if (!request.result.objectStoreNames.contains(IDB_STORE)) {
          request.result.createObjectStore(IDB_STORE);
        }
      });
      request.addEventListener("success", () => {
        stopVisibilityWatch();
        const db = request.result;
        // A blocked request can still open later, after its caller has
        // moved on and opened a newer connection. Release the abandoned
        // handle so it cannot pin the database open across tab upgrades.
        if (blocked) {
          db.close();
          return;
        }
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          const nextVersion = db.version + 1;
          const storeNames = db.objectStoreNames;
          db.close();
          if (healAttempts <= 0) {
            resolve({
              ok: false,
              error: "indexedDB store missing",
              stage: "store-missing",
              openRequest: {
                elapsedMs: Math.round(performance.now() - requestStartedAt),
                upgradeStarted,
                hiddenDuringRequest,
                requestedVersion: version ?? null,
                openedVersion: nextVersion - 1,
                storeCount: storeNames.length,
              },
            });
            return;
          }
          void openAt(nextVersion, healAttempts - 1).then(resolve);
          return;
        }
        const connection: IndexedDbConnection = {
          database: db,
          openedAt: performance.now(),
          state: "open",
        };
        activeConnection = connection;
        // Another tab upgrading or the browser evicting: reopen next time
        db.addEventListener("versionchange", () => {
          connection.state = "version-change";
          db.close();
          discardConnection(connection);
        });
        db.addEventListener("close", () => {
          connection.state = "closed";
          discardConnection(connection);
        });
        resolve({ ok: true, value: connection });
      });
      request.addEventListener("error", () => {
        stopVisibilityWatch();
        if (version !== undefined && request.error?.name === "VersionError") {
          // Another tab advanced the schema before this repair opened it.
          // Read its committed version without attempting a second upgrade.
          void openAt(undefined, 0).then(resolve);
          return;
        }
        resolve({
          ok: false,
          error: domError(request.error, "indexedDB.open failed"),
          stage: "open-request",
          openRequest: {
            elapsedMs: Math.round(performance.now() - requestStartedAt),
            upgradeStarted,
            creatingDatabase,
            hiddenDuringRequest,
          },
        });
      });
      request.addEventListener("blocked", () => {
        stopVisibilityWatch();
        blocked = true;
        resolve({
          ok: false,
          error: "indexedDB.open blocked",
          stage: "open-blocked",
        });
      });
    });

  const open = (): Promise<LargeStoreResult<IndexedDbConnection>> => {
    dbPromise ??= openAt(undefined, 1).then(async (first) => {
      // UnknownError from the open request precedes the caller's transaction.
      // Pending operations can share bounded retries without replaying a write.
      // Safari's WebIDBServer can temporarily reject an open as read-only
      // before it reattaches to the backing store. Wait for the same
      // reconnect window as a lost server connection before reopening.
      const retryableOpenError =
        !first.ok &&
        first.stage === "open-request" &&
        typeof first.error !== "string" &&
        (first.error.name === "UnknownError" || isReadOnlyOpenFailure(first));
      if (!retryableOpenError) {
        if (!first.ok) {
          dbPromise = null;
        }
        return first;
      }
      const readOnlyOpen = isReadOnlyOpenFailure(first);
      const delays =
        isIndexedDbServerLostError(first.error) ||
        (readOnlyOpen && !isDocumentHidden())
          ? serverLostRetryDelaysMs
          : [0];
      let result: LargeStoreResult<IndexedDbConnection> = first;
      let retryCount = 0;
      for (const delayMs of delays) {
        if (result.ok) {
          break;
        }
        await waitDelay(delayMs);
        if (readOnlyOpen && delayMs > 0 && isDocumentHidden()) {
          break;
        }
        retryCount += 1;
        result = await openAt(undefined, 1);
        if (
          readOnlyOpen &&
          !result.ok &&
          (isDocumentHidden() || !isReadOnlyOpenFailure(result))
        ) {
          break;
        }
      }
      if (!result.ok) {
        dbPromise = null;
        return retryCount > 0
          ? { ...result, openRetried: true, openRetryCount: retryCount }
          : result;
      }
      return result;
    });
    return dbPromise;
  };

  const write = async (
    mode: "put" | "delete",
    key: string,
    value: string,
    retry?: {
      /** Null: the transaction ended before it had read the stored value. */
      target: IndexedDbRemovalTarget | null;
      isCurrent: () => boolean;
    },
  ): Promise<IndexedDbWriteResult> => {
    const db = await open();
    if (!db.ok) {
      return db;
    }
    return new Promise<IndexedDbWriteResult>((resolve) => {
      try {
        const transactionStartedAt = performance.now();
        const page = typeof document === "undefined" ? null : document;
        const startVisibility = page?.visibilityState ?? null;
        const { database, openedAt } = db.value;
        const tx = database.transaction(IDB_STORE, "readwrite");
        const store = tx.objectStore(IDB_STORE);
        // A separate IndexedDB key preserves the string format read by older
        // open tabs. Each new put changes the revision, even for equal text.
        const revisionKey = ["revision", key];
        let removalTarget: IndexedDbRemovalTarget | undefined;
        let removalSuperseded = false;
        let removalUndecided = false;
        let requestSucceededAfterMs: number | null = null;
        let requestSucceededVisibility: DocumentVisibilityState | null = null;
        const transactionEvidence = (): NonNullable<
          LargeStoreFailure["transaction"]
        > => ({
          requestSucceeded: requestSucceededAfterMs !== null,
          requestSucceededAfterMs,
          requestSucceededVisibility,
          startVisibility,
          elapsedMs: Math.round(performance.now() - transactionStartedAt),
          durability: tx.durability,
          connectionAgeMs: Math.round(transactionStartedAt - openedAt),
          connectionState: db.value.state,
          databaseVersion: database.version,
          pageVisibility: page?.visibilityState ?? null,
        });
        /** A removal the hidden page lost can be finished in the foreground. */
        const withRemovalRetry = (
          failure: LargeStoreFailure,
        ): LargeStoreFailure => {
          if (
            mode !== "delete" ||
            retry ||
            !(
              isHiddenTabTransactionAbort(failure) ||
              isHiddenTabWriteRequestWithoutTransaction(failure)
            )
          ) {
            return failure;
          }
          const target = removalTarget ?? null;
          return {
            ...failure,
            retryRemoval: async (isCurrent): Promise<IndexedDbWriteResult> => {
              const outcome = await write("delete", key, "", {
                target,
                isCurrent,
              });
              return outcome.ok && outcome.removalUndecided
                ? { ...failure, removeVerification: "present" }
                : outcome;
            },
          };
        };
        const watch = <T>(
          request: IDBRequest<T>,
          success?: () => void,
        ): void => {
          if (success) {
            request.addEventListener("success", success);
          }
          // A request error bubbles before tx.error is set.
          request.addEventListener("error", () => {
            const error = domError(
              request.error,
              "indexedDB write request failed",
            );
            const failure: LargeStoreFailure = {
              ok: false,
              error,
              stage: "write-request",
              transaction: transactionEvidence(),
            };
            if (isInactiveIndexedDbTransaction(error) || isCutOff(failure)) {
              discardConnection(db.value);
            }
            resolve(withRemovalRetry(failure));
          });
        };
        const markRequestSucceeded = (): void => {
          requestSucceededAfterMs = Math.round(
            performance.now() - transactionStartedAt,
          );
          requestSucceededVisibility = page?.visibilityState ?? null;
        };
        // Resolve on commit: QuotaExceededError surfaces as a transaction abort
        tx.addEventListener("complete", () =>
          resolve({
            ok: true,
            value: true,
            ...(removalSuperseded && { removalSuperseded: true }),
            ...(removalUndecided && { removalUndecided: true }),
          }),
        );
        tx.addEventListener("abort", () => {
          // WebKit can abort without an error object. A string would skip
          // every check of the error's name, the reconnect below included.
          const error =
            tx.error ?? new DOMException("transaction aborted", "UnknownError");
          // WebKit rolled back the commit of a request that succeeded with
          // UnknownError: this connection's link to the backing store is
          // broken, and the foreground retry on the same connection fails
          // the same way (prod BLJ3Ray5Lq6jVpFN 12-19 19:08: iOS 17.6, 916 B
          // value, put ok after 1 ms, abort at 5 ms, retry on the same
          // 104 s old connection aborted again). The next write opens a
          // fresh connection.
          if (
            requestSucceededAfterMs !== null &&
            error.name === "UnknownError"
          ) {
            discardConnection(db.value);
            try {
              database.close();
            } catch {
              // Already closing: the reference is dropped either way.
            }
          }
          resolve(
            withRemovalRetry({
              ok: false,
              error,
              stage: "transaction-abort",
              transaction: transactionEvidence(),
            }),
          );
        });
        tx.addEventListener("error", () =>
          resolve({
            ok: false,
            error: domError(tx.error, "transaction error"),
            stage: "transaction-error",
            transaction: transactionEvidence(),
          }),
        );
        if (mode === "put") {
          // Keep the revision and the value in the same commit.
          const revision = crypto.getRandomValues(new Uint32Array(4)).join("-");
          ownRevisions.set(key, revision);
          watch(store.put(revision, revisionKey));
          watch(store.put(value, key), markRequestSucceeded);
          return;
        }
        // Never the value itself: Chromium keeps a large one in a file of its
        // own, and when that file cannot be read the whole removal is aborted
        // (prod bApKSM-LvaZDYoUo).
        const current = store.getKey(key);
        const revision = store.get(revisionKey);
        watch(current);
        watch(revision, () => {
          try {
            if (current.result === undefined) {
              return;
            }
            const target = {
              revision:
                typeof revision.result === "string" ? revision.result : null,
            };
            if (retry && !retry.isCurrent()) {
              removalSuperseded = true;
              return;
            }
            if (retry?.target === null) {
              // Only what this page stored itself is surely the old value.
              if (
                target.revision === null ||
                target.revision !== ownRevisions.get(key)
              ) {
                removalUndecided = true;
                return;
              }
            } else if (retry && retry.target.revision !== target.revision) {
              removalSuperseded = true;
              return;
            }
            removalTarget = target;
            watch(store.delete(revisionKey));
            watch(store.delete(key), markRequestSucceeded);
          } catch (error) {
            resolve({
              ok: false,
              error: error instanceof Error ? error : String(error),
              stage: "write-request",
              transaction: transactionEvidence(),
            });
            tx.abort();
          }
        });
      } catch (error) {
        if (error instanceof Error && error.name === "InvalidStateError") {
          discardConnection(db.value);
        }
        resolve({
          ok: false,
          error: error instanceof Error ? error : String(error),
          stage: "transaction-setup",
        });
      }
    });
  };

  return {
    get: async (key) => {
      const db = await open();
      if (!db.ok) {
        // The browser was creating the database for the first time and closed
        // it again (prod Sm4R8jqe_DSwzOl4: a new visitor's page, 39 ms after
        // the open). A database that never existed holds nothing, so the read
        // has its answer. A write that hits the same abort still fails.
        if (db.openRequest?.creatingDatabase) {
          return { ok: true, value: null };
        }
        return db;
      }
      return new Promise<LargeStoreResult<string | null>>((resolve) => {
        try {
          const request = db.value.database
            .transaction(IDB_STORE, "readonly")
            .objectStore(IDB_STORE)
            .get(key);
          request.addEventListener("success", () => {
            const value: string | null =
              typeof request.result === "string" ? request.result : null;
            resolve({ ok: true, value });
          });
          request.addEventListener("error", () => {
            const failure: LargeStoreFailure = {
              ok: false,
              error: domError(request.error, "get failed"),
              stage: "read-request",
            };
            if (isCutOff(failure)) {
              discardConnection(db.value);
            }
            resolve(failure);
          });
        } catch (error) {
          const failure = error instanceof Error ? error : String(error);
          if (isClosingIndexedDbConnection(failure)) {
            discardConnection(db.value);
          }
          resolve({
            ok: false,
            error: failure,
            stage: "transaction-setup",
          });
        }
      });
    },
    put: (key, value) => write("put", key, value),
    delete: (key) => write("delete", key, ""),
    usage: async () => {
      try {
        if (typeof navigator === "undefined" || !navigator.storage?.estimate) {
          return {};
        }
        const estimate = await navigator.storage.estimate();
        return {
          originUsageBytes: estimate.usage,
          originQuotaBytes: estimate.quota,
        };
      } catch {
        // Diagnostic context only
        return {};
      }
    },
  };
}

/**
 * The browser cannot open its database file, also not in the retries of
 * `open`. Every engine has its own words for it ("Internal error opening
 * backing store", "Unable to open database file on disk", "Internal error."),
 * the name is the same. No write can succeed, so values live in localStorage,
 * which `get` falls back to.
 */
function isIndexedDbUnavailable(failure: LargeStoreFailure): boolean {
  return (
    failure.stage === "open-request" &&
    typeof failure.error !== "string" &&
    failure.error.name === "UnknownError"
  );
}

/**
 * Says that the localStorage copy of a key is newer than anything IndexedDB
 * holds: IndexedDB could not take it (some in-app browsers never open it, prod
 * YR-zKOx9X4hi2S6T). A later page where IndexedDB opens moves it over instead
 * of reading an older IndexedDB copy.
 */
const IDB_DEFERRED_PREFIX = "vibe-idb-deferred:";

/**
 * This browser has stored something in IndexedDB. When it cannot open later,
 * this tells chats that are out of reach from a visitor who never had any.
 */
const IDB_USED_KEY = "vibe-idb-used";

function markDeferredToLocal(key: string, logger: EndpointLogger): void {
  setLocalItem(`${IDB_DEFERRED_PREFIX}${key}`, "1", logger);
}

function isDeferredToLocal(key: string, logger: EndpointLogger): boolean {
  return getLocalItem(`${IDB_DEFERRED_PREFIX}${key}`, logger) !== null;
}

function clearDeferredToLocal(key: string, logger: EndpointLogger): void {
  removeLocalItem(`${IDB_DEFERRED_PREFIX}${key}`, logger);
}

function isReadOnlyOpenFailure(failure: LargeStoreFailure): boolean {
  return (
    failure.stage === "open-request" &&
    failure.openRequest?.upgradeStarted === false &&
    typeof failure.error !== "string" &&
    failure.error.name === "InvalidStateError" &&
    failure.error.message.includes("database that did not allow mutations")
  );
}

/** Report the failing IndexedDB stage, with origin usage for quota failures. */
async function reportIdb(
  backend: LargeStoreBackend,
  operation: "get" | "set" | "remove" | "migrate",
  key: string,
  failure: LargeStoreFailure,
  logger: EndpointLogger,
  valueLength?: number,
  fallbackValueFound?: boolean,
  readRetryRecovered?: boolean,
): Promise<void> {
  reportStorageFailure(logger, {
    platform: "web",
    area: "indexedDB",
    operation,
    key,
    error: failure.error,
    valueLength,
    usage:
      operation !== "get" || isQuotaError(failure.error)
        ? await backend.usage()
        : undefined,
    extra: {
      indexedDbStage: failure.stage ?? null,
      ...(failure.openRetried && { indexedDbOpenRetried: true }),
      ...(failure.openRetryCount !== undefined && {
        indexedDbOpenRetryCount: failure.openRetryCount,
      }),
      ...(failure.openRequest && {
        indexedDbOpenRequestElapsedMs: failure.openRequest.elapsedMs,
        indexedDbOpenUpgradeStarted: failure.openRequest.upgradeStarted,
        indexedDbOpenHiddenDuringRequest:
          failure.openRequest.hiddenDuringRequest ?? null,
        ...(failure.openRequest.openedVersion !== undefined && {
          indexedDbRequestedVersion:
            failure.openRequest.requestedVersion ?? null,
          indexedDbOpenedVersion: failure.openRequest.openedVersion,
          indexedDbStoreCount: failure.openRequest.storeCount ?? null,
        }),
      }),
      ...(readRetryRecovered !== undefined && {
        indexedDbReadRetryRecovered: readRetryRecovered,
      }),
      ...(failure.removeVerification && {
        indexedDbRemoveVerification: failure.removeVerification,
      }),
      ...(failure.retainedForPage && { indexedDbRetainedForPage: true }),
      ...(failure.foregroundWriteRetry && {
        indexedDbForegroundWriteRetry: true,
      }),
      fallbackValueFound: fallbackValueFound ?? null,
      ...(failure.transaction && {
        indexedDbRequestSucceeded: failure.transaction.requestSucceeded,
        indexedDbRequestSucceededAfterMs:
          failure.transaction.requestSucceededAfterMs ?? null,
        indexedDbRequestSucceededVisibility:
          failure.transaction.requestSucceededVisibility ?? null,
        indexedDbTransactionStartVisibility:
          failure.transaction.startVisibility ?? null,
        indexedDbTransactionElapsedMs: failure.transaction.elapsedMs,
        indexedDbDurability: failure.transaction.durability,
        indexedDbConnectionAgeMs: failure.transaction.connectionAgeMs,
        indexedDbConnectionState: failure.transaction.connectionState,
        indexedDbVersion: failure.transaction.databaseVersion,
        indexedDbPageVisibility: failure.transaction.pageVisibility,
      }),
    },
  });
}

/**
 * The localStorage copy that keeps a refused value across a reload, marked as
 * the newer one. Attachment bytes never go there.
 */
function keepLocalCopy(
  key: string,
  value: string,
  logger: EndpointLogger,
): void {
  if (!PAGE_OR_INDEXED_DB_ONLY_KEY.test(key)) {
    markDeferredToLocal(key, logger);
    setLocalItem(key, value, logger);
  }
}

/**
 * Build a `Storage` that keeps values in `backend` and transparently migrates
 * values an older build left in localStorage. Exported for tests.
 */
export function createLargeStorage(
  getBackend: () => LargeStoreBackend | null,
  cutOffRetryDelaysMs = CUT_OFF_RETRY_DELAYS_MS,
): LargeStorage {
  // Keep a failed write or removal readable in this document. The next
  // explicit save controls persistence so another tab's writes stay intact.
  const retainedValues = new Map<string, string | null>();
  const pendingHiddenWrites = new Map<
    string,
    {
      value: string;
      logger: EndpointLogger;
      version: number;
      /**
       * The put request lost its transaction while the tab was hidden.
       * Reported only if the page leaves before the foreground retry.
       */
      lostTransaction?: LargeStoreFailure;
    }
  >();
  const writeVersions = new Map<string, number>();
  let usedNoted = false;
  const noteUsed = (logger: EndpointLogger): void => {
    if (!usedNoted) {
      usedNoted = true;
      setLocalItem(IDB_USED_KEY, "1", logger);
    }
  };
  let resumeListenersAttached = false;
  let flushRunning = false;
  let flushRequested = false;

  const bumpVersion = (key: string): number => {
    const next = (writeVersions.get(key) ?? 0) + 1;
    writeVersions.set(key, next);
    return next;
  };

  const detachResumeListeners = (): void => {
    if (!resumeListenersAttached) {
      return;
    }
    resumeListenersAttached = false;
    if (typeof document !== "undefined") {
      document.removeEventListener("visibilitychange", onPageResume);
    }
    if (typeof window !== "undefined") {
      window.removeEventListener("pageshow", onPageResume);
      window.removeEventListener("pagehide", onPageLeave);
    }
  };

  const flushPendingHiddenWrites = async (): Promise<void> => {
    if (flushRunning) {
      flushRequested = true;
      return;
    }
    flushRunning = true;
    try {
      do {
        flushRequested = false;
        // Snapshot: the loop awaits each put, and writes queued meanwhile wait
        // for the next pass instead of joining this one.
        const snapshot = [...pendingHiddenWrites];
        for (const [key, pending] of snapshot) {
          if (pendingHiddenWrites.get(key) !== pending) {
            continue;
          }
          if (writeVersions.get(key) !== pending.version) {
            pendingHiddenWrites.delete(key);
            continue;
          }
          if (
            typeof document !== "undefined" &&
            document.visibilityState === "hidden"
          ) {
            break;
          }
          const backend = getBackend();
          if (!backend) {
            pendingHiddenWrites.delete(key);
            if (PAGE_OR_INDEXED_DB_ONLY_KEY.test(key)) {
              retainedValues.set(key, pending.value);
            } else {
              setLocalItem(key, pending.value, pending.logger);
            }
            continue;
          }
          const retried = await backend.put(key, pending.value);
          if (writeVersions.get(key) !== pending.version) {
            continue;
          }
          if (
            !retried.ok &&
            PAGE_OR_INDEXED_DB_ONLY_KEY.test(key) &&
            isIndexedDbUnavailable(retried)
          ) {
            // Still unavailable: the page keeps the value (reported once
            // when it was set) and the next resume retries.
            continue;
          }
          if (retried.ok) {
            pendingHiddenWrites.delete(key);
            retainedValues.delete(key);
            removeLocalItem(key, pending.logger);
            clearDeferredToLocal(key, pending.logger);
            pending.logger.info(
              OperationalOutcome.INDEXED_DB_HIDDEN_WRITE_RECOVERED,
              {
                key,
                valueLength: pending.value.length,
                lostWhileVisible:
                  pending.lostTransaction?.transaction?.pageVisibility ===
                  "visible",
              },
            );
          } else if (
            isVisibleCommitAbort(retried) ||
            isHiddenTabWriteRequestWithoutTransaction(retried) ||
            isReadOnlyOpenFailure(retried) ||
            (quotaOverflow.get(key) === pending.value &&
              isIndexedDbUnavailable(retried))
          ) {
            keepLocalCopy(key, pending.value, pending.logger);
            await reportIdb(
              backend,
              "set",
              key,
              { ...retried, retainedForPage: true, foregroundWriteRetry: true },
              pending.logger,
              pending.value.length,
            );
            // This entry stays queued for a later resume. Other keys can
            // still commit in their own transactions during the current pass.
            // It is reported now, so a later page leave does not report it again.
            if (pending.lostTransaction) {
              pendingHiddenWrites.set(key, {
                value: pending.value,
                logger: pending.logger,
                version: pending.version,
              });
            }
            continue;
          } else if (isHiddenTabTransactionAbort(retried)) {
            // The tab went hidden again during the retry. Wait for the next resume.
            break;
          } else {
            pendingHiddenWrites.delete(key);
            retainedValues.set(key, pending.value);
            keepLocalCopy(key, pending.value, pending.logger);
            await reportIdb(
              backend,
              "set",
              key,
              { ...retried, retainedForPage: true, foregroundWriteRetry: true },
              pending.logger,
              pending.value.length,
            );
          }
        }
      } while (
        flushRequested &&
        pendingHiddenWrites.size > 0 &&
        (typeof document === "undefined" ||
          document.visibilityState !== "hidden")
      );
    } finally {
      flushRunning = false;
      if (pendingHiddenWrites.size === 0) {
        detachResumeListeners();
      }
    }
  };

  /**
   * The page unloads with writes whose request lost its transaction while
   * hidden and that never got their foreground retry: those values are lost,
   * so report them now (a back-forward cache pagehide keeps them queued).
   */
  function onPageLeave(event: PageTransitionEvent): void {
    if (event.persisted) {
      return;
    }
    const backend = getBackend();
    for (const [key, pending] of pendingHiddenWrites) {
      if (!pending.lostTransaction || !backend) {
        continue;
      }
      keepLocalCopy(key, pending.value, pending.logger);
      void reportIdb(
        backend,
        "set",
        key,
        { ...pending.lostTransaction, retainedForPage: true },
        pending.logger,
        pending.value.length,
      );
    }
  }

  function onPageResume(): void {
    if (
      typeof document !== "undefined" &&
      document.visibilityState === "hidden"
    ) {
      return;
    }
    if (pendingHiddenWrites.size === 0) {
      detachResumeListeners();
      return;
    }
    void flushPendingHiddenWrites();
  }

  const ensureResumeListeners = (): void => {
    if (resumeListenersAttached) {
      return;
    }
    resumeListenersAttached = true;
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", onPageResume);
    }
    if (typeof window !== "undefined") {
      window.addEventListener("pageshow", onPageResume);
      window.addEventListener("pagehide", onPageLeave);
    }
  };

  const pendingValue = (key: string): string | null | undefined =>
    pendingHiddenWrites.get(key)?.value ?? retainedValues.get(key);

  /**
   * A PAGE_OR_INDEXED_DB_ONLY_KEY value IndexedDB cannot take: keep it for
   * this page and drop any localStorage copy instead of writing one.
   */
  const keepForPageOnly = (
    key: string,
    value: string,
    logger: EndpointLogger,
    cause: string,
  ): void => {
    retainedValues.set(key, value);
    removeLocalItem(key, logger);
    logger.info(OperationalOutcome.LARGE_VALUE_KEPT_FOR_PAGE, {
      cause,
      valueLength: value.length,
    });
  };

  /**
   * IndexedDB did not take the value. localStorage keeps it across reloads,
   * marked as the newer copy; attachment bytes, and what does not fit there,
   * stay in this page and go to IndexedDB when it returns to the foreground.
   */
  const keepOutsideIndexedDb = (
    key: string,
    value: string,
    version: number,
    logger: EndpointLogger,
  ): void => {
    const isPageOnly = PAGE_OR_INDEXED_DB_ONLY_KEY.test(key);
    if (isPageOnly) {
      keepForPageOnly(key, value, logger, "indexed-db-refused");
    } else {
      retainedValues.delete(key);
      keepLocalCopy(key, value, logger);
    }
    if (
      (isPageOnly || quotaOverflow.get(key) === value) &&
      typeof document !== "undefined"
    ) {
      pendingHiddenWrites.set(key, { value, logger, version });
      ensureResumeListeners();
    }
  };

  const readItem: LargeStorage["readItem"] = async (key, logger) => {
    const pending = pendingValue(key);
    if (pending !== undefined) {
      return readable(pending);
    }
    const backend = getBackend();
    if (!backend) {
      const local = getLocalItem(key, logger);
      if (local !== null && PAGE_OR_INDEXED_DB_ONLY_KEY.test(key)) {
        // Written by an older build: restore it on this page and free
        // the localStorage quota it holds.
        keepForPageOnly(key, local, logger, "legacy-local-copy");
      }
      return readable(local);
    }
    let stored = await backend.get(key);
    const openAborted =
      !stored.ok &&
      stored.stage === "open-request" &&
      typeof stored.error !== "string" &&
      stored.error.name === "AbortError";
    if (
      !stored.ok &&
      ((isDocumentHidden() && (openAborted || isReadOnlyOpenFailure(stored))) ||
        (openAborted && stored.openRequest?.hiddenDuringRequest === true))
    ) {
      // Mobile WebKit (iOS in-app WebView preloads, prod Sm4R8jqe_DSwzOl4)
      // suspends hidden tabs during `indexedDB.open` upgrades and aborts the
      // request, sometimes only once the tab is visible again (12-17 22:00:
      // iOS GSA, abort after 129.5 s with the page visible). Wait for
      // foreground visibility before retrying so the user keeps their data
      // if they open the tab, or exit cleanly on pagehide.
      const becameVisible = await waitForPageVisibleOrUnload();
      const latest = pendingValue(key);
      if (latest !== undefined) {
        return readable(latest);
      }
      if (!becameVisible) {
        const fallback = getLocalItem(key, logger);
        if (isReadOnlyOpenFailure(stored)) {
          await reportIdb(
            backend,
            "get",
            key,
            stored,
            logger,
            undefined,
            fallback !== null,
          );
        } else {
          logger.info(OperationalOutcome.INDEXED_DB_HIDDEN_READ_ABORTED, {
            key,
            fallbackValueFound: fallback !== null,
          });
        }
        return readElsewhere(stored, fallback);
      }
      stored = await backend.get(key);
      const latestAfterRead = pendingValue(key);
      if (latestAfterRead !== undefined) {
        return readable(latestAfterRead);
      }
      if (stored.ok) {
        logger.info(OperationalOutcome.INDEXED_DB_HIDDEN_READ_RECOVERED, {
          key,
        });
      } else {
        const fallback = getLocalItem(key, logger);
        await reportIdb(
          backend,
          "get",
          key,
          stored,
          logger,
          undefined,
          fallback !== null,
          false,
        );
        return readElsewhere(stored, fallback);
      }
    }
    const readConnectionFailure =
      !stored.ok &&
      ((stored.stage === "open-request" &&
        typeof stored.error !== "string" &&
        stored.error.name === "AbortError") ||
        (stored.stage === "transaction-setup" &&
          isClosingIndexedDbConnection(stored.error)))
        ? stored
        : null;
    if (
      readConnectionFailure ||
      (!stored.ok &&
        stored.stage === "read-request" &&
        isInactiveIndexedDbTransaction(stored.error))
    ) {
      // The first request never read the value. Read it in a new transaction.
      stored = await backend.get(key);
    }
    if (readConnectionFailure && stored.ok) {
      await reportIdb(
        backend,
        "get",
        key,
        readConnectionFailure,
        logger,
        undefined,
        undefined,
        true,
      );
    }
    for (const delayMs of cutOffRetryDelaysMs) {
      if (stored.ok || !isCutOff(stored)) {
        break;
      }
      await waitDelay(delayMs);
      stored = await backend.get(key);
    }
    if (!stored.ok) {
      const fallback = getLocalItem(key, logger);
      const nothingOutOfReach =
        fallback !== null ||
        isDeferredToLocal(key, logger) ||
        getLocalItem(IDB_USED_KEY, logger) === null;
      if (isIndexedDbUnavailable(stored) && nothingOutOfReach) {
        logger.info(OperationalOutcome.INDEXED_DB_BACKING_STORE_UNAVAILABLE, {
          operation: "get",
          fallbackValueFound: fallback !== null,
        });
        return readable(fallback);
      }
      await reportIdb(
        backend,
        "get",
        key,
        stored,
        logger,
        undefined,
        fallback !== null,
        readConnectionFailure ? false : undefined,
      );
      return readElsewhere(stored, fallback);
    }
    const deferred = isDeferredToLocal(key, logger);
    if (stored.value !== null && !deferred) {
      noteUsed(logger);
      return readable(stored.value);
    }
    // Not in IndexedDB yet, or written to localStorage while IndexedDB
    // could not open: move the localStorage copy over.
    const legacy = getLocalItem(key, logger);
    if (legacy === null) {
      if (!deferred) {
        return readable(stored.value);
      }
      // Removed while IndexedDB could not open: finish that removal so
      // the older IndexedDB copy does not come back.
      if (stored.value === null || (await backend.delete(key)).ok) {
        clearDeferredToLocal(key, logger);
      }
      return readable(null);
    }
    const moved = await backend.put(key, legacy);
    if (moved.ok) {
      // Free the localStorage quota the value was blocking
      removeLocalItem(key, logger);
      clearDeferredToLocal(key, logger);
    } else {
      // Value stays readable from localStorage; the move retries next read
      await reportIdb(backend, "migrate", key, moved, logger, legacy.length);
    }
    return readable(legacy);
  };

  return {
    readItem,

    getItem: async (key, logger) => {
      const item = await readItem(key, logger);
      return item.readable ? item.value : null;
    },

    setItem: async (key, value, logger) => {
      const version = bumpVersion(key);
      const backend = getBackend();
      if (!backend) {
        retainedValues.delete(key);
        pendingHiddenWrites.delete(key);
        if (pendingHiddenWrites.size === 0) {
          detachResumeListeners();
        }
        if (PAGE_OR_INDEXED_DB_ONLY_KEY.test(key)) {
          keepForPageOnly(key, value, logger, "no-indexed-db");
          return;
        }
        setLocalItem(key, value, logger);
        return;
      }
      if (pendingHiddenWrites.has(key) && isDocumentHidden()) {
        // The browser has already rejected this key's hidden transaction.
        // Keep the latest value for the foreground flush while it is suspended.
        pendingHiddenWrites.set(key, { value, logger, version });
        return;
      }
      let written = await backend.put(key, value);
      for (const delayMs of cutOffRetryDelaysMs) {
        if (written.ok || !isCutOff(written)) {
          break;
        }
        // Readable meanwhile: a read in the pause must not find the old value.
        retainedValues.set(key, value);
        await waitDelay(delayMs);
        if (writeVersions.get(key) !== version) {
          // A newer write or removal of this key took over.
          return;
        }
        written = await backend.put(key, value);
      }
      if (written.ok) {
        noteUsed(logger);
        if (writeVersions.get(key) === version) {
          retainedValues.delete(key);
          pendingHiddenWrites.delete(key);
          if (pendingHiddenWrites.size === 0) {
            detachResumeListeners();
          }
          // Drop any pre-migration copy so it can never shadow or hog quota
          removeLocalItem(key, logger);
          clearDeferredToLocal(key, logger);
        }
        return;
      }
      const requestLostTransaction =
        isHiddenTabWriteRequestWithoutTransaction(written);
      if (isHiddenTabTransactionAbort(written) || requestLostTransaction) {
        const superseded = writeVersions.get(key) !== version;
        if (superseded && !requestLostTransaction) {
          // A newer setItem/removeItem already superseded this hidden write.
          return;
        }
        if (!superseded && typeof document !== "undefined") {
          // A request that lost its transaction on a hidden tab (iOS
          // WebKit suspends it: "delete range ... without an in-progress
          // transaction", prod M0R6EE2tiQE0zur0) is retried in the
          // foreground like an aborted commit: recovered = counted, failed
          // again or page left first = reported.
          pendingHiddenWrites.set(key, {
            value,
            logger,
            version,
            ...(requestLostTransaction && { lostTransaction: written }),
          });
          ensureResumeListeners();
          if (document.visibilityState === "visible") {
            void flushPendingHiddenWrites();
          }
          return;
        }
      }
      const currentWrite = writeVersions.get(key) === version;
      if (currentWrite) {
        pendingHiddenWrites.delete(key);
        if (pendingHiddenWrites.size === 0) {
          detachResumeListeners();
        }
      }
      if (isIndexedDbUnavailable(written)) {
        // The rejected open never started a transaction, and only the latest
        // mutation owns the fallback when several callers share that open.
        if (currentWrite) {
          logger.info(OperationalOutcome.INDEXED_DB_BACKING_STORE_UNAVAILABLE, {
            operation: "set",
            valueLength: value.length,
          });
          keepOutsideIndexedDb(key, value, version, logger);
        }
        return;
      }
      // The backend can reject a commit even after accepting its put. Keep
      // the staged value readable while the transaction is retried.
      const visibleCommitAborted = isVisibleCommitAbort(written);
      if (
        currentWrite &&
        visibleCommitAborted &&
        typeof document !== "undefined"
      ) {
        // The small incognito write in production group 9_JTYp2qrSX4h0DS
        // staged successfully and then hit QuotaExceededError at commit.
        // Use the same recovery as other visible commit rollbacks. Report
        // a repeated failure and retain the current value for later reads.
        pendingHiddenWrites.set(key, {
          value,
          logger,
          version,
          lostTransaction: written,
        });
        ensureResumeListeners();
        void flushPendingHiddenWrites();
        return;
      }
      if (
        currentWrite &&
        (visibleCommitAborted || isReadOnlyOpenFailure(written))
      ) {
        if (typeof document !== "undefined") {
          // A rolled-back commit or failed open did not save this edit.
          // Retry the latest value on the next foreground transition.
          pendingHiddenWrites.set(key, { value, logger, version });
          ensureResumeListeners();
        } else {
          retainedValues.set(key, value);
        }
        keepLocalCopy(key, value, logger);
        await reportIdb(
          backend,
          "set",
          key,
          {
            ...written,
            retainedForPage: true,
          },
          logger,
          value.length,
        );
        return;
      }
      if (currentWrite) {
        keepOutsideIndexedDb(key, value, version, logger);
      }
      await reportIdb(
        backend,
        "set",
        key,
        currentWrite ? { ...written, retainedForPage: true } : written,
        logger,
        value.length,
      );
    },

    removeItem: async (key, logger) => {
      const version = bumpVersion(key);
      retainedValues.delete(key);
      pendingHiddenWrites.delete(key);
      if (pendingHiddenWrites.size === 0) {
        detachResumeListeners();
      }
      const backend = getBackend();
      let keepDeferred = false;
      if (backend) {
        let removed = await backend.delete(key);
        if (
          !removed.ok &&
          removed.retryRemoval &&
          writeVersions.get(key) === version
        ) {
          // A hidden commit rolled back. Keep the deletion in effect in this
          // page, and finish it only if the aborted transaction's value is
          // still current when IndexedDB can commit in the foreground.
          retainedValues.set(key, null);
          removeLocalItem(key, logger);
          clearDeferredToLocal(key, logger);
          const visible = await waitForPageVisibleOrUnload();
          const isCurrent = (): boolean => writeVersions.get(key) === version;
          if (!isCurrent()) {
            return;
          }
          const outcome = visible
            ? await removed.retryRemoval(isCurrent)
            : removed;
          if (!isCurrent()) {
            return;
          }
          if (outcome.ok) {
            retainedValues.delete(key);
            if (!outcome.removalSuperseded) {
              logger.info(OperationalOutcome.INDEXED_DB_REMOVE_VERIFIED);
            }
          } else {
            await reportIdb(
              backend,
              "remove",
              key,
              { ...outcome, retainedForPage: true },
              logger,
            );
          }
          return;
        }
        if (
          !removed.ok &&
          isReadOnlyOpenFailure(removed) &&
          isDocumentHidden() &&
          writeVersions.get(key) === version
        ) {
          // IndexedDB rejected the open before starting a delete transaction.
          // Keep the draft cleared while this original removal waits for the
          // page to return. A newer edit in this document owns the key.
          retainedValues.set(key, null);
          const visible = await waitForPageVisibleOrUnload();
          if (writeVersions.get(key) !== version) {
            return;
          }
          if (visible) {
            removed = await backend.delete(key);
            if (removed.ok && writeVersions.get(key) === version) {
              retainedValues.delete(key);
              logger.info(OperationalOutcome.INDEXED_DB_REMOVE_VERIFIED);
            }
          }
        }
        if (
          !removed.ok &&
          removed.stage === "write-request" &&
          isInactiveIndexedDbTransaction(removed.error)
        ) {
          // A previous clear may already have removed the key. Verify in a
          // new readonly transaction. Repeating the delete could erase a
          // newer write from this tab or another tab.
          const current = await backend.get(key);
          if (current.ok && current.value === null) {
            logger.info(OperationalOutcome.INDEXED_DB_REMOVE_VERIFIED);
          } else {
            await reportIdb(
              backend,
              "remove",
              key,
              {
                ...removed,
                removeVerification: current.ok ? "present" : "unavailable",
              },
              logger,
            );
          }
        } else if (
          !removed.ok &&
          writeVersions.get(key) !== version &&
          removed.stage === "transaction-abort" &&
          typeof removed.error !== "string" &&
          removed.error.name === "UnknownError" &&
          /transaction aborted/i.test(removed.error.message) &&
          ranWhileHidden(removed)
        ) {
          // A newer setItem/removeItem already superseded this hidden-tab
          // delete before WebKit aborted its transaction (prod zQ4g6C_WSbDu5V5A).
          // The newer mutation owns the key; do not retry or report the stale abort.
        } else if (
          !removed.ok &&
          writeVersions.get(key) === version &&
          ((removed.stage === "write-request" &&
            typeof removed.error !== "string" &&
            removed.error.name === "AbortError") ||
            (removed.stage === "transaction-abort" &&
              typeof removed.error !== "string" &&
              removed.error.name === "UnknownError" &&
              /transaction aborted/i.test(removed.error.message)))
        ) {
          // Idle Chromium Android tabs close the cached IDB connection mid-delete
          // and Firefox can abort an open-connection delete transaction with
          // AbortError (prod XxLMNN3pUUrq6QGt), while iOS WebKit can abort the
          // delete transaction with UnknownError("transaction aborted") even
          // after the request succeeded (prod zQ4g6C_WSbDu5V5A). Retry once
          // while this remove is still the latest mutation for the key.
          const retried = await backend.delete(key);
          if (retried.ok) {
            logger.info(OperationalOutcome.INDEXED_DB_REMOVE_VERIFIED);
          } else {
            // If reopening failed, the old copy may become readable as soon
            // as IndexedDB recovers. Keep this page's deletion in effect.
            const retainedForPage =
              isIndexedDbUnavailable(retried) &&
              writeVersions.get(key) === version;
            if (retainedForPage) {
              retainedValues.set(key, null);
            }
            await reportIdb(
              backend,
              "remove",
              key,
              retainedForPage ? { ...retried, retainedForPage: true } : retried,
              logger,
            );
          }
        } else if (!removed.ok && isIndexedDbUnavailable(removed)) {
          if (writeVersions.get(key) !== version) {
            return;
          }
          // The removal of the localStorage copy below is the truth until
          // IndexedDB opens again.
          logger.info(OperationalOutcome.INDEXED_DB_BACKING_STORE_UNAVAILABLE, {
            operation: "remove",
          });
          keepDeferred = true;
        } else if (
          !removed.ok &&
          isReadOnlyOpenFailure(removed) &&
          writeVersions.get(key) === version
        ) {
          retainedValues.set(key, null);
          await reportIdb(
            backend,
            "remove",
            key,
            { ...removed, retainedForPage: true },
            logger,
          );
        } else if (!removed.ok) {
          await reportIdb(backend, "remove", key, removed, logger);
        }
      }
      if (writeVersions.get(key) === version) {
        removeLocalItem(key, logger);
        if (keepDeferred) {
          markDeferredToLocal(key, logger);
        } else {
          clearDeferredToLocal(key, logger);
        }
      }
    },
  };
}

let indexedDbBackend: LargeStoreBackend | null | undefined;
/** Test hook: backend used instead of real IndexedDB (undefined = real). */
let indexedDbBackendOverride: LargeStoreBackend | null | undefined;

/** Test hook: swap the IndexedDB backend the quota cleanup uses. */
export function setIndexedDbBackendForTests(
  backend: LargeStoreBackend | null | undefined,
): void {
  indexedDbBackendOverride = backend;
}

function getIndexedDbBackend(): LargeStoreBackend | null {
  if (indexedDbBackendOverride !== undefined) {
    return indexedDbBackendOverride;
  }
  if (indexedDbBackend === undefined) {
    indexedDbBackend = createIndexedDbBackend();
  }
  return indexedDbBackend;
}

/**
 * Storage for values that can outgrow localStorage (MBs): IndexedDB on web,
 * localStorage only where IndexedDB does not exist. Same API as `storage`.
 */
export const largeStorage: LargeStorage =
  createLargeStorage(getIndexedDbBackend);

/**
 * Locks shared by the tabs of this browser. The browser frees a tab's locks
 * when the tab is gone, however it ends.
 */
export function getTabLocks(): LockManager | null {
  return typeof navigator !== "undefined" && "locks" in navigator
    ? navigator.locks
    : null;
}
