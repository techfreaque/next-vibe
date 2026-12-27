/**
 * Facts a browser leaves out of an exception and that are gone a moment later:
 * which promise was rejected, which player just started, how deep the page was
 * nested, and whether the script the browser ran is the file we serve.
 * Structure and sizes only, never page text. Client-only.
 */

import { addWindowListener, querySelector } from "next-vibe/ui/lib/dom";
import { getCurrentOrigin } from "next-vibe/ui/lib/location";

import { isApplicationBundlePath } from "./resource-diagnostics";

// ---------------------------------------------------------------------------
// Which promise was rejected
// ---------------------------------------------------------------------------

const promiseOwners = new WeakMap<WeakKey, string>();

/**
 * Name a promise our code created and handles. An unhandled rejection that
 * carries none of these names comes from a promise derived elsewhere.
 */
export function nameOwnPromise<T>(promise: Promise<T>, name: string): void {
  promiseOwners.set(promise, name);
}

export function ownPromiseName(promise: WeakKey | undefined): string | null {
  return promise ? (promiseOwners.get(promise) ?? null) : null;
}

// ---------------------------------------------------------------------------
// Players started on the page
// ---------------------------------------------------------------------------

const MEDIA_PLAY_WINDOW_MS = 60_000;
const MEDIA_PLAY_LIMIT = 3;
let recentPlays: { element: WeakRef<HTMLMediaElement>; at: number }[] = [];

/** `play` does not bubble, so it is read in the capture phase. */
export function observeMediaPlays(): () => void {
  return addWindowListener(
    "play",
    (event) => {
      const { target } = event;
      if (target instanceof HTMLMediaElement) {
        recentPlays = [
          { element: new WeakRef(target), at: performance.now() },
          ...recentPlays,
        ].slice(0, MEDIA_PLAY_LIMIT);
      }
    },
    true,
  );
}

export interface MediaPlayEvidence {
  [key: string]: string | number | boolean | null;
  tag: string;
  playAgeMs: number;
  connected: boolean;
  paused: boolean;
  nativeControls: boolean;
  readyState: number;
  networkState: number;
  errorCode: number | null;
}

/**
 * WebKit rejects a pending `play()` with a bare AbortError when the player
 * stops or leaves the page, also for its own controls, and names neither.
 */
export function recentMediaPlayEvidence(): MediaPlayEvidence[] {
  const now = performance.now();
  return recentPlays.flatMap(({ element, at }) => {
    const media = element.deref();
    return media && now - at <= MEDIA_PLAY_WINDOW_MS
      ? [
          {
            tag: media.localName,
            playAgeMs: Math.round(now - at),
            connected: media.isConnected,
            paused: media.paused,
            nativeControls: media.controls,
            readyState: media.readyState,
            networkState: media.networkState,
            errorCode: media.error?.code ?? null,
          },
        ]
      : [];
  });
}

// ---------------------------------------------------------------------------
// Stack overflow: deep page or little stack
// ---------------------------------------------------------------------------

const STACK_PROBE_LIMIT = 200_000;

export function isStackOverflow(message: string): boolean {
  return /Maximum call stack size exceeded|too much recursion/.test(message);
}

/** Nesting of the page, and how many plain calls still fit on the stack. */
export function stackOverflowEvidence(): {
  maxElementDepth: number;
  elementCount: number;
  freeStackCalls: number;
} {
  let maxElementDepth = 0;
  let elementCount = 0;
  let depth = 0;
  let element: Element | null = querySelector("html");
  while (element) {
    elementCount += 1;
    maxElementDepth = Math.max(maxElementDepth, depth);
    if (element.firstElementChild) {
      element = element.firstElementChild;
      depth += 1;
      continue;
    }
    while (element && !element.nextElementSibling) {
      element = element.parentElement;
      depth -= 1;
    }
    element = element?.nextElementSibling ?? null;
  }
  let freeStackCalls = 0;
  const probe = (): number => {
    freeStackCalls += 1;
    return freeStackCalls < STACK_PROBE_LIMIT ? 1 + probe() : 0;
  };
  try {
    probe();
  } catch {
    // Reaching the end of the stack is the measurement.
  }
  return { maxElementDepth, elementCount, freeStackCalls };
}

// ---------------------------------------------------------------------------
// The script the browser ran against the file we serve
// ---------------------------------------------------------------------------

const SCRIPT_COMPARE_LIMIT = 4;
const SCRIPT_COMPARE_DEADLINE_MS = 5_000;

export interface ScriptCopyEvidence {
  [key: string]: string | number | null;
  asset: string;
  /** "same" | "different" | "unread" */
  result: string;
  cachedLength: number | null;
  servedLength: number | null;
  /** First character that differs, null when the copies are equal. */
  differsAt: number | null;
}

