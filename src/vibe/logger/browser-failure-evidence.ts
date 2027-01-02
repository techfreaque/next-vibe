/**
 * Facts a browser leaves out of an exception and that are gone a moment later:
 * which promise was rejected, which player just started, how deep the page was
 * nested, and whether the script the browser ran is the file we serve.
 * Structure and sizes only, never page text. Client-only.
 */

import { addWindowListener, querySelector } from "next-vibe/ui/lib/dom";
import { getCurrentOrigin } from "next-vibe/ui/lib/location";

import { SCRIPT_COMPARE_LIMIT } from "./received-scripts";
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
const MEDIA_INTERRUPTION_EVENTS = [
  "pause",
  "abort",
  "emptied",
  "error",
] as const;
type MediaInterruptionEvent = (typeof MEDIA_INTERRUPTION_EVENTS)[number];

interface ObservedMediaPlay {
  element: WeakRef<HTMLMediaElement>;
  at: number;
  playingAt: number | null;
  interruption: { event: MediaInterruptionEvent; at: number } | null;
}

let recentPlays: ObservedMediaPlay[] = [];

function recordInterruption(
  target: HTMLMediaElement,
  event: MediaInterruptionEvent,
): void {
  const play = recentPlays.find(({ element }) => element.deref() === target);
  if (play) {
    play.interruption = { event, at: performance.now() };
  }
}

/**
 * Media events do not bubble, so plays are observed in the capture phase. The
 * player that stops is often one already taken off the page, whose events never
 * reach the window (prod qxYw4tOHpLz7uNsZ): those are heard on the player.
 */
export function observeMediaPlays(): () => void {
  const watched = new WeakSet<HTMLMediaElement>();
  let isStopped = false;
  const stopPlay = addWindowListener(
    "play",
    (event) => {
      const { target } = event;
      if (target instanceof HTMLMediaElement) {
        recentPlays = [
          {
            element: new WeakRef(target),
            at: performance.now(),
            playingAt: null,
            interruption: null,
          },
          ...recentPlays.filter(({ element }) => element.deref() !== target),
        ].slice(0, MEDIA_PLAY_LIMIT);
        if (!watched.has(target)) {
          watched.add(target);
          for (const interruption of MEDIA_INTERRUPTION_EVENTS) {
            target.addEventListener(interruption, () => {
              if (!isStopped) {
                recordInterruption(target, interruption);
              }
            });
          }
        }
      }
    },
    true,
  );
  const stopPlaying = addWindowListener(
    "playing",
    ({ target }) => {
      const play = recentPlays.find(
        ({ element }) => element.deref() === target,
      );
      if (play && play.playingAt === null) {
        play.playingAt = performance.now();
      }
    },
    true,
  );
  return () => {
    isStopped = true;
    stopPlay();
    stopPlaying();
  };
}

export interface MediaPlayEvidence {
  [key: string]: string | number | boolean | null;
  tag: string;
  playAgeMs: number;
  playingAgeMs: number | null;
  interruptionEvent: MediaInterruptionEvent | null;
  interruptionAgeMs: number | null;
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
  return recentPlays.flatMap(({ element, at, playingAt, interruption }) => {
    const media = element.deref();
    return media && now - at <= MEDIA_PLAY_WINDOW_MS
      ? [
          {
            tag: media.localName,
            playAgeMs: Math.round(now - at),
            playingAgeMs:
              playingAt === null ? null : Math.round(now - playingAt),
            interruptionEvent: interruption?.event ?? null,
            interruptionAgeMs:
              interruption === null ? null : Math.round(now - interruption.at),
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

/** WebKit rejects the `play()` in the same turn as it stops the player. */
const PLAY_REJECTION_LEAD_MS = 100;

/**
 * The player whose start was cancelled when a bare AbortError arrived (prod
 * qxYw4tOHpLz7uNsZ): it has the browser's own controls, which our code never
 * starts, and was stopped in that moment before it played. A player stopped by
 * a failure is not one.
 */
export function cancelledNativeStart(
  plays: readonly MediaPlayEvidence[] = recentMediaPlayEvidence(),
): MediaPlayEvidence | null {
  return (
    plays.find(
      (play) =>
        play.nativeControls &&
        play.playingAgeMs === null &&
        play.errorCode === null &&
        play.interruptionEvent !== null &&
        play.interruptionEvent !== "error" &&
        play.interruptionAgeMs !== null &&
        play.interruptionAgeMs <= PLAY_REJECTION_LEAD_MS,
    ) ?? null
  );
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
  deepestAncestorTags: string[];
} {
  let maxElementDepth = 0;
  let elementCount = 0;
  let depth = 0;
  let element: Element | null = querySelector("html");
  let deepest = element;
  while (element) {
    elementCount += 1;
    if (depth > maxElementDepth) {
      maxElementDepth = depth;
      deepest = element;
    }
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
  const deepestAncestorTags: string[] = [];
  for (
    let ancestor = deepest;
    ancestor && deepestAncestorTags.length < 12;
    ancestor = ancestor.parentElement
  ) {
    // Custom element names can be supplied by authored HTML.
    const tag = ancestor.localName;
    deepestAncestorTags.push(
      /^[a-z][a-z0-9]{0,15}$/.test(tag) ? tag : "custom",
    );
  }
  return { maxElementDepth, elementCount, freeStackCalls, deepestAncestorTags };
}

// ---------------------------------------------------------------------------
// Cached and fresh script responses
// ---------------------------------------------------------------------------

const SCRIPT_COMPARE_DEADLINE_MS = 5_000;

export interface ScriptCopyEvidence {
  asset: string;
  /** "same" | "different" | "unread" */
  result: string;
  /** Bytes, as the resource timing and the release's own file count them. */
  cachedBytes: number | null;
  servedBytes: number | null;
  cachedSha256?: string | null;
  servedSha256?: string | null;
  /** First character that differs, null when the copies are equal. */
  differsAt: number | null;
  cachedLineLength?: number | null;
  servedLineLength?: number | null;
}

interface ScriptCopy {
  text: string;
  bytes: number;
  sha256: string | null;
}

interface ScriptErrorPosition {
  line: number;
  column: number;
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

/** Preserve the exact build/retry URL for a trusted script error event. */
export function applicationScriptRequest(filename: string): string | null {
  const origin = getCurrentOrigin();
  if (!URL.canParse(filename, origin ?? undefined)) {
    return null;
  }
  const url = new URL(filename, origin ?? undefined);
  return url.origin === origin && isApplicationBundlePath(url.pathname)
    ? url.pathname + url.search
    : null;
}

/** Fetch policy on the element that parsed this URL, when it still exists. */
export function scriptElementRequestEvidence(request: string): {
  matchedScripts: number;
  classic: number;
  module: number;
  withIntegrity: number;
  crossOriginAnonymous: number;
  crossOriginCredentials: number;
} {
  const evidence = {
    matchedScripts: 0,
    classic: 0,
    module: 0,
    withIntegrity: 0,
    crossOriginAnonymous: 0,
    crossOriginCredentials: 0,
  };
  for (const script of querySelector("html")?.ownerDocument.scripts ?? []) {
    if (applicationScriptRequest(script.src) !== request) {
      continue;
    }
    evidence.matchedScripts++;
    if (script.type === "module") {
      evidence.module++;
    } else {
      evidence.classic++;
    }
    if (script.getAttribute("integrity")) {
      evidence.withIntegrity++;
    }
    if (script.crossOrigin === "use-credentials") {
      evidence.crossOriginCredentials++;
    } else if (script.crossOrigin !== null) {
      evidence.crossOriginAnonymous++;
    }
  }
  return evidence;
}

/** Null where the page has no Web Crypto (plain http). */
async function sha256Of(body: ArrayBuffer): Promise<string | null> {
  if (!globalThis.crypto?.subtle) {
    return null;
  }
  const hash = await globalThis.crypto.subtle.digest("SHA-256", body);
  return [...new Uint8Array(hash)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

async function readScript(
  path: string,
  cache: RequestCache,
  signal: AbortSignal,
): Promise<ScriptCopy | null> {
  try {
    // oxlint-disable-next-line restricted/no-raw-fetch -- static script file, not an endpoint
    const response = await fetch(path, {
      cache,
      credentials: "same-origin",
      mode: "same-origin",
      signal,
    });
    if (!response.ok) {
      return null;
    }
    const body = await response.arrayBuffer();
    return {
      text: new TextDecoder().decode(body),
      bytes: body.byteLength,
      sha256: await sha256Of(body),
    };
  } catch {
    return null;
  }
}

function compareCopies(
  asset: string,
  cachedCopy: ScriptCopy | null,
  servedCopy: ScriptCopy | null,
  position: ScriptErrorPosition | undefined,
): ScriptCopyEvidence {
  const cached = cachedCopy?.text ?? null;
  const served = servedCopy?.text ?? null;
  const lineLength = (script: string | null): number | null =>
    position && script !== null
      ? (script.split(/\r\n|[\r\n\u2028\u2029]/u)[position.line - 1]?.length ??
        null)
      : null;
  const lengths = {
    asset,
    cachedBytes: cachedCopy?.bytes ?? null,
    servedBytes: servedCopy?.bytes ?? null,
    cachedSha256: cachedCopy?.sha256 ?? null,
    servedSha256: servedCopy?.sha256 ?? null,
    ...(position && {
      cachedLineLength: lineLength(cached),
      servedLineLength: lineLength(served),
    }),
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
 * Read the cache without a network fallback before fetching a fresh copy.
 * Neither fetch carries the original script request's destination, so an
 * equal pair cannot establish what the parser saw.
 */
export async function compareScriptCopies(
  assets: readonly string[],
  position?: ScriptErrorPosition,
): Promise<ScriptCopyEvidence[]> {
  const deadline = new AbortController();
  const timer = setTimeout(() => deadline.abort(), SCRIPT_COMPARE_DEADLINE_MS);
  try {
    return await Promise.all(
      assets.slice(0, SCRIPT_COMPARE_LIMIT).map(async (asset) => {
        const cached = await readScript(
          asset,
          "only-if-cached",
          deadline.signal,
        );
        const served = await readScript(asset, "no-store", deadline.signal);
        return compareCopies(asset, cached, served, position);
      }),
    );
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Report once with the evidence, or without it when the page leaves first:
 * collecting evidence must never cost the report itself.
 */
export function reportOnceWith<Evidence>(
  report: (evidence: Evidence | null) => void,
): (evidence: Evidence | null) => void {
  let reported = false;
  const settle = (evidence: Evidence | null): void => {
    if (reported) {
      return;
    }
    reported = true;
    stopWaiting();
    report(evidence);
  };
  const stopWaiting = addWindowListener("pagehide", () => settle(null));
  return settle;
}

export function reportWithScriptCopies(
  assets: readonly string[],
  report: (copies: ScriptCopyEvidence[] | null) => void,
  position?: ScriptErrorPosition,
): void {
  const settle = reportOnceWith(report);
  void compareScriptCopies(assets, position).then(settle, () => settle(null));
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
      `${play.tag}:${play.playAgeMs}ms:${play.connected ? "on-page" : "detached"}:${play.paused ? "paused" : "playing"}:${play.playingAgeMs === null ? "no-playing-event" : `playing@${play.playingAgeMs}ms`}${
        play.interruptionEvent === null
          ? ""
          : `:${play.interruptionEvent}@${play.interruptionAgeMs}ms`
      }`,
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
  return `depth=${evidence.maxElementDepth} elements=${evidence.elementCount} freeCalls=${evidence.freeStackCalls} deepest=${evidence.deepestAncestorTags.join("<")}`;
}

export function scriptCopyFacts(
  copies: readonly ScriptCopyEvidence[] | null,
  position?: ScriptErrorPosition,
): string {
  return copies === null
    ? "scripts=page-left"
    : copies
        .map(
          (copy) =>
            `${copy.asset.split("?")[0]?.split("/").at(-1)}:${copy.result}:${copy.cachedBytes ?? "?"}/${copy.servedBytes ?? "?"}${copy.differsAt === null ? "" : `@${copy.differsAt}`}${
              position
                ? ` line=${position.line} column=${position.column} line-lengths=${copy.cachedLineLength ?? "?"}/${copy.servedLineLength ?? "?"}`
                : ""
            }`,
        )
        .join(" ")
        .slice(0, FACTS_LIMIT);
}