/** Our bundle files named in a stack or component stack, in stack order. */
export function applicationScriptsIn(text: string): string[] {
  const origin = getCurrentOrigin();
  const paths = [...text.matchAll(/https?:\/\/[^\s():]+(?::\d+)?\/[^\s():]+/g)]
    .map(([url]) => url)
    .filter((url) => URL.canParse(url) && new URL(url).origin === origin)
    .map((url) => new URL(url).pathname)
    .filter(isApplicationBundlePath);
  return [...new Set(paths)].slice(0, SCRIPT_COMPARE_LIMIT);
}

async function readScript(
  path: string,
  cache: RequestCache,
  signal: AbortSignal,
): Promise<string | null> {
  try {
    // oxlint-disable-next-line restricted/no-raw-fetch -- static script file, not an endpoint
    const response = await fetch(path, {
      cache,
      credentials: "same-origin",
      signal,
    });
    return response.ok ? await response.text() : null;
  } catch {
    return null;
  }
}

function compareCopies(
  asset: string,
  cached: string | null,
  served: string | null,
): ScriptCopyEvidence {
  const lengths = {
    asset,
    cachedLength: cached?.length ?? null,
    servedLength: served?.length ?? null,
  };
  if (cached === null || served === null) {
    return { ...lengths, result: "unread", differsAt: null };
  }
  if (cached === served) {
    return { ...lengths, result: "same", differsAt: null };
  }
  let differsAt = 0;
  while (
    differsAt < cached.length &&
    cached.charCodeAt(differsAt) === served.charCodeAt(differsAt)
  ) {
    differsAt += 1;
  }
  return { ...lengths, result: "different", differsAt };
}

/**
 * A SyntaxError in a bundle that parses for everyone else means the browser
 * ran other bytes than we serve. `force-cache` returns the copy it holds,
 * `no-store` ours. Read before anything refreshes the cache.
 */
export async function compareScriptCopies(
  assets: readonly string[],
): Promise<ScriptCopyEvidence[]> {
  const deadline = new AbortController();
  const timer = setTimeout(() => deadline.abort(), SCRIPT_COMPARE_DEADLINE_MS);
  try {
    return await Promise.all(
      assets.slice(0, SCRIPT_COMPARE_LIMIT).map(async (asset) => {
        const cached = await readScript(asset, "force-cache", deadline.signal);
        const served = await readScript(asset, "no-store", deadline.signal);
        return compareCopies(asset, cached, served);
      }),
    );
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Report once with the comparison, or without it when the page leaves first:
 * collecting evidence must never cost the report itself.
 */
export function reportWithScriptCopies(
  assets: readonly string[],
  report: (copies: ScriptCopyEvidence[] | null) => void,
): void {
  let reported = false;
  const settle = (copies: ScriptCopyEvidence[] | null): void => {
    if (reported) {
      return;
    }
    reported = true;
    stopWaiting();
    report(copies);
  };
  const stopWaiting = addWindowListener("pagehide", () => settle(null));
  void compareScriptCopies(assets).then(settle, () => settle(null));
}

// ---------------------------------------------------------------------------
// One line per occurrence
// ---------------------------------------------------------------------------

const FACTS_LIMIT = 400;

/**
 * The same facts as one flat line under `browserFailureFacts`: only flat
 * values reach the ring of recent occurrences (occurrence-evidence.ts), so
 * later occurrences of a group stay readable without their full sample.
 */
export function abortFacts(
  rejectedPromise: string | null,
  abortPhases: readonly (string | null)[],
): string {
  const plays = recentMediaPlayEvidence().map(
    (play) =>
      `${play.tag}:${play.playAgeMs}ms:${play.connected ? "on-page" : "detached"}:${play.paused ? "paused" : "playing"}`,
  );
  return [
    `promise=${rejectedPromise ?? "unnamed"}`,
    `abort=${abortPhases.map((phase) => phase ?? "unnamed").join("+") || "unlinked"}`,
    `media=${plays.join("+") || "none"}`,
  ]
    .join(" ")
    .slice(0, FACTS_LIMIT);
}

export function stackOverflowFacts(
  evidence: ReturnType<typeof stackOverflowEvidence>,
): string {
  return `depth=${evidence.maxElementDepth} elements=${evidence.elementCount} freeCalls=${evidence.freeStackCalls}`;
}

export function scriptCopyFacts(
  copies: readonly ScriptCopyEvidence[] | null,
): string {
  return copies === null
    ? "scripts=page-left"
    : copies
        .map(
          (copy) =>
            `${copy.asset.split("/").at(-1)}:${copy.result}:${copy.cachedLength ?? "?"}/${copy.servedLength ?? "?"}${copy.differsAt === null ? "" : `@${copy.differsAt}`}`,
        )
        .join(" ")
        .slice(0, FACTS_LIMIT);
}
