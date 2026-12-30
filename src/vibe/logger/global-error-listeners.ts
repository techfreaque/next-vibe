/**
 * Global browser error capture: anything that escapes every try/catch and
 * error boundary (event handlers, timers, promise chains, failed resource
 * loads, CSP blocks) is reported to the error log. Installed once per page
 * by LoggerProvider. Client-only; a no-op outside a browser.
 */

import {
  addDocumentListener,
  addWindowListener,
  getReadyState,
  getVisibilityState,
  querySelector,
} from "next-vibe/ui/lib/dom";
import { getDomEnvironmentHints } from "next-vibe/ui/lib/dom-mutation-guard";
import {
  getCurrentOrigin,
  getCurrentPathname,
  getCurrentUrl,
} from "next-vibe/ui/lib/location";
import {
  getLanguage,
  getMaxTouchPoints,
  getUserActivation,
  getUserAgent,
  isOnline,
} from "next-vibe/ui/lib/media";

import { isStorageUrl } from "../agent/chat/storage/storage-url";
import { takeClientEnvPlaceholderLeaks } from "../env/define-env-client";
import {
  EDGE_REQUEST_TIMING_METRIC,
  readEdgeRequestId,
} from "../realtime/core/proxy-timing";
import { attachmentTargetTag } from "./attachment-target";
import {
  exceptionStackShape,
  isExtensionOnlyExceptionStack,
  isHostInjectedAnonymousExceptionStack,
  isWebKitInlineMediaPlaybackRejection,
} from "./browser-exception-stack";
import {
  abortFacts,
  applicationScriptRequest,
  isStackOverflow,
  observeMediaPlays,
  ownPromiseName,
  recentMediaPlayEvidence,
  reportWithScriptCopies,
  scriptCopyFacts,
  scriptElementRequestEvidence,
  stackOverflowEvidence,
  stackOverflowFacts,
} from "./browser-failure-evidence";
import {
  isClosedPopperResizeObserverDelivery,
  isPopperFollowingItsTrigger,
  isResizeObserverLoopMessage,
  isResizingResizeObserverRepeat,
  isSettledResizeObserverDelivery,
  isStableResizeObserverRepeat,
  observeResizeObserverDelivery,
} from "./browser-resize-observer";
import {
  observeApplicationScriptFailure,
  recordApplicationScriptElementLoad,
  recordApplicationScriptPolicyBlock,
} from "./browser-script-load";
import {
  browserRequestAbortEvidence,
  browserRequestFailureEvidence,
  browserTransportComparison,
  foreignFetchWrapperEvidence,
  nearbyBrowserTransportFailure,
  ownRequestAbort,
  recordApplicationScriptFailure,
  routeRenderTransportEvidence,
} from "./browser-transport-evidence";
import { chunkRetryFor, type ChunkRetryRecord } from "./chunk-load-retry";
import {
  buildSkewedBundleAsset,
  claimScriptFailureForPendingReload,
  currentBuildId,
  handleChunkLoadFailure,
  isChunkLoadError,
  observeChunkReloadOutcome,
} from "./chunk-reload";
import { isRouteFetchFailure } from "./chunk-reload-policy";
import {
  claimErrorReport,
  describeExternalImageFallback,
  describeMarkdownImageFallback,
  externalFallbackCopyDecoded,
  externalFallbackCopyTransfer,
  externalImageFallbackDecodedAfterDetach,
  failedExternalFallbackCopy,
  type FallbackCopyTransfer,
  hasVisibleExternalImageFallback,
  hasVisibleMarkdownImageFallback,
  identifyBrowserAutomation,
  isUnavailableMediaFallback,
  pendingExternalFallbackImage,
} from "./client-context";
import type { ErrorSourceInput, ErrorSourceResult } from "./error-source";
import {
  BRAVE_IOS_READER_INJECTOR,
  browserExtensionFailureKind,
  classifyErrorSource,
  errorSourceTag,
  FRIENDLY_IOS_INJECTED_GLOBAL,
  isChromeIosTranslationMessage,
  isForeignErrorSource,
  isGoogleTranslateShortRejection,
  scriptProxyFromFrame,
  serverRenderErrorEvidence,
  WEBKIT_USER_SCRIPT_SCHEME,
  X_IOS_CONFIG_INJECTOR,
} from "./error-source";
import {
  hasInPlaceChromeScriptTranslation,
  hasTranslatedScriptChanges,
  hydrationMismatchKind,
  isHydrationTextMismatch,
  locateHydrationMismatch,
  readHydrationClientEnvironment,
  takeRejectedServerDom,
  watchRejectedServerDom,
} from "./hydration-mismatch-evidence";
import { navigationDataEvidence } from "./navigation-data";
import { OperationalOutcome } from "./operational-outcomes";
import {
  NAVIGATION_LEAD_MS,
  pageLifecycle,
  REFUSED_IN_BROWSER_MS,
} from "./page-lifecycle";
import { recoverableComponentStack } from "./react-recoverable-error";
import {
  installReactReentryEvidence,
  reactReentryMetadata,
} from "./react-reentry-evidence";
import { receivedScripts } from "./received-scripts";
import {
  reactHeadRemovalMetadata,
  renderLoopMetadata,
} from "./render-loop-monitor";
import {
  describeUrl,
  executingScriptEvidence,
  isApplicationBundlePath,
  isGoogleSpacerImage,
  isGoogleTranslateLogo,
  isGoogleTranslateStylesheet,
  navigationTimingEvidence,
  observeRecentResourceTimings,
  resourceSourceKind,
  resourceTiming,
  scriptLocationEvidence,
  transferredResourceAfter,
  urlExtension,
} from "./resource-diagnostics";
import { installPageMediaObservers } from "./stale-build";
import {
  isStylePreloadRepair,
  repairFailedStylePreload,
} from "./style-preload-repair";
import type { EndpointLogger, LoggerMetadata } from "./types";

declare global {
  var __vibeGlobalErrorListeners: EndpointLogger | undefined;
}

export type NonErrorRejectionReason =
  | string
  | number
  | boolean
  | null
  | undefined
  | Record<string, string | number | boolean | null | undefined>;

export interface NonErrorRejectionDetails {
  summary: string;
  reasonType: string;
  reasonClass: string | null;
  reasonName: string | null;
  reasonEventType: string | null;
  reasonCode: string | number | null;
  reasonKeys: string | null;
  reasonStack: string | null;
  reasonSourceUrl?: string;
  capturedBy: "Coupert" | null;
}

function readOwnStringProp(
  target: Record<string, string | number | boolean | null | undefined>,
  key: string,
): string | null {
  try {
    const value = Reflect.get(target, key);
    return typeof value === "string" && value.trim().length > 0
      ? value.trim()
      : null;
  } catch {
    return null;
  }
}

function readOwnCodeProp(
  target: Record<string, string | number | boolean | null | undefined>,
): string | number | null {
  try {
    const value = Reflect.get(target, "code");
    if (typeof value === "number" && Number.isFinite(value)) {
      return value;
    }
    if (typeof value === "string" && value.trim().length > 0) {
      return value.trim().slice(0, 64);
    }
    return null;
  } catch {
    return null;
  }
}

function readReasonClass(
  target: Record<string, string | number | boolean | null | undefined>,
): string | null {
  try {
    const tag = Object.prototype.toString.call(target);
    const match = /^\[object ([^\]]+)\]$/.exec(tag);
    if (match?.[1] && match[1] !== "Object") {
      return match[1].slice(0, 64);
    }
    const ctor = (target as { constructor?: { name?: string } }).constructor;
    if (typeof ctor?.name === "string" && ctor.name.length > 0) {
      return ctor.name.slice(0, 64);
    }
    return match?.[1]?.slice(0, 64) ?? null;
  } catch {
    return null;
  }
}

/**
 * Extract privacy-safe diagnostic details from a non-Error promise rejection.
 * WebKit/Safari DOMExceptions and DOM Events stringify to "{}" via JSON.stringify
 * because their descriptive properties live on prototypes or are non-enumerable.
 */
function isNotExplicitlyFalse(value: boolean | undefined): boolean {
  return value !== false;
}

/**
 * When the chunk retry started and how its own download failed, so a failed
 * retry says whether it ran on a connection that was still down (prod
 * 7NyspzIQjaZB6_LU 12-19: Android, first load cut after its 200 headers 3 ms
 * after a WebSocket drop, the retry's failure unrecorded).
 */
function describeChunkRetry(
  retry: ChunkRetryRecord | null,
  failedAt: number,
): Record<string, LoggerMetadata> {
  if (retry === null) {
    return {};
  }
  const failure = retry.retryFailure;
  return {
    chunkRetryStartedAfterMs:
      retry.retryStartedAt === null ? null : retry.retryStartedAt - failedAt,
    ...(failure === null
      ? {}
      : {
          chunkRetryFailure: {
            failedAfterMs: failure.failedAt - failedAt,
            attempts: failure.attempts,
            failKind: failure.failKind,
            responseStatus: failure.responseStatus,
            responseSource: failure.responseSource,
            resourceFailureKind: failure.resourceFailureKind,
            transferSize: failure.transferSize,
            encodedBodySize: failure.encodedBodySize,
            resourceTimingPhase: failure.resourceTimingPhase,
            ...(failure.edgeRequestId && {
              edgeRequestId: failure.edgeRequestId,
            }),
          },
        }),
  };
}

export function describeNonErrorRejection(
  reason: NonErrorRejectionReason,
): NonErrorRejectionDetails {
  const reasonType = reason === null ? "null" : typeof reason;
  if (typeof reason === "string") {
    return {
      summary: reason,
      reasonType,
      reasonClass: null,
      reasonName: null,
      reasonEventType: null,
      reasonCode: null,
      reasonKeys: null,
      reasonStack: null,
      capturedBy: null,
    };
  }
  if (reason === null || typeof reason !== "object") {
    return {
      summary: String(reason),
      reasonType,
      reasonClass: null,
      reasonName: null,
      reasonEventType: null,
      reasonCode: null,
      reasonKeys: null,
      reasonStack: null,
      capturedBy: null,
    };
  }

  const reasonClass = readReasonClass(reason);
  const reasonName = readOwnStringProp(reason, "name");
  const reasonMessage = readOwnStringProp(reason, "message");
  const reasonEventType = readOwnStringProp(reason, "type");
  const reasonCode = readOwnCodeProp(reason);
  const reasonStack = readOwnStringProp(reason, "stack");
  const reasonSourceUrl = readOwnStringProp(reason, "sourceURL");

  let reasonKeys: string | null = null;
  let capturedBy: NonErrorRejectionDetails["capturedBy"] = null;
  try {
    const names = Object.getOwnPropertyNames(reason).slice(0, 10);
    if (names.length > 0) {
      reasonKeys = names.join(",");
    }
    if (
      reasonMessage === "No Listener: tabs:outgoing.message.ready" &&
      Object.hasOwn(reason, "__coupert_captured__")
    ) {
      const shape = exceptionStackShape(reasonStack, "");
      if (
        !shape.sampleCapped &&
        shape.frameCount > 0 &&
        shape.frameCount === shape.frameKinds["browser-masked"]
      ) {
        capturedBy = "Coupert";
      }
    }
  } catch {
    // Ignore exotic host objects
  }

  let jsonSummary: string | null = null;
  try {
    const serialized = JSON.stringify(reason);
    if (serialized && serialized !== "{}" && serialized !== "[]") {
      jsonSummary = serialized;
    }
  } catch {
    // Circular or non-serializable object
  }

  let summary: string;
  if (reasonMessage) {
    const prefix = reasonName ?? reasonClass;
    summary = prefix ? `${prefix}: ${reasonMessage}` : reasonMessage;
  } else if (jsonSummary) {
    summary = jsonSummary;
  } else if (reasonEventType) {
    summary = `${reasonClass ?? "Event"}(type=${reasonEventType})`;
  } else if (reasonName) {
    summary =
      reasonCode !== null ? `${reasonName} (code=${reasonCode})` : reasonName;
  } else if (reasonClass && reasonClass !== "Object") {
    summary =
      reasonCode !== null
        ? `[${reasonClass} code=${reasonCode}]`
        : `[${reasonClass}]`;
  } else if (reasonKeys) {
    summary = `{keys:${reasonKeys}}`;
  } else {
    summary = "{}";
  }

  return {
    summary: summary.slice(0, 300),
    reasonType,
    reasonClass,
    reasonName,
    reasonEventType,
    reasonCode,
    reasonKeys,
    reasonStack,
    ...(reasonSourceUrl ? { reasonSourceUrl } : {}),
    capturedBy,
  };
}

/**
 * The browser extension that threw, when the top stack frame is extension
 * code (chrome-extension://<id>/...): not our bundle, the fix (if any) is a
 * guard on our side against what the extension injects. null = our code or
 * unknown.
 */
function extensionOrigin(stack: string | undefined): string | null {
  const match =
    /((?:chrome|moz|safari|safari-web|ms-browser)-extension:\/\/[^/\s)]+)/.exec(
      stack ?? "",
    );
  return match?.[1] ?? null;
}

let chromeIosTranslateFrameSeen = false;

function chromeIosGoogleTranslateFrame(
  message: string,
): ErrorSourceInput["chromeIosGoogleTranslateFrame"] {
  if (
    !isChromeIosTranslationMessage(message) &&
    message !== "Ma" &&
    message !== "Error: Ma"
  ) {
    return undefined;
  }
  if (
    getDomEnvironmentHints()
      .extensionMarkers.split(",")
      .includes("googleTranslateFrame")
  ) {
    chromeIosTranslateFrameSeen = true;
    return "present";
  }
  return chromeIosTranslateFrameSeen ? "seen-on-document" : undefined;
}

/**
 * Where an uncaught error came from (our bundle, an extension, a script an
 * in-app browser injected, ...). Never used to drop a report: it tags the
 * message and metadata, and the server groups foreign classes across routes.
 */
function attributeErrorSource(input: {
  message: string;
  filename?: string;
  lineno?: number;
  stack?: string;
}): ErrorSourceResult {
  const userAgent = getUserAgent();
  const iosChrome =
    /\bCriOS\//i.test(userAgent) && /\b(?:iPhone|iPad|iPod)\b/i.test(userAgent);
  return classifyErrorSource({
    ...input,
    pageOrigin: getCurrentOrigin(),
    pageUrl: getCurrentUrl(),
    navigationUrl: performance.getEntriesByType("navigation")[0]?.name,
    iosBrave: isIosBraveWebKit(userAgent, getMaxTouchPoints()),
    iosGlassiu:
      /\bGlassiu\/\d/i.test(userAgent) &&
      /\b(?:iPhone|iPad|iPod)\b/i.test(userAgent),
    xIosEmbeddedBrowser: /\bTwitter for iPhone\//i.test(userAgent),
    iosChrome,
    chromeIosGoogleTranslateFrame: iosChrome
      ? chromeIosGoogleTranslateFrame(input.message)
      : undefined,
  });
}

function readExceptionStackShape(
  stack: string | null | undefined,
): ReturnType<typeof exceptionStackShape> {
  return exceptionStackShape(stack, getCurrentOrigin(), [
    getCurrentUrl(),
    performance.getEntriesByType("navigation")[0]?.name,
  ]);
}

/**
 * How often each foreign error class (injected global, extension, opaque
 * script) fired on this document. Brave/Firefox for iOS re-run their page
 * scripts on every URL change, so one tab can repeat the same injected
 * error dozens of times: the per-page count and page age tell one looping
 * tab apart from many users. Not part of the fingerprint.
 */
const foreignErrorHistory = new Map<
  string,
  { occurrence: number; path: string | null; ageMs: number | null }
>();
const recentForeignSources = new Map<
  string,
  { seenAt: number; path: string | null }
>();
const FOREIGN_SOURCE_WINDOW_MS = 10_000;
const FOREIGN_SOURCE_SAMPLE_LIMIT = 6;

export function foreignPageEvidence(
  source: ErrorSourceResult,
  opaqueErrorHint: string | null,
  path: string | null,
): {
  pageOccurrence: number;
  pageAgeMs: number | null;
  foreignRepeatDetail: {
    pathChanged: boolean | null;
    previousOccurrenceAgeMs: number | null;
  };
  nearbyForeignSources: string | null;
  nearbyForeignSourceDetail: {
    source: string;
    ageMs: number;
    samePath: boolean | null;
  }[];
  foreignDocumentState: {
    readyState: DocumentReadyState | null;
    firstContentfulPaintMs: number | null;
    hasBeenActive: boolean | null;
    activationInProgress: boolean | null;
  };
} | null {
  if (!isForeignErrorSource(source.errorSource)) {
    return null;
  }
  const key = [
    source.errorSource,
    source.injectedGlobal ?? source.extensionName ?? source.extensionScheme,
    opaqueErrorHint,
  ].join("|");
  const previous = foreignErrorHistory.get(key);
  const previousAgeMs = previous?.ageMs ?? null;
  const pageOccurrence = (previous?.occurrence ?? 0) + 1;
  const pageAgeMs =
    typeof performance === "undefined" ? null : Math.round(performance.now());
  const label = source.injectedGlobal ?? source.errorSource;
  const nearbyForeignSourceDetail: {
    source: string;
    ageMs: number;
    samePath: boolean | null;
  }[] = [];
  if (pageAgeMs !== null) {
    for (const [name, sample] of recentForeignSources) {
      const ageMs = pageAgeMs - sample.seenAt;
      if (ageMs > FOREIGN_SOURCE_WINDOW_MS) {
        recentForeignSources.delete(name);
      } else if (name !== label) {
        nearbyForeignSourceDetail.push({
          source: name,
          ageMs,
          samePath:
            path !== null && sample.path !== null ? path === sample.path : null,
        });
      }
    }
    recentForeignSources.delete(label);
    recentForeignSources.set(label, { seenAt: pageAgeMs, path });
    if (recentForeignSources.size > FOREIGN_SOURCE_SAMPLE_LIMIT) {
      const oldest = recentForeignSources.keys().next().value;
      if (oldest !== undefined) {
        recentForeignSources.delete(oldest);
      }
    }
  }
  foreignErrorHistory.set(key, {
    occurrence: pageOccurrence,
    path,
    ageMs: pageAgeMs,
  });
  const activation = getUserActivation();
  const firstPaint = globalThis.performance
    ?.getEntriesByName("first-contentful-paint", "paint")
    .at(0);
  return {
    pageOccurrence,
    pageAgeMs,
    foreignRepeatDetail: {
      pathChanged: previous?.path && path ? previous.path !== path : null,
      previousOccurrenceAgeMs:
        pageAgeMs !== null && previousAgeMs !== null
          ? pageAgeMs - previousAgeMs
          : null,
    },
    nearbyForeignSources:
      nearbyForeignSourceDetail.map(({ source: name }) => name).join(",") ||
      null,
    nearbyForeignSourceDetail,
    foreignDocumentState: {
      readyState: typeof document === "undefined" ? null : getReadyState(),
      firstContentfulPaintMs: firstPaint
        ? Math.round(firstPaint.startTime)
        : null,
      hasBeenActive: activation.hasBeenActive,
      activationInProgress: activation.isActive,
    },
  };
}

/** Count frame origins and repetition after the browser has redacted a stack. */
export function browserStackEvidence(stack: string | undefined): {
  applicationFrames: number;
  extensionFrames: number;
  nativeFrames: number;
  otherFrames: number;
  longestRepeatedFrame: number;
} {
  const evidence = {
    applicationFrames: 0,
    extensionFrames: 0,
    nativeFrames: 0,
    otherFrames: 0,
    longestRepeatedFrame: 0,
  };
  const frames = new Map<string, number>();
  for (const line of stack?.split("\n").slice(0, 64) ?? []) {
    const frame = line.trim();
    if (
      !frame.startsWith("at ") &&
      !/@(?:\S+:\d+|\[native code\])/.test(frame)
    ) {
      continue;
    }
    if (extensionOrigin(frame)) {
      evidence.extensionFrames++;
    } else if (frame.includes("/_next/static/")) {
      evidence.applicationFrames++;
    } else if (/\[native code\]|\(native\)|<anonymous>/.test(frame)) {
      evidence.nativeFrames++;
    } else {
      evidence.otherFrames++;
    }
    const count = (frames.get(frame) ?? 0) + 1;
    frames.set(frame, count);
    evidence.longestRepeatedFrame = Math.max(
      evidence.longestRepeatedFrame,
      count,
    );
  }
  return evidence;
}

function recordExtensionException(
  logger: EndpointLogger,
  source: "window.onerror" | "unhandledrejection",
  attributed: ErrorSourceResult,
  message: string,
  stack: string | null | undefined,
  filename?: string,
): boolean {
  if (
    attributed.errorSource !== "browser-extension" ||
    !attributed.extensionOrigin ||
    (filename &&
      attributed.extensionScheme !== WEBKIT_USER_SCRIPT_SCHEME &&
      !filename.startsWith(`${attributed.extensionOrigin}/`)) ||
    !isExtensionOnlyExceptionStack(stack)
  ) {
    return false;
  }

  logger.info(OperationalOutcome.EXTENSION_EXCEPTION, {
    source,
    extensionName: attributed.extensionName,
    extensionScheme: attributed.extensionScheme,
    extensionFailureKind: browserExtensionFailureKind(message),
  });
  return true;
}

const BRAVE_WALLET_INJECTION_MESSAGES: ReadonlySet<string> = new Set([
  "undefined is not an object (evaluating 'window.ethereum.selectedAddress = undefined')",
  "undefined is not an object (evaluating 'window.ethereum.emit')",
]);

interface BraveWalletInjectionParams {
  isTrusted: boolean;
  fromDocument: boolean;
  lineno: number;
  colno: number;
  filename: string;
  errorName: string;
  errorMessage: string;
  errorStack: string | undefined;
  userAgent: string;
  maxTouchPoints: number;
}

function stripUrlQueryAndHash(url: string): string {
  const cut = url.search(/[?#]/);
  return cut === -1 ? url : url.slice(0, cut);
}

/**
 * Names every predicate of the Brave iOS wallet-injection signature that the
 * exception failed. Empty means it matches. Only meaningful for the known
 * wallet messages; other messages return ["message"].
 */
export function braveWalletInjectionMismatches(
  params: BraveWalletInjectionParams,
): string[] {
  const mismatches: string[] = [];
  if (!BRAVE_WALLET_INJECTION_MESSAGES.has(params.errorMessage)) {
    mismatches.push("message");
  }
  if (!params.isTrusted) {
    mismatches.push("isTrusted");
  }
  if (!params.fromDocument) {
    mismatches.push("fromDocument");
  }
  if (params.lineno !== 1 || params.colno !== 16) {
    mismatches.push("position");
  }
  if (params.errorName !== "TypeError") {
    mismatches.push("errorName");
  }
  // The stack names the same document as the event; a query or hash on one
  // side only must not break the match.
  const stack = params.errorStack?.trim();
  const expectedStack = `global code@${stripUrlQueryAndHash(params.filename)}:1:16`;
  const actualStack =
    stack === undefined
      ? undefined
      : stack.replace(/@([^\s@]*?)(?:[?#][^\s@]*?)?(:\d+:\d+)$/, "@$1$2");
  if (actualStack !== expectedStack) {
    mismatches.push("stack");
  }
  if (!isIosBraveWebKit(params.userAgent, params.maxTouchPoints)) {
    mismatches.push("userAgent");
  }
  return mismatches;
}

export function isBraveWalletInjectionException(
  params: BraveWalletInjectionParams,
): boolean {
  // Brave's iOS native wallet helper evaluates standalone `window.ethereum.*`
  // snippets at column 16 even when provider injection was skipped
  // (brave/brave-browser#58670; prod N2JigZK0TxOy_mES: `.selectedAddress = undefined`
  // and `.emit`).
  return braveWalletInjectionMismatches(params).length === 0;
}

const INJECTED_SNIPPET_HELPER_GLOBALS: ReadonlySet<string> = new Set([
  "LIDNotifyId",
]);
/**
 * Bridge globals a host app's injected snippet declares with `let`. Running
 * the snippet twice in one page throws a redeclaration SyntaxError (prod
 * OwcW58FOsTWrf_KA: Firefox Android, `redeclaration of let JSInterface` at
 * `@<anonymous code>:1:1`). None of our bundles declare these names.
 */
const INJECTED_SNIPPET_DECLARED_GLOBALS: ReadonlySet<string> = new Set([
  "JSInterface",
]);
const OBFUSCATOR_HELPER_NAME = /^_0x[0-9a-f]{4,8}$/;
// Chromium `at <anonymous>:1:1`, Firefox `@<anonymous code>:1:1`.
const ANONYMOUS_EVAL_FRAME =
  /^\s*(?:at\s+|@)?<anonymous(?: code)?>:\d+:\d+\s*$/;

/**
 * A ReferenceError for a helper global none of our bundles define, thrown from
 * code evaluated without a source URL (`at <anonymous>:1:1`, zero application
 * frames): a browser add-on or security product ran a snippet whose helper
 * never loaded (prod XVuPmYamAF5O_bcH: `LIDNotifyId is not defined`).
 */
export function isInjectedSnippetHelperException(params: {
  isTrusted: boolean;
  errorName: string;
  errorMessage: string;
  errorStack: string | undefined;
}): boolean {
  if (!params.isTrusted) {
    return false;
  }
  const helperGlobal = injectedSnippetGlobal(
    params.errorName,
    params.errorMessage,
  );
  if (helperGlobal === null) {
    return false;
  }
  const frames = (params.errorStack ?? "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(
      (line) => line.length > 0 && !line.startsWith(`${params.errorName}:`),
    );
  return frames.length > 0 && frames.every((f) => ANONYMOUS_EVAL_FRAME.test(f));
}

/** The injected global an anonymous snippet's error names, if it is one. */
export function injectedSnippetGlobal(
  errorName: string,
  errorMessage: string,
): string | null {
  const name =
    errorName === "ReferenceError"
      ? /^([A-Za-z_$][\w$]*) is not defined$/.exec(errorMessage)?.[1]
      : errorName === "SyntaxError"
        ? (/^redeclaration of (?:let|const|class) ([A-Za-z_$][\w$]*)$/.exec(
            errorMessage,
          )?.[1] ??
          /^Identifier '([A-Za-z_$][\w$]*)' has already been declared$/.exec(
            errorMessage,
          )?.[1])
        : undefined;
  if (!name) {
    return null;
  }
  // javascript-obfuscator names its helpers `_0x` + hex. Our build emits no
  // such identifier (r1218p .next-prod: 0 files match /_0x[0-9a-f]{6}/), so
  // an anonymous snippet missing one is a userscript or add-on (prod
  // AzCI0xzoDybXLq7F + 6 siblings 12-18: `_0x26c802 is not defined` at
  // `<anonymous>:1:202` on every page one visitor opened).
  if (errorName === "ReferenceError" && OBFUSCATOR_HELPER_NAME.test(name)) {
    return name;
  }
  const known =
    errorName === "ReferenceError"
      ? INJECTED_SNIPPET_HELPER_GLOBALS
      : INJECTED_SNIPPET_DECLARED_GLOBALS;
  return known.has(name) ? name : null;
}

// WebKit words the same failure two ways: the window's message names the
// handler call, `error.message` stops at the missing `messageHandlers` object
// (prod -by4LTMNgIR-BBBf logged the first and carried the second).
const WEBKIT_MESSAGE_HANDLER_POST =
  /\bwebkit\.messageHandlers(?:\.[A-Za-z0-9_]+\.postMessage\b|')/;
const BRAVE_IOS_FIREFOX_GLOBAL_EVAL =
  /^undefined is not an object \(evaluating 'window\.__firefox__\.[A-Za-z0-9_]+'\)$/;
const FRIENDLY_IOS_GLOBAL_EVAL =
  /^undefined is not an object \(evaluating 'window\.__\d+_Friendly(?:\.[A-Za-z0-9_$]+)+'\)$/;
const WEBKIT_DOCUMENT_OR_USER_SCRIPT_FRAME =
  /^(?:(?:global code|[A-Za-z0-9_$.]*)@(https?:\/\/[^\s@]+):\d+:\d+|@user-script:\d+:\d+:\d+)$/;
// X for iOS 16 reports the page document URL instead of `@user-script:...`
// on the outer frame of its gap-filler/inset WKUserScript (prod gjnYfA_NoA6mhhOH,
// 8W0MHpD2z1hY3Zce).
const X_IOS_GAP_FILLER_CONFIG_STACK =
  /^updateGapFiller@(https?:\/\/[^\s@]+):\d+:\d+\r?\nupdateFooterPositions@\1:\d+:\d+\r?\n(?:@\1:\d+:\d+|@user-script:\d+:\d+:\d+)\s*$/;
const X_IOS_INSET_INIT_STACK =
  /^init@(https?:\/\/[^\s@]+):\d+:\d+\r?\nglobal code@\1:\d+:\d+\s*$/;

function stripDocumentQueryAndHash(url: string): string {
  const query = url.indexOf("?");
  const hash = url.indexOf("#");
  const cut = query === -1 ? hash : hash === -1 ? query : Math.min(query, hash);
  return cut === -1 ? url : url.slice(0, cut);
}

function isDocumentOnlyWebKitInjectedStack(
  stack: string | null | undefined,
  documentUrls: readonly (string | undefined)[],
): boolean {
  if (!stack) {
    return false;
  }
  const allowedUrls = new Set(
    documentUrls
      .filter((url): url is string => typeof url === "string" && url.length > 0)
      .map(stripDocumentQueryAndHash),
  );
  if (allowedUrls.size === 0) {
    return false;
  }
  const lines = stack
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines.length === 0) {
    return false;
  }
  for (const line of lines) {
    const match = WEBKIT_DOCUMENT_OR_USER_SCRIPT_FRAME.exec(line);
    if (!match) {
      return false;
    }
    const frameUrl = match[1];
    if (frameUrl) {
      const cleanUrl = stripDocumentQueryAndHash(frameUrl);
      if (!allowedUrls.has(cleanUrl)) {
        return false;
      }
    }
  }
  return true;
}

/**
 * Android WebView `evaluateJavascript(...)` injects a 1-line script that
 * reports the page document URL at `line: 1` with zero stack frames. When a
 * trusted `SyntaxError: Unexpected token 'else'` arrives from an Android
 * WebView (`; wv`) on the document URL with zero stack frames AND none of the
 * document's own inline `<script>` tags contain `else` at that column (prod
 * `rXuPg70JJ-UzWpc-` 12-20 10:29: Android 16 SM-X216B WebView on /story,
 * line 1 col 219, 59 inline scripts, 0 with `else` at col 219), the syntax
 * error is provably from the host app's injected script rather than ours.
 */
export function isAndroidWebViewInjectedElseSyntaxError(params: {
  isTrusted: boolean;
  fromDocument: boolean;
  errorName: string;
  errorMessage: string;
  lineno: number;
  colno: number;
  userAgent: string;
  stack: string | null | undefined;
  pageOrigin?: string;
  inlineElse: {
    inlineScriptCount: number;
    inlineScriptsWithElseAtColumn: number;
  } | null;
}): boolean {
  if (
    !params.isTrusted ||
    !params.fromDocument ||
    params.errorName !== "SyntaxError" ||
    !/Unexpected token ['"]?else\b/.test(params.errorMessage) ||
    params.lineno !== 1 ||
    params.colno <= 0 ||
    !/;\s*wv\b/i.test(params.userAgent) ||
    params.inlineElse === null ||
    params.inlineElse.inlineScriptCount <= 0 ||
    params.inlineElse.inlineScriptsWithElseAtColumn !== 0
  ) {
    return false;
  }
  const stackShape = exceptionStackShape(
    params.stack,
    params.pageOrigin ??
      (typeof window === "undefined" ? "" : getCurrentOrigin()),
  );
  return stackShape.frameCount === 0;
}

export function isHostWebViewBridgeException(params: {
  isTrusted: boolean;
  fromDocument: boolean;
  errorName: string;
  errorMessage?: string;
  attributed: ErrorSourceResult;
  stack: string | null | undefined;
  documentUrls: readonly (string | undefined)[];
  userAgent?: string;
}): boolean {
  if (!params.isTrusted) {
    return false;
  }
  // X for iOS keeps the URL the document had when its gap-filler user script
  // was injected; after client navigation the page sits on another path
  // (prod OL4I_ri5_w5e_FM4 2026-12-17: frames on /story, page on
  // /user/signup, back/forward entry on /threads/incognito/new), so neither
  // the current nor the navigation URL matches. `error-source.ts` already
  // proved the same-origin document path for the event file and every frame;
  // the exact three-frame X signature and UA prove the script.
  if (
    params.errorName === "ReferenceError" &&
    params.errorMessage === "Can't find variable: CONFIG" &&
    params.attributed.injectedGlobal === "CONFIG" &&
    params.attributed.injectedBy === X_IOS_CONFIG_INJECTOR &&
    typeof params.userAgent === "string" &&
    /\bTwitter for iPhone\//i.test(params.userAgent) &&
    typeof params.stack === "string" &&
    X_IOS_GAP_FILLER_CONFIG_STACK.test(params.stack.trim())
  ) {
    return true;
  }
  if (!params.fromDocument) {
    return false;
  }
  // X for iOS 16 injects its gap-filler / inset WKUserScript (`CONFIG` via
  // `updateGapFiller`/`updateFooterPositions`, `currentInset` via `init`/
  // `global code`) with the document URL on every frame instead of
  // `@user-script:...` (prod gjnYfA_NoA6mhhOH, 8W0MHpD2z1hY3Zce). Require
  // Twitter for iPhone UA and exact document-only frames.
  if (
    params.errorName === "ReferenceError" &&
    typeof params.userAgent === "string" &&
    /\bTwitter for iPhone\//i.test(params.userAgent) &&
    typeof params.stack === "string" &&
    isDocumentOnlyWebKitInjectedStack(params.stack, params.documentUrls) &&
    ((params.errorMessage === "Can't find variable: CONFIG" &&
      X_IOS_GAP_FILLER_CONFIG_STACK.test(params.stack.trim())) ||
      (params.errorMessage === "Can't find variable: currentInset" &&
        X_IOS_INSET_INIT_STACK.test(params.stack.trim())))
  ) {
    return true;
  }
  if (params.attributed.errorSource !== "injected-global") {
    return false;
  }
  // Mobile in-app WebViews (HiBrowser/UWS, WKWebView hosts) evaluate injected
  // scripts referencing WebViewJavascriptBridge before the native bridge is
  // attached. Keep any error that touches an app/script/extension frame.
  if (
    params.errorName === "ReferenceError" &&
    params.attributed.injectedGlobal === "WebViewJavascriptBridge" &&
    isHostInjectedAnonymousExceptionStack(params.stack, params.documentUrls)
  ) {
    return true;
  }
  // X for iOS injects a WKUserScript (`updateGapFiller`/`updateFooterPositions`
  // from `@user-script:...`) that references `CONFIG` (prod OL4I_ri5_w5e_FM4).
  // `error-source.ts` only sets `X_IOS_CONFIG_INJECTOR` when the exact 3-line
  // WebKit user-script stack and Twitter for iPhone UA are proven.
  if (
    params.errorName === "ReferenceError" &&
    params.attributed.injectedGlobal === "CONFIG" &&
    params.attributed.injectedBy === X_IOS_CONFIG_INJECTOR &&
    isDocumentOnlyWebKitInjectedStack(params.stack, params.documentUrls)
  ) {
    return true;
  }
  // Brave for iOS calls the DarkReader API from its Night Mode script.
  // Its document-only missing-global exception has no application frame.
  if (
    params.errorName === "ReferenceError" &&
    params.errorMessage === "Can't find variable: DarkReader" &&
    params.attributed.injectedGlobal === "DarkReader" &&
    typeof params.userAgent === "string" &&
    /\b(?:iPhone|iPad|iPod)\b.*\bAppleWebKit\/.*\bBrave\b/i.test(
      params.userAgent,
    ) &&
    params.stack?.trim().startsWith("global code@") &&
    isHostInjectedAnonymousExceptionStack(params.stack, params.documentUrls)
  ) {
    return true;
  }
  // Brave for iOS injects WKUserScripts reading `window.__firefox__.<helper>`
  // (e.g. `reader`, `refresh_youtube_quality_<nonce>`) on back/forward and
  // initial navigations (prod _gwY5d082o2dCh37, 184x). Require Brave for iOS
  // attribution and a document-only WebKit stack so any app-bundle or
  // extension frame stays an error.
  if (
    (params.errorName === "TypeError" ||
      params.errorName === "ReferenceError") &&
    params.attributed.injectedGlobal === "__firefox__" &&
    (params.attributed.injectedBy === BRAVE_IOS_READER_INJECTOR ||
      params.attributed.injectedBy ===
        "Brave for iOS (Firefox-compatible reader global)") &&
    typeof params.errorMessage === "string" &&
    (BRAVE_IOS_FIREFOX_GLOBAL_EVAL.test(params.errorMessage) ||
      params.errorMessage === "Can't find variable: __firefox__") &&
    isDocumentOnlyWebKitInjectedStack(params.stack, params.documentUrls)
  ) {
    return true;
  }
  // Friendly Social Browser for iOS evaluates its media script against
  // `window.__<n>_Friendly` before the host attached it (prod
  // OEpaJOpmfZc7_xsf). Only the exact read with document-only WebKit frames
  // counts; any bundle frame stays an error.
  if (
    params.errorName === "TypeError" &&
    params.attributed.injectedGlobal === FRIENDLY_IOS_INJECTED_GLOBAL &&
    typeof params.errorMessage === "string" &&
    FRIENDLY_IOS_GLOBAL_EVAL.test(params.errorMessage) &&
    isDocumentOnlyWebKitInjectedStack(params.stack, params.documentUrls)
  ) {
    return true;
  }
  // X for iOS also injects `sendScrollEvent` calling
  // `window.webkit.messageHandlers.scrollEventHandler.postMessage` after the
  // bridge detaches (prod -by4LTMNgIR-BBBf). Require document-only WebKit
  // frames and Twitter for iPhone UA so any app-bundle frame stays an error.
  return (
    params.errorName === "TypeError" &&
    params.attributed.injectedGlobal === "webkit.messageHandlers" &&
    typeof params.errorMessage === "string" &&
    WEBKIT_MESSAGE_HANDLER_POST.test(params.errorMessage) &&
    typeof params.userAgent === "string" &&
    /\bTwitter for iPhone\//i.test(params.userAgent) &&
    isDocumentOnlyWebKitInjectedStack(params.stack, params.documentUrls)
  );
}

/**
 * Browser page translation (Chrome translate, Google Translate) walks the DOM
 * with mutually recursive injected functions and overflows the stack on deep
 * pages. Prod 2026-12-09 14:31-14:32, four reports from one translated iPhone
 * tab: RangeError, 64 frames, all in the document (inline injected script),
 * zero frames in our bundles, period-2 repetition, pageTranslated + <font>
 * wrappers. A stack with any bundle/extension frame is never matched.
 */
export function isBrowserTranslatorRecursionException(params: {
  isTrusted: boolean;
  errorName: string;
  errorMessage: string;
  stack: string | undefined;
  translatedClass: boolean;
  extensionMarkers: string;
}): boolean {
  if (
    !params.isTrusted ||
    params.errorName !== "RangeError" ||
    !params.errorMessage.startsWith("Maximum call stack size exceeded") ||
    !(
      params.translatedClass ||
      params.extensionMarkers.includes("googleTranslateFrame")
    )
  ) {
    return false;
  }
  const evidence = browserStackEvidence(params.stack);
  return (
    evidence.applicationFrames === 0 &&
    evidence.extensionFrames === 0 &&
    evidence.otherFrames > 0 &&
    evidence.longestRepeatedFrame >= 10
  );
}

/**
 * React text-mismatch hydration errors (#418 text differs, #423 recoverable,
 * #425 text content) on a page the browser already translated: the translator
 * rewrites text nodes into <font> wrappers before React hydrates (prod
 * 2026-12-09: 5 of 5 #418 groups from two translated mobile tabs had
 * pageTranslated + wrappers; the 3 untranslated ones stay errors).
 */
/**
 * Page translators that rewrite text nodes in place without Chrome's
 * `translated-ltr` class or `<font>` wrappers. Prod 2026-12-11: 3 #418 groups
 * from one zh-TW Edge tab on /en-GLOBAL/threads/private/new carried
 * `msTranslator` (`_msttexthash`); the locate rows showed every chat space
 * label rewritten from 6-10 English characters to 2.
 */
const PAGE_TRANSLATOR_MARKERS: readonly string[] = [
  "googleTranslateFrame",
  "msTranslator",
  "yandexTranslate",
  "immersiveTranslate",
  "quarkTranslate",
];

/**
 * A browser page translator (Chrome/Google, Edge, Yandex, Immersive) is
 * rewriting this page: its class, `<font>` wrappers or node markers are
 * present, or `<html lang>` names another language than the path locale.
 */
/**
 * Next.js App Router encodes server `redirect()` calls inside a streamed RSC
 * response as a Flight error (`Minified React error #441`) whose own `digest`
 * is `NEXT_REDIRECT;<replace|push>;<destination>;<3xx>;` (prod
 * `8681kHU8rSGuFG-p`: signed-in customer on `/user/signup` redirected home).
 * Return only the safe method and status code — never the destination path.
 */
export function parseNextRedirectFlightError(
  error: Error,
): { redirectType: "replace" | "push"; redirectStatus: number } | null {
  if (
    !error.message.startsWith("Minified React error #441;") ||
    !("digest" in error) ||
    !Object.hasOwn(error, "digest")
  ) {
    return null;
  }
  const digest = error.digest;
  if (typeof digest !== "string") {
    return null;
  }
  const parts = digest.split(";");
  const errorCode = parts[0];
  const type = parts[1];
  const status = parts.at(-2);
  const trailing = parts.at(-1);
  if (
    errorCode !== "NEXT_REDIRECT" ||
    (type !== "replace" && type !== "push") ||
    trailing !== "" ||
    parts.length < 5
  ) {
    return null;
  }
  const statusCode = Number(status);
  if (
    statusCode !== 301 &&
    statusCode !== 302 &&
    statusCode !== 303 &&
    statusCode !== 307 &&
    statusCode !== 308
  ) {
    return null;
  }
  return { redirectType: type, redirectStatus: statusCode };
}

export function isBrowserTranslatedPage(params: {
  translatedClass: boolean;
  fontWrapperCount: number;
  extensionMarkers: string;
  /** Current `<html lang>`. */
  htmlLang?: string | null;
  /** Current page path; its locale segment names the rendered language. */
  pathname?: string | null;
}): boolean {
  const markers = params.extensionMarkers.split(",");
  return (
    params.translatedClass ||
    params.fontWrapperCount > 0 ||
    PAGE_TRANSLATOR_MARKERS.some((marker) => markers.includes(marker)) ||
    isHtmlLangRewritten(params.htmlLang ?? null, params.pathname ?? null)
  );
}

export function isTranslatedPageHydrationMismatch(params: {
  errorMessage: string;
  translatedClass: boolean;
  fontWrapperCount: number;
  extensionMarkers: string;
  /** Current `<html lang>`. */
  htmlLang?: string | null;
  /** Current page path; its locale segment names the rendered language. */
  pathname?: string | null;
  /** True when a native translator rewrote Latin UI chrome labels in place. */
  inPlaceScriptTranslated?: boolean;
  /** `navigator.language`: the language the visitor's browser translates into. */
  browserLanguage?: string | null;
}): boolean {
  return (
    /^Minified React error #(?:418|423|425)\b/.test(params.errorMessage) &&
    (isBrowserTranslatedPage(params) ||
      params.inPlaceScriptTranslated === true ||
      isForeignBrowserLanguage(params.browserLanguage, params.pathname))
  );
}

/**
 * The visitor's browser language differs from the language the page was
 * rendered in. Built-in translators (VivoBrowser, Yandex, iOS Safari, HarmonyOS
 * browser, MQQBrowser) then rewrite or remove text nodes without a class, font
 * wrapper or lang marker. Prod 2026-12-12..14: every hydration #418 group but
 * two came from a browser language other than the page's, and a zh-CN Chromium
 * on the same English page hydrates without any mismatch (checked locally).
 */
export function isForeignBrowserLanguage(
  browserLanguage: string | null | undefined,
  pathname: string | null | undefined,
): boolean {
  const pageLanguage = /^\/([a-z]{2,3})-[A-Za-z]+(?:\/|$)/.exec(
    pathname ?? "",
  )?.[1];
  const visitorLanguage = /^([a-z]{2,3})(?:-|_|$)/i
    .exec(browserLanguage?.trim() ?? "")?.[1]
    ?.toLowerCase();
  return (
    pageLanguage !== undefined &&
    visitorLanguage !== undefined &&
    visitorLanguage !== pageLanguage
  );
}

/**
 * The server renders `<html lang>` from the path's locale (en-GLOBAL -> en,
 * de-DE -> de-DE), so a different language means a translator rewrote the
 * page in place. Yandex Browser's built-in translator leaves no class, font
 * wrapper or attribute marker: prod 2026-12-09..11 (f3c7ed36, 1721d1c0 and 12
 * more rows, one YaBrowser Android tab) had every chat nav label server-only
 * while the dom-guard rows of the same tab read html lang "ru" on en-GLOBAL.
 */
export function isHtmlLangRewritten(
  htmlLang: string | null,
  pathname: string | null,
): boolean {
  const pageLanguage = /^\/([a-z]{2,3})-[A-Za-z]+(?:\/|$)/.exec(
    pathname ?? "",
  )?.[1];
  const documentLanguage = /^([a-z]{2,3})(?:-|$)/i
    .exec(htmlLang?.trim() ?? "")?.[1]
    ?.toLowerCase();
  return (
    pageLanguage !== undefined &&
    documentLanguage !== undefined &&
    documentLanguage !== pageLanguage
  );
}

/**
 * Rejections raised by the translator's injected script (Chrome for iOS):
 * the page is translated and every stack frame is an inline document frame,
 * none in our bundles or an extension (prod 2026-12-09 AP92xXZw, nvzc3544:
 * non-Error reason {message: "Na", line, column, sourceURL, stack}, hidden
 * translated iPhone tab, 3 document frames). A frame in a bundle or extension
 * is never matched.
 */
export function isTranslatorInjectedRejection(params: {
  stack: string | undefined;
  translatedClass: boolean;
  fontWrapperCount: number;
  /** The rejection summary (`Error: Ma`, ...). */
  summary?: string;
}): boolean {
  if (!params.translatedClass && params.fontWrapperCount === 0) {
    return false;
  }
  // The Google app for iOS reports the translate element's frames without a
  // location: no document frame to count, but its fixed code and shape.
  if (
    params.summary !== undefined &&
    isGoogleTranslateShortRejection(params.summary, params.stack ?? "")
  ) {
    return true;
  }
  const evidence = browserStackEvidence(params.stack);
  return (
    evidence.applicationFrames === 0 &&
    evidence.extensionFrames === 0 &&
    evidence.otherFrames > 0
  );
}

export function isIosBraveOpaqueScriptError(params: {
  isTrusted: boolean;
  message: string;
  filename: string;
  lineno: number;
  colno: number;
  hasErrorObject: boolean;
  errorSource: ErrorSourceResult["errorSource"];
  opaqueDiag: Pick<
    OpaqueCrossOriginDiagnostics,
    | "opaqueErrorHint"
    | "crossOriginScripts"
    | "crossOriginScriptsWithoutCors"
    | "crossOriginIframes"
    | "isEmbeddedDocument"
  > | null;
  opaqueScriptTiming: Pick<
    OpaqueScriptTiming,
    "crossOriginScript" | "nonHttpScript"
  > | null;
  scriptElementLoads: readonly { kind: ScriptElementLoad["kind"] }[];
  executingScript: ReturnType<typeof executingScriptEvidence>;
}): boolean {
  // Brave for iOS injects native WKUserScript helpers (Shields, Wallet,
  // Playlist, Farbling) whose uncaught exceptions WebKit mutes to "Script
  // error." (filename "", line 0, col 0, error null). Same-origin app scripts
  // never mute under HTML Standard error sanitization; when zero cross-origin
  // scripts/iframes and no executing DOM <script> are present, the muted event
  // is provably from Brave's host injection.
  return (
    isHostInjectedOpaqueScriptError(params) &&
    (params.opaqueDiag?.opaqueErrorHint === "ios-brave-webkit" ||
      params.opaqueDiag?.opaqueErrorHint === "ios-opera-webkit")
  );
}

/**
 * A muted "Script error." on a page that provably runs no cross-origin
 * script: no cross-origin <script> or iframe, none in resource timing, no
 * executing DOM script, only our own bundle loaded. Same-origin scripts are
 * never muted (HTML error sanitization), so the throwing script is one the
 * browser or an extension injected outside the DOM (prod 9719fca2, 41 rows
 * 11-30..12-11, latest VivoBrowser 31 on Android 16).
 */
export function isHostInjectedOpaqueScriptError(
  params: Parameters<typeof isIosBraveOpaqueScriptError>[0],
): boolean {
  return (
    params.isTrusted &&
    !params.hasErrorObject &&
    params.message === "Script error." &&
    !params.filename &&
    params.lineno === 0 &&
    params.colno === 0 &&
    params.errorSource === "opaque-cross-origin" &&
    params.opaqueDiag !== null &&
    params.opaqueDiag.crossOriginScripts === "" &&
    params.opaqueDiag.crossOriginScriptsWithoutCors === "" &&
    params.opaqueDiag.crossOriginIframes === "" &&
    !params.opaqueDiag.isEmbeddedDocument &&
    params.opaqueScriptTiming?.crossOriginScript === null &&
    params.opaqueScriptTiming?.nonHttpScript === null &&
    params.executingScript === null &&
    params.scriptElementLoads.every(
      (load) =>
        load.kind === "application-bundle" || load.kind === "same-origin",
    )
  );
}

const GOOGLE_TRANSLATE_SCRIPT_ORIGINS: ReadonlySet<string> = new Set([
  "https://translate.google.com",
  "https://translate.googleapis.com",
]);

function areAllGoogleTranslateOrigins(origins: string): boolean {
  const parts = origins
    .split(",")
    .map((entry) => entry.trim().replace(/\/+$/, ""))
    .filter((entry) => entry.length > 0);
  return (
    parts.length > 0 &&
    parts.every((entry) => GOOGLE_TRANSLATE_SCRIPT_ORIGINS.has(entry))
  );
}

/**
 * Google Translate injects `<script src="https://translate.google.com/...">`
 * and `<script src="https://translate.googleapis.com/...">` without
 * `crossorigin`, plus `<font style="vertical-align: inherit">` wrappers.
 * When those injected scripts throw, browsers mute them to `"Script error."`
 * (prod `dakEG_-nzvpXye-m`). Match when every cross-origin script on the page
 * is Google Translate, no cross-origin iframe exists and no DOM script is
 * executing. Our own scripts are same-origin and are never muted (HTML error
 * sanitization), so the throwing script is Google's or one the browser injected
 * outside the DOM: neither is ours. Same-origin non-CORS scripts (our own
 * chunks) and the translated-DOM markers are no part of the condition: the
 * 2026-12-14 Chrome 114 row failed 1.7 s into the page, before any text was
 * translated, with one late chunk of our own on the page.
 */
export function isGoogleTranslateOpaqueScriptError(
  params: Omit<
    Parameters<typeof isIosBraveOpaqueScriptError>[0],
    "opaqueDiag"
  > & {
    opaqueDiag:
      | (NonNullable<
          Parameters<typeof isIosBraveOpaqueScriptError>[0]["opaqueDiag"]
        > & {
          sameOriginScriptsWithoutCors: number;
        })
      | null;
    translatedClass: boolean;
    fontWrapperCount: number;
    extensionMarkers: string;
  },
): boolean {
  return (
    params.isTrusted &&
    !params.hasErrorObject &&
    params.message === "Script error." &&
    !params.filename &&
    params.lineno === 0 &&
    params.colno === 0 &&
    params.errorSource === "opaque-cross-origin" &&
    params.opaqueDiag !== null &&
    params.opaqueDiag.crossOriginIframes === "" &&
    !params.opaqueDiag.isEmbeddedDocument &&
    params.executingScript === null &&
    areAllGoogleTranslateOrigins(params.opaqueDiag.crossOriginScripts) &&
    areAllGoogleTranslateOrigins(
      params.opaqueDiag.crossOriginScriptsWithoutCors,
    )
  );
}

const MQQ_INJECTED_ORIGIN = /^https:\/\/[a-z0-9.-]+\.qq\.com$/i;
const ANDROID_WEBVIEW_ASSET_LOADER_ORIGIN =
  "https://appassets.androidplatform.net";

/**
 * QQ Mobile Browser (`MQQBrowser/...`) injects classic cross-origin helper
 * scripts from `*.qq.com` (e.g. `https://bak.res.qq.com/`, prod
 * `dakEG_-nzvpXye-m` at `02:57:49 UTC`) without `crossorigin`. When
 * `document.currentScript` directly identifies that `*.qq.com` script as the
 * executing source of a muted `"Script error."` on MQQBrowser, count it as a
 * browser-injected exception while keeping every other origin at error level.
 */
export function isMqqBrowserInjectedOpaqueScriptError(
  params: Omit<
    Parameters<typeof isIosBraveOpaqueScriptError>[0],
    "opaqueDiag"
  > & {
    opaqueDiag:
      | (NonNullable<
          Parameters<typeof isIosBraveOpaqueScriptError>[0]["opaqueDiag"]
        > & {
          sameOriginScriptsWithoutCors: number;
        })
      | null;
    userAgent: string;
  },
): boolean {
  const origin = params.executingScript?.origin?.replace(/\/+$/, "") ?? "";
  return (
    params.isTrusted &&
    !params.hasErrorObject &&
    params.message === "Script error." &&
    !params.filename &&
    params.lineno === 0 &&
    params.colno === 0 &&
    params.errorSource === "opaque-cross-origin" &&
    /\bMQQBrowser\//i.test(params.userAgent) &&
    params.opaqueDiag !== null &&
    params.opaqueDiag.sameOriginScriptsWithoutCors === 0 &&
    params.executingScript?.kind === "cross-origin" &&
    params.executingScript.cors === "unset" &&
    MQQ_INJECTED_ORIGIN.test(origin)
  );
}

/**
 * AndroidX WebViewAssetLoader serves local host-app APK assets on the reserved
 * `https://appassets.androidplatform.net` origin. Host apps on Android WebView
 * (`; wv)`) inject classic no-CORS helper scripts from that origin (prod
 * `dakEG_-nzvpXye-m` at `03:49:50 UTC`); our site never loads scripts from
 * `appassets.androidplatform.net`. When `document.currentScript` directly
 * identifies that cross-origin script as the executing source of a muted
 * `"Script error."` on an Android WebView, count it as a host-injected
 * exception while keeping every other origin at error level. The reserved
 * origin only resolves inside an Android WebView, so it names the platform
 * itself: some host apps scramble the word in their user agent
 * ("Linux; diordnA 16; ...; wv)", 2026-12-26).
 */
export function isAndroidWebViewAssetLoaderOpaqueScriptError(params: {
  isTrusted: boolean;
  hasErrorObject: boolean;
  message: string;
  filename: string;
  lineno: number;
  colno: number;
  errorSource: string;
  executingScript: {
    kind: string;
    cors: string;
    origin: string | null;
    applicationAsset: string | null;
  } | null;
  userAgent: string;
}): boolean {
  const origin = params.executingScript?.origin?.replace(/\/+$/, "") ?? "";
  return (
    params.isTrusted &&
    !params.hasErrorObject &&
    params.message === "Script error." &&
    !params.filename &&
    params.lineno === 0 &&
    params.colno === 0 &&
    params.errorSource === "opaque-cross-origin" &&
    /;\s*wv\)/i.test(params.userAgent) &&
    params.executingScript?.kind === "cross-origin" &&
    params.executingScript.cors === "unset" &&
    params.executingScript.applicationAsset === null &&
    origin === ANDROID_WEBVIEW_ASSET_LOADER_ORIGIN
  );
}

/**
 * Google Translate for Chrome iOS threw inside its own injected script (its
 * startup, a rejected promise, or a recursion overflow between two of its
 * functions). The attribution already requires the Google Translate frame, a
 * non-application script and its exact message/stack shapes; no frame is ours,
 * and the DOM mutation guard keeps React's own removals and insertions safe
 * on a page the translator rewrote. The failure is counted by kind and
 * recorded with the translator named.
 */
export function recordChromeIosTranslatorFailure(
  logger: EndpointLogger,
  source: "window.onerror" | "unhandledrejection",
  attributed: ErrorSourceResult,
): boolean {
  const kind = attributed.chromeIosTranslationFailure;
  if (!kind) {
    return false;
  }
  logger.info(
    kind === "recursion"
      ? OperationalOutcome.TRANSLATOR_RECURSION_EXCEPTION
      : OperationalOutcome.TRANSLATOR_SCRIPT_REJECTION,
    {
      source,
      translator: "google-translate-chrome-ios",
      failureKind: kind,
      googleTranslateFrame: attributed.chromeIosGoogleTranslateFrame ?? null,
    },
  );
  return true;
}

/** Metadata fields + tagged message prefix for an attributed error. */
function sourceReport(
  prefix: string,
  message: string,
  source: ErrorSourceResult,
): { text: string; meta: Record<string, string | null> } {
  const tag = errorSourceTag(source);
  const scriptProxy = scriptProxyFromFrame(source.topFrameUrl);
  return {
    text: `${prefix}${tag ? ` ${tag}` : ""}: ${message}`,
    meta: {
      errorSource: source.errorSource,
      injectedGlobal: source.injectedGlobal,
      injectedBy: source.injectedBy,
      extensionScheme: source.extensionScheme,
      extensionName: source.extensionName,
      ...(source.injectedGlobal === "CONFIG" &&
      /\bTwitter for iPhone\//i.test(getUserAgent())
        ? { embeddedBrowser: "x-ios" }
        : {}),
      ...(scriptProxy ? { scriptProxy } : {}),
      ...(source.chromeIosTranslateHtmlRejected
        ? { chromeIosTranslationFailure: "translate-html-request" }
        : {}),
      ...(source.chromeIosTranslationFailure
        ? {
            chromeIosTranslationFailure: source.chromeIosTranslationFailure,
            chromeIosGoogleTranslateFrame:
              source.chromeIosGoogleTranslateFrame ?? null,
          }
        : {}),
      ...(source.chromeIosTranslatorMiss
        ? { chromeIosTranslatorMiss: source.chromeIosTranslatorMiss }
        : {}),
      ...(source.errorSource === "browser-extension"
        ? {
            extensionFailureKind: browserExtensionFailureKind(message),
            extensionUrlEvidence: source.extensionUrlEvidence,
          }
        : {}),
      topFrameUrl: describeUrl(source.topFrameUrl) ?? source.extensionOrigin,
    },
  };
}

/** URL scheme of an element source ("https:", "chrome-extension:", "data:", ...). */
function resourceScheme(raw: string | null): string | null {
  if (!raw) {
    return null;
  }
  try {
    return new URL(raw, getCurrentUrl()).protocol.slice(0, 32);
  } catch {
    return "unparseable";
  }
}

/** Short CSS-ish description of an element: tag#id.class1.class2 */
function describeElement(element: HTMLElement): string {
  const id = element.id ? `#${element.id}` : "";
  const classes =
    typeof element.className === "string" && element.className.trim()
      ? `.${element.className.trim().split(/\s+/).slice(0, 3).join(".")}`
      : "";
  const parent = element.parentElement;
  const parentTag = parent ? `${parent.tagName.toLowerCase()} > ` : "";
  return `${parentTag}${element.tagName.toLowerCase()}${id}${classes}`.slice(
    0,
    160,
  );
}

/**
 * React stamps DOM nodes it renders with a `__reactFiber$<id>` key. Next
 * can load its own build assets outside that tree, so check those separately.
 */
function isReactRendered(element: Element | null): boolean {
  if (!element) {
    return false;
  }
  return Object.keys(element).some((key) => key.startsWith("__reactFiber$"));
}

/** Up to three ancestors (tag#id.class), to place a foreign element. */
function ancestorChain(element: HTMLElement): string {
  const chain: string[] = [];
  let node = element.parentElement;
  while (node && chain.length < 3) {
    chain.push(describeElement(node).split(" > ").at(-1) ?? "");
    node = node.parentElement;
  }
  return chain.join(" < ");
}

/** Delay before re-checking a failed load the browser may have cancelled. */
const RESOURCE_RECHECK_MS = 2000;

// Keep the full URL in memory only. Cross-origin CSP events can expose only
// the origin, which cannot identify a particular failed image.
const imagePolicyBlocks: { url: string; at: number }[] = [];

function imagePolicyBlockAt(
  src: string | null,
  failedAt: number | null,
): { offsetMs: number } | null {
  if (!src || failedAt === null || !URL.canParse(src, getCurrentUrl())) {
    return null;
  }
  const url = new URL(src, getCurrentUrl());
  url.hash = "";
  const block = imagePolicyBlocks.findLast(
    (candidate) =>
      candidate.url === url.href &&
      Math.abs(candidate.at - failedAt) <= RESOURCE_RECHECK_MS,
  );
  return block ? { offsetMs: Math.round(block.at - failedAt) } : null;
}

export function isImageRetryAwaitingLoad(
  image: Pick<
    HTMLImageElement,
    "isConnected" | "complete" | "currentSrc" | "src"
  >,
  failedSrc: string | null,
): boolean {
  return (
    image.isConnected &&
    !image.complete &&
    (image.currentSrc || image.src) === failedSrc
  );
}

function isDecodedImageOf(
  image: HTMLImageElement,
  src: string | null,
): boolean {
  return (
    src !== null &&
    (image.currentSrc || image.src) === src &&
    image.complete &&
    image.naturalWidth > 0
  );
}

/**
 * React can replace a failed `<img>` with a new element for the same file
 * (prod W02o2NYy06N3aZDj: a chat attachment preview remounted when the new
 * thread got its id, the failed element left the DOM). The user then sees
 * the replacement, so its decode is the recovery signal.
 */
export function replacementImageDecoded(
  failed: HTMLImageElement,
  src: string | null,
): boolean {
  if (failed.isConnected || src === null) {
    return false;
  }
  const images = querySelector("html")?.querySelectorAll("img");
  if (!images) {
    return false;
  }
  for (const image of images) {
    if (image !== failed && isDecodedImageOf(image, src)) {
      return true;
    }
  }
  return false;
}

/**
 * A connected `<img>` for the same file that is still loading after the
 * failed element left the DOM: the user is looking at it, so its own load or
 * error settles the report, not a fixed recheck window.
 */
export function pendingReplacementImage(
  failed: HTMLImageElement,
  src: string,
): HTMLImageElement | null {
  if (failed.isConnected) {
    return null;
  }
  const images = querySelector("html")?.querySelectorAll("img");
  if (!images) {
    return null;
  }
  for (const image of images) {
    if (
      image !== failed &&
      image.isConnected &&
      (image.currentSrc || image.src) === src &&
      !image.complete
    ) {
      return image;
    }
  }
  return null;
}

/** Other images of the same file at the recheck, by state. */
export function sameSourceImages(
  failed: HTMLImageElement,
  src: string | null,
): { decoded: number; loading: number; broken: number } {
  const counts = { decoded: 0, loading: 0, broken: 0 };
  const images =
    src === null ? null : querySelector("html")?.querySelectorAll("img");
  if (!images) {
    return counts;
  }
  for (const image of images) {
    if (image === failed || (image.currentSrc || image.src) !== src) {
      continue;
    }
    if (!image.complete) {
      counts.loading++;
    } else if (image.naturalWidth > 0) {
      counts.decoded++;
    } else {
      counts.broken++;
    }
  }
  return counts;
}

/**
 * Whether a failed load succeeded later: an image that decoded, or a later
 * successful Resource Timing entry for the same URL.
 */
function resourceRecovered(
  target: HTMLElement,
  src: string | null,
  failedAt: number | null,
): boolean {
  // A reloaded player clears its error once the metadata arrived.
  if (
    target instanceof HTMLMediaElement &&
    target.error === null &&
    target.readyState >= HTMLMediaElement.HAVE_METADATA
  ) {
    return true;
  }
  if (target instanceof HTMLImageElement) {
    // A preload, fetch or a different image can transfer the same URL while
    // this element is still broken. Its own decode is the recovery signal.
    return (
      isDecodedImageOf(target, src) || replacementImageDecoded(target, src)
    );
  }
  if (!src || failedAt === null) {
    return false;
  }
  try {
    const absolute = new URL(src, getCurrentUrl()).href;
    return performance
      .getEntriesByName(absolute, "resource")
      .some(
        (entry) =>
          typeof PerformanceResourceTiming !== "undefined" &&
          entry instanceof PerformanceResourceTiming &&
          transferredResourceAfter(entry, failedAt),
      );
  } catch {
    return false;
  }
}

/** The original file behind a next/image URL (`/_next/image?url=...`). */
function nextImageSource(raw: string | null | undefined): string | null {
  if (!raw || !raw.includes("/_next/image")) {
    return null;
  }
  try {
    const inner = new URL(raw, getCurrentUrl()).searchParams.get("url");
    return inner ? describeUrl(inner) : null;
  } catch {
    return null;
  }
}

/**
 * A resource error interrupted by `pagehide` with no HTTP response (status 0,
 * never-sent, or no-request-start/unavailable timing) means the browser aborted
 * in-flight subresources because the user navigated away or closed the tab.
 */
export function isPagehideCancelledResource(details: {
  responseSource: string | null;
  responseStatus: number | null;
  resourceTimingPhase: string;
  encodedBodySize?: number | null;
  decodedBodySize?: number | null;
  nearbyAssetHttpErrors?: number | null;
}): boolean {
  return (
    details.responseSource === "never-sent" ||
    details.responseStatus === 0 ||
    (details.responseStatus === null &&
      (details.resourceTimingPhase === "no-request-start" ||
        details.resourceTimingPhase === "unavailable" ||
        details.resourceTimingPhase === "cross-origin-timing-hidden")) ||
    (details.responseStatus === 200 &&
      details.resourceTimingPhase === "response" &&
      details.encodedBodySize === 0 &&
      details.decodedBodySize === 0 &&
      (details.nearbyAssetHttpErrors ?? 0) === 0)
  );
}

/** Host of an absolute http(s) URL, null for a relative or malformed one. */
function externalHostOf(url: string | null): string | null {
  if (url === null || !/^https?:\/\//i.test(url)) {
    return null;
  }
  try {
    return new URL(url).host;
  } catch {
    return null;
  }
}

/**
 * True when a user-entered Studio preview `<img>` failed and rendered its
 * visible `role="alert"` fallback: cross-origin broken links, or same-origin
 * 404s (e.g. a deleted/mistyped URL pasted or reused in the input). Keeps
 * same-origin 5xx, auth, and transport failures at warning level.
 */
export function isHandledExternalImagePreviewFallback(details: {
  resource: string | null;
  resourceSourceKind?: string | null;
  responseStatus: number | null;
  hasVisibleFallback: boolean;
}): boolean {
  if (!details.hasVisibleFallback || details.resource === null) {
    return false;
  }
  if (!details.resource.startsWith("/") || details.responseStatus === 404) {
    return true;
  }
  // A user can paste a full same-origin page URL (e.g. `https://example.com/track`)
  // into a Studio media-URL preview input. The component renders its visible
  // alert fallback; keep API/storage/static asset paths and 5xx at warn level.
  return (
    details.resourceSourceKind === "absolute" &&
    !details.resource.startsWith("/api/") &&
    !details.resource.startsWith("/images/") &&
    !details.resource.startsWith("/_next/") &&
    (details.responseStatus === null || details.responseStatus < 500)
  );
}

/** A request the browser ends this fast with nothing on the wire never left it. */
const BLOCKED_BEFORE_REQUEST_MAX_MS = 50;

/**
 * Both the hotlinked badge and its self-hosted copy failed without a request:
 * the copy is same-origin (its status is visible) and ended with status 0, no
 * bytes and no protocol within milliseconds, like the external image. That is
 * the visitor's content blocker refusing badge images (prod 3A6zoOu_8NZ8t4sE
 * 12-18 14:35: LaunchNest badge 6 ms, copy /images/badges/launchnest-dark.svg
 * failed too; reproduced in Chromium with requests blocked by client: copy
 * entry status 0, transfer 0, 9 ms). A copy our edge failed to serve has a
 * status, bytes or a protocol, or takes network time, and stays a warning.
 * On a busy page the refusal of the copy can arrive late (12-26: badge 5 ms,
 * copy 120 ms): it still counts when the badge itself was refused at once and
 * our edge delivered the page's other assets around that time without errors.
 * A badge without a timing entry never started either (L2oIwuaIcj__qxJj).
 */
export function isExternalImageBlockedByClient(details: {
  tag: string;
  resourceOrigin: string | null;
  resourceFailureKind: string | null;
  durationMs: number | null;
  externalImageFallback: string;
  copy: FallbackCopyTransfer | null;
}): boolean {
  const { copy } = details;
  const badgeRefusedAtOnce =
    details.durationMs !== null &&
    details.durationMs <= BLOCKED_BEFORE_REQUEST_MAX_MS;
  return (
    details.tag === "img" &&
    details.resourceOrigin === "cross-origin" &&
    (details.resourceFailureKind === "opaque-or-no-response" ||
      details.resourceFailureKind === "no-resource-timing") &&
    (details.durationMs === null || badgeRefusedAtOnce) &&
    details.externalImageFallback === "fallback-image-load-failed" &&
    copy !== null &&
    copy.sameOrigin &&
    copy.entries > 0 &&
    copy.responseStatus === 0 &&
    copy.transferSize === 0 &&
    copy.decodedBodySize === 0 &&
    copy.nextHopProtocol === null &&
    copy.durationMs !== null &&
    (copy.durationMs <= BLOCKED_BEFORE_REQUEST_MAX_MS ||
      (badgeRefusedAtOnce &&
        (copy.nearbyAssetEdgeTransfers ?? 0) > 0 &&
        copy.nearbyAssetHttpErrors === 0))
  );
}

/**
 * A same-origin image whose retry the browser ended immediately with nothing on
 * the wire (`never-sent`, `no-request-start`, status 0, 0 bytes, no protocol)
 * while the same page loaded other assets from our edge with zero HTTP errors
 * (prod W02o2NYy06N3aZDj 2026-12-20 03:10Z: `/images/badges/launchnest-dark.svg`
 * retry failed in 1 ms with 52 nearby edge transfers and 0 HTTP errors).
 * A missing file or edge failure always has a status, protocol, or network time
 * and stays a warning.
 */
export function isSameOriginImageBlockedByClient(details: {
  tag: string;
  resourceOrigin: string | null;
  online: boolean;
  visibilityAtFailure: DocumentVisibilityState | null;
  retryOutcome: "load" | "error" | "unobserved" | null;
  retryElapsedMs: number | null;
  retryTransfer: {
    responseSource: string | null;
    responseStatus: number | null;
    transferSize: number | null;
    decodedBodySize: number | null;
    nextHopProtocol: string | null;
    durationMs: number | null;
    resourceTimingPhase: string;
    nearbyAssetEdgeTransfers?: number | null;
    nearbyAssetHttpErrors?: number | null;
  } | null;
}): boolean {
  const { retryTransfer } = details;
  return (
    details.tag === "img" &&
    details.resourceOrigin === "same-origin" &&
    details.online &&
    details.visibilityAtFailure === "visible" &&
    details.retryOutcome === "error" &&
    details.retryElapsedMs !== null &&
    details.retryElapsedMs <= BLOCKED_BEFORE_REQUEST_MAX_MS &&
    retryTransfer !== null &&
    retryTransfer.responseSource === "never-sent" &&
    retryTransfer.responseStatus === 0 &&
    retryTransfer.transferSize === 0 &&
    retryTransfer.decodedBodySize === 0 &&
    retryTransfer.nextHopProtocol === null &&
    retryTransfer.resourceTimingPhase === "no-request-start" &&
    retryTransfer.durationMs !== null &&
    retryTransfer.durationMs <= BLOCKED_BEFORE_REQUEST_MAX_MS &&
    (retryTransfer.nearbyAssetEdgeTransfers ?? 0) > 0 &&
    (retryTransfer.nearbyAssetHttpErrors ?? 0) === 0
  );
}

/**
 * A third-party badge failed while the tab was hidden and its self-hosted copy
 * got no answer either: same-origin, status 0, no bytes, no protocol. A hidden
 * Android tab has its network cut (prod 3A6zoOu_8NZ8t4sE 12-19: LaunchNest
 * hotlink 20 s, copy 4.9 s, both while hidden; recheck still hidden). Browsers
 * never retry a failed `<img>`, so the listener loads the copy once more when
 * the tab is visible and online and reports that outcome. A copy our edge
 * answered (status, bytes or protocol) or a visible failure is reported as is.
 */
export function isHiddenUnansweredExternalImageCopy(details: {
  tag: string;
  resourceOrigin: string | null;
  visibilityAtFailure: DocumentVisibilityState | null;
  externalImageFallback: string;
  copy: FallbackCopyTransfer | null;
}): boolean {
  const { copy } = details;
  return (
    details.tag === "img" &&
    details.resourceOrigin === "cross-origin" &&
    details.visibilityAtFailure === "hidden" &&
    details.externalImageFallback === "fallback-image-load-failed" &&
    copy !== null &&
    copy.sameOrigin &&
    copy.entries > 0 &&
    copy.responseStatus === 0 &&
    copy.transferSize === 0 &&
    copy.decodedBodySize === 0 &&
    copy.nextHopProtocol === null
  );
}

/**
 * Headless crawlers and text-to-speech readers (Google-Read-Aloud, HubSpot
 * Crawler) execute page scripts cleanly while suppressing `<img>` downloads
 * before request start. Count those skipped image fetches only when the page
 * loaded other assets cleanly from our edge with zero HTTP errors.
 */
export function isCrawlerSkippedImageResource(details: {
  tag: string;
  browserAutomation: string | null;
  responseSource: string | null;
  responseStatus: number | null;
  resourceTimingPhase: string;
  nearbyAssetResponses?: number | null;
  nearbyAssetHttpErrors?: number | null;
}): boolean {
  return (
    details.tag === "img" &&
    details.browserAutomation !== null &&
    details.responseSource === "never-sent" &&
    details.responseStatus === 0 &&
    details.resourceTimingPhase === "no-request-start" &&
    (details.nearbyAssetResponses ?? 0) > 0 &&
    (details.nearbyAssetHttpErrors ?? 0) === 0
  );
}

/**
 * A same-origin asset answered 429 by a proxy in the visitor's own network,
 * not by us: everything our edge answers carries the vibe-edge Server-Timing
 * (node and request id), and the browser exposes it for same-origin loads.
 * Prod 2026-12-11 11:09 (qZ_oM_o5, awNADNEF and 8 more): an `envoy` proxy
 * rate-limited every footer badge of one tab; its API calls got the same
 * empty 429 with `server: envoy`.
 */
export function isForeignProxyRateLimitedResource(details: {
  resourceOrigin: string | null;
  responseStatus: number | null;
  resourceTimingPhase: string;
  edgeTimingNode: string | null;
  edgeRequestId: string | null;
  proxyTimingStage: string | null;
}): boolean {
  return (
    details.resourceOrigin === "same-origin" &&
    details.responseStatus === 429 &&
    details.resourceTimingPhase === "response" &&
    details.edgeTimingNode === null &&
    details.edgeRequestId === null &&
    details.proxyTimingStage === null
  );
}

/**
 * Browser extensions and ad blockers (e.g. Adblock 360 injecting
 * `filtering.adblock360.com/config/...` into `<head>`, or an extension
 * injecting `<link rel="stylesheet" href="chrome-extension://...">`, prod
 * `1rX3uRnia1rh14_t`) insert foreign elements that our app never creates.
 * Count their failed loads separately while keeping every same-origin,
 * React-rendered, application-bundle, or HTTP(S) `<link>` failure at warning
 * (only Google Translate's own stylesheet is counted, by its exact URL).
 */
/**
 * What names the code that injected a foreign `<link>` (prod
 * 1rX3uRnia1rh14_t 12-19: a fonts.googleapis.com stylesheet nobody on our
 * side renders failed on Edge with no resource timing, and the row could not
 * say which extension or translator added it). Only markup, never the page
 * text: id, class names, attribute names, query parameter names and, for
 * Google Fonts, the requested families.
 */
export function foreignLinkMarkers(link: {
  id: string;
  className: string;
  href: string;
  getAttributeNames: () => string[];
}): Record<string, string | null> {
  let queryKeys: string | null = null;
  let fontFamilies: string | null = null;
  try {
    const url = new URL(link.href);
    queryKeys = [...new Set(url.searchParams.keys())].join(",") || null;
    if (url.hostname === "fonts.googleapis.com") {
      fontFamilies =
        url.searchParams
          .getAll("family")
          .map((family) => family.split(":")[0])
          .join("|")
          .slice(0, 200) || null;
    }
  } catch {
    // No parsable href: the markup names are still evidence.
  }
  return {
    id: link.id.slice(0, 80) || null,
    className: link.className.slice(0, 120) || null,
    attributes:
      link
        .getAttributeNames()
        .filter((name) => name !== "href" && name !== "rel")
        .join(",")
        .slice(0, 200) || null,
    queryKeys,
    fontFamilies,
  };
}

export function isForeignCrossOriginScriptResource(details: {
  tag: string;
  applicationBundle: boolean;
  foreignElement: boolean;
  resourceOrigin: string | null;
  resourceExtensionOrigin: string | null;
  resourceScheme?: string | null;
}): boolean {
  return (
    !details.applicationBundle &&
    details.foreignElement &&
    ((details.tag === "script" &&
      (details.resourceOrigin === "cross-origin" ||
        details.resourceExtensionOrigin !== null)) ||
      (details.tag === "link" &&
        (details.resourceExtensionOrigin !== null ||
          details.resourceScheme === "chrome:")))
  );
}

/**
 * A same-origin application asset answered 502/503/504 without our edge
 * request id. Every response from our edges carries one (prod 503s do), so
 * this gateway answer came from something between the visitor and us (prod
 * X3Ngqu5X_Q80Uibb: en-IN, http/1.1, 504 after 14.8 s while neither Caddy
 * node logged a 504). Stays an error; only the message names the origin so
 * it is not read as ours.
 */
export function isGatewayOutsideOurEdges(details: {
  applicationBundle: boolean;
  resourceOrigin: string | null;
  responseStatus: number | null;
  edgeRequestId: string | null;
  responseSource: string | null;
}): boolean {
  return (
    details.applicationBundle &&
    details.resourceOrigin === "same-origin" &&
    (details.responseStatus === 502 ||
      details.responseStatus === 503 ||
      details.responseStatus === 504) &&
    details.edgeRequestId === null &&
    details.responseSource === null
  );
}

/** HTMLMediaElement MEDIA_ERR_SRC_NOT_SUPPORTED. */
const MEDIA_SRC_NOT_SUPPORTED = 4;
/** HTMLMediaElement NETWORK_NO_SOURCE. */
const MEDIA_NETWORK_NO_SOURCE = 3;

/**
 * A local file the user picked (blob:) that this browser cannot decode
 * (e.g. QuickTime/HEVC in Chrome, prod 8M0Ot9FqoVLfyKXl), on one of our media
 * elements that swaps to the file row on that error. No server load failed.
 * Every network-sourced media failure keeps the warning.
 */
export function isHandledLocalMediaFormatFailure(details: {
  tag: string;
  resourceScheme: string | null;
  mediaErrorCode: number | null;
  formatFallback: boolean;
}): boolean {
  return (
    (details.tag === "video" || details.tag === "audio") &&
    details.formatFallback &&
    details.resourceScheme === "blob:" &&
    details.mediaErrorCode === MEDIA_SRC_NOT_SUPPORTED
  );
}

/**
 * An `<img>` our app never rendered (not React-created, not a bundle asset)
 * with an empty or missing src: the browser resolves it to the page URL and
 * fires error without sending a request. The element belongs to whatever
 * injected it (prod p60Y8g 2026-12-08: an extension's `div.ap-sbi >
 * img.ap-sbi-img-thumb` sidebar thumb). Any image with a real source, or one
 * React rendered, keeps the warning.
 */
export function isForeignSourcelessImage(details: {
  tag: string;
  applicationBundle: boolean;
  foreignElement: boolean;
  resourceSourceKind: string;
}): boolean {
  return (
    details.tag === "img" &&
    !details.applicationBundle &&
    details.foreignElement &&
    (details.resourceSourceKind === "empty" ||
      details.resourceSourceKind === "missing")
  );
}

/**
 * An `<audio>` or `<video>` our app never rendered (not React-created, not a
 * bundle asset) with an empty or missing src, no selected `<source>` child,
 * NETWORK_NO_SOURCE (3), MEDIA_ERR_SRC_NOT_SUPPORTED (4), and zero network
 * requests (prod Fa0WS7-2tahAki-N 2026-12-15: an extension's
 * `body > audio.audio-for-speech` with `src=""`). Any React-rendered media
 * element or any media element with a real source or network transfer keeps
 * the warning.
 */
export function isForeignSourcelessMedia(details: {
  tag: string;
  applicationBundle: boolean;
  foreignElement: boolean;
  resourceSourceKind: string;
  mediaSelectedSource: boolean | null;
  mediaNetworkState: number | null;
  mediaErrorCode: number | null;
  resourceTimingCandidateCount: number | null;
}): boolean {
  return (
    (details.tag === "audio" || details.tag === "video") &&
    !details.applicationBundle &&
    details.foreignElement &&
    (details.resourceSourceKind === "empty" ||
      details.resourceSourceKind === "missing") &&
    details.mediaSelectedSource === false &&
    details.mediaNetworkState === MEDIA_NETWORK_NO_SOURCE &&
    details.mediaErrorCode === MEDIA_SRC_NOT_SUPPORTED &&
    details.resourceTimingCandidateCount === 0
  );
}

/**
 * A same-origin image whose request got no answer at all while the tab was
 * hidden: the browser or the device cut the network for the background page
 * (prod 2026-12-10 OFwxBf: an Android Chrome tab, hidden, every footer badge
 * failed after 52 s with request never sent and five other assets also at
 * status 0). Browsers never retry a failed `<img>`, so the page would show
 * broken images once the user returns. The listener loads it once more when
 * the tab is visible again and reports the outcome of that retry.
 */
export function isHiddenUnansweredSameOriginImage(details: {
  tag: string;
  visibilityAtFailure: DocumentVisibilityState | null;
  resourceOrigin: string | null;
  responseSource: string | null;
  responseStatus: number | null;
}): boolean {
  return (
    details.tag === "img" &&
    details.visibilityAtFailure === "hidden" &&
    details.resourceOrigin === "same-origin" &&
    (details.responseSource === "never-sent" ||
      details.responseSource === null) &&
    (details.responseStatus === 0 || details.responseStatus === null)
  );
}

/**
 * Mobile browsers (e.g. Android Chrome) can abort a slow same-origin image
 * body mid-transfer when the tab goes hidden, firing `<img>` error after HTTP
 * 200 from our edge even though the asset and page are healthy (prod
 * `q-kQTvQms1zSwVHO`). Defer rechecking until the tab returns visible so
 * components like `ImageLogo` can retry cleanly; keep visible failures,
 * non-200 HTTP errors, and unrecovered visible retries at warning level.
 * Hidden Android WebViews (TwitterAndroid, prod `_RNqESdwchrd2WRK`: a footer
 * badge SVG, full 8 KB body from our edge, page unloaded while still hidden)
 * publish no content type in Resource Timing; an unknown type counts as image.
 */
export function isHiddenAbortedEdgeImage(details: {
  tag: string;
  visibilityAtFailure: DocumentVisibilityState | null;
  resourceOrigin: string | null;
  responseSource: string | null;
  responseStatus: number | null;
  responseMediaType: string | null;
  nearbyAssetEdgeTransfers?: number | null;
  nearbyAssetResponses?: number | null;
  nearbyAssetHttpErrors?: number | null;
  durationMs?: number | null;
}): boolean {
  return (
    details.tag === "img" &&
    details.visibilityAtFailure === "hidden" &&
    details.resourceOrigin === "same-origin" &&
    details.responseSource === "edge" &&
    details.responseStatus === 200 &&
    (details.responseMediaType === "image" ||
      details.responseMediaType === null) &&
    ((details.nearbyAssetEdgeTransfers ?? 0) > 0 ||
      (details.nearbyAssetResponses === 0 &&
        (details.durationMs ?? 0) >= 15_000)) &&
    details.nearbyAssetHttpErrors === 0
  );
}

/** The browser ended the retry at once, without a request of its own. */
export function chunkRetryRefused(
  retry: Pick<ChunkRetryRecord, "retryStartedAt" | "retryFailure"> | null,
): boolean {
  const failure = retry?.retryFailure ?? null;
  return (
    failure !== null &&
    typeof retry?.retryStartedAt === "number" &&
    failure.failKind === "error" &&
    failure.resourceFailureKind === "no-resource-timing" &&
    failure.failedAt - retry.retryStartedAt < REFUSED_IN_BROWSER_MS
  );
}

/**
 * The user navigated away (`pagehide`) while `chunk-load-retry` had an
 * unsettled recovery download in flight for a webpack chunk whose first
 * attempt got HTTP 200 on a healthy page (prod `zX-2eyQgK-hIXVuA`: Firefox
 * Android `webpackRetryAtPagehide: "started"`, `nearbyAssetHttpErrors: 0`).
 * A retry the browser refused itself (chunkRetryRefused) proves the same:
 * Firefox stops all loads when a navigation starts, seconds before pagehide.
 * Other failed retries and 4xx/5xx responses stay at warning level.
 */
export function isPagehideDuringWebpackChunkRetry(details: {
  completed: boolean;
  webpackPagehide: boolean;
  hasPendingWebpackRetry: boolean;
  chunkRetryFailed: boolean;
  responseStatus: number | null;
  nearbyAssetHttpErrors?: number | null;
}): boolean {
  return (
    !details.completed &&
    details.webpackPagehide &&
    details.hasPendingWebpackRetry &&
    !details.chunkRetryFailed &&
    details.responseStatus === 200 &&
    (details.nearbyAssetHttpErrors ?? 0) === 0
  );
}

/**
 * Next.js injects `<link rel="preload" as="image">` for priority images in
 * `<head>`. Hidden mobile WebViews (e.g. TwitterAndroid background preloads,
 * prod `VwY53zrv-aAQO9Cu`) abort that speculative preload body after our edge
 * already answered HTTP 200 (`encodedBodySize: 0`, `decodedBodySize: 0`); the
 * actual `<img>` loads normally once visible. Stylesheets, visible preloads,
 * and non-200 HTTP errors stay warnings.
 */
export function isHiddenAbortedEdgeImagePreload(details: {
  tag: string;
  linkPreload: boolean;
  linkStylesheet: boolean;
  linkModulePreload: boolean;
  linkDestination?: string | null;
  visibilityAtFailure: DocumentVisibilityState | null;
  resourceOrigin: string | null;
  responseSource: string | null;
  responseStatus: number | null;
  responseMediaType: string | null;
  encodedBodySize: number | null;
  decodedBodySize: number | null;
  durationMs?: number | null;
  hasNearbyHttpFailure?: boolean;
  nearbyAssetEdgeTransfers?: number | null;
  nearbyAssetHttpErrors?: number | null;
}): boolean {
  if (
    details.tag !== "link" ||
    !details.linkPreload ||
    details.linkStylesheet ||
    details.linkModulePreload ||
    details.visibilityAtFailure !== "hidden" ||
    details.resourceOrigin !== "same-origin" ||
    (details.nearbyAssetHttpErrors ?? 0) !== 0
  ) {
    return false;
  }
  const abortedEdgeImageBody =
    details.responseSource === "edge" &&
    details.responseStatus === 200 &&
    details.responseMediaType === "image" &&
    details.encodedBodySize === 0 &&
    details.decodedBodySize === 0 &&
    (details.nearbyAssetEdgeTransfers ?? 0) > 0;
  // Android Chrome can also fire `<link rel="preload" as="image">` error on a
  // long-suspended hidden tab right after our edge delivered the full 200 image
  // body, simultaneously with an in-flight HTTP abort (prod D6PaR8mWSP2iLkmB).
  const suspendedHiddenEdgeImagePreload =
    details.linkDestination === "image" &&
    details.responseSource === "edge" &&
    details.responseStatus === 200 &&
    details.responseMediaType === "image" &&
    (details.encodedBodySize ?? 0) > 0 &&
    details.encodedBodySize === details.decodedBodySize &&
    (details.durationMs ?? 0) >= 15_000 &&
    details.hasNearbyHttpFailure === true &&
    (details.nearbyAssetEdgeTransfers ?? 0) > 0;
  // iOS WebKit cancels hidden `<link rel="preload" as="image">` hints without
  // publishing a Resource Timing entry (prod tsBGFJXJp1j-Mw4A).
  const cancelledUnansweredImagePreload =
    details.linkDestination === "image" &&
    (details.responseSource === null ||
      details.responseSource === "never-sent") &&
    (details.responseStatus === null || details.responseStatus === 0);
  return (
    abortedEdgeImageBody ||
    suspendedHiddenEdgeImagePreload ||
    cancelledUnansweredImagePreload
  );
}

/**
 * One of our own images or media files (same origin, not a bundle asset) whose
 * load got no HTTP answer at all. Browsers never retry a failed `<img>` or
 * `<audio>`: the page keeps a broken image or a dead player. Prod 12-07..10:
 * a footer badge lost together with an API call on a visible tab (IgBex9hS,
 * network drop), three Studio audio players whose requests never left the
 * browser (GiHDX-Pz). The listener loads such a file once more and reports
 * the outcome of that retry; HTTP errors are answers and are never retried.
 */
export function isRetryableUnansweredSameOriginMedia(details: {
  tag: string;
  applicationBundle: boolean;
  resourceOrigin: string | null;
  resourceSourceKind: string;
  responseSource: string | null;
  responseStatus: number | null;
}): boolean {
  return (
    (details.tag === "img" ||
      details.tag === "audio" ||
      details.tag === "video") &&
    !details.applicationBundle &&
    details.resourceOrigin === "same-origin" &&
    details.resourceSourceKind !== "empty" &&
    details.resourceSourceKind !== "missing" &&
    (details.responseSource === "never-sent" ||
      details.responseSource === null) &&
    (details.responseStatus === 0 || details.responseStatus === null)
  );
}

/**
 * A stylesheet preload of ours that got no HTTP answer: the connection was
 * dead, not the file. It is loaded again (style-preload-repair.ts).
 */
export function isRetryableUnansweredStylePreload(details: {
  linkPreload: boolean;
  linkDestination: string | null;
  applicationBundle: boolean;
  resourceOrigin: string | null;
  responseSource: string | null;
  responseStatus: number | null;
}): boolean {
  return (
    details.linkPreload &&
    details.linkDestination === "style" &&
    details.applicationBundle &&
    details.resourceOrigin === "same-origin" &&
    (details.responseSource === "never-sent" ||
      details.responseSource === null) &&
    (details.responseStatus ?? 0) === 0
  );
}

/** HTMLMediaElement MEDIA_ERR_DECODE. */
const MEDIA_ERR_DECODE = 3;

/**
 * One of our own `<video>`/`<audio>` files that failed to decode while the tab
 * was hidden. iOS Safari suspends a background tab's media pipeline: prod
 * MWsF3uukeArgXUgJ (2026-12-17, iPhone, chat video) got its bytes from our
 * edge and still ended in MEDIA_ERR_DECODE with the document hidden. A failed
 * media element never reloads by itself, so the player stays dead when the
 * user returns. The listener loads it once more when the tab is visible and
 * reports the outcome of that retry. Visible decode failures keep the warning.
 */
export function isHiddenDecodeFailedSameOriginMedia(details: {
  tag: string;
  applicationBundle: boolean;
  visibilityAtFailure: DocumentVisibilityState | null;
  resourceOrigin: string | null;
  mediaErrorCode: number | null;
}): boolean {
  return (
    (details.tag === "video" || details.tag === "audio") &&
    !details.applicationBundle &&
    details.visibilityAtFailure === "hidden" &&
    details.resourceOrigin === "same-origin" &&
    details.mediaErrorCode === MEDIA_ERR_DECODE
  );
}

/**
 * On a hidden document (e.g. mobile in-app WebView background tab, prod
 * 3A6zoOu_8NZ8t4sE), a cross-origin badge fallback swapped onto the same
 * `<img>` can load and decode cleanly (`complete && naturalWidth > 0`) while
 * the hidden wrapper has zero layout boxes (`fallback-without-layout-box`).
 * Require all four proofs so visible collapsed fallbacks and undecoded swaps
 * keep warning. The copy can also be a separate preloaded image that decoded
 * (FeaturedOnBadgeImage `preloadLight`): prod 3A6zoOu_8NZ8t4sE 2026-12-18 on a
 * visible desktop /story, where the home keeps the whole site footer
 * `display: none` until a tab is picked, so neither image had a layout box.
 */
export function isHiddenDecodedExternalImageFallback(params: {
  completed: boolean;
  visibilityAtFailure: DocumentVisibilityState | null;
  visibilityAtRecheck: DocumentVisibilityState | null;
  imageHadLayoutBox: boolean;
  imageConnected: boolean;
  imageSourceChanged: boolean;
  imageDecoded: boolean;
  copyDecoded?: boolean;
  externalImageFallback: string;
}): boolean {
  return (
    params.completed &&
    !params.imageHadLayoutBox &&
    params.imageConnected &&
    ((params.imageSourceChanged && params.imageDecoded) ||
      params.copyDecoded === true) &&
    params.externalImageFallback === "fallback-without-layout-box"
  );
}

/** A public badge or logo received edge headers but its image failed to load. */
export function isRetryablePublicEdgeImageBody(details: {
  tag: string;
  resource: string | null;
  resourceOrigin: string | null;
  responseSource: string | null;
  responseStatus: number | null;
  responseMediaType: string | null;
  responseReadMs: number | null;
  resourceTimingCandidateCount: number | null;
  foreignElement: boolean;
  imageUsesSrcset: boolean | null;
  visibilityAtFailure: DocumentVisibilityState | null;
}): boolean {
  return (
    details.tag === "img" &&
    (details.resource?.startsWith("/images/badges/") === true ||
      details.resource === "/images/unbottled-icon.png" ||
      details.resource === "/images/unbottled-icon-white.png") &&
    details.resourceOrigin === "same-origin" &&
    details.responseSource === "edge" &&
    details.responseStatus === 200 &&
    (details.responseMediaType === "image" ||
      details.responseMediaType === null) &&
    details.responseReadMs !== null &&
    details.resourceTimingCandidateCount === 1 &&
    !details.foreignElement &&
    details.imageUsesSrcset === false &&
    details.visibilityAtFailure !== null
  );
}

function hasShortImageBody(details: {
  expectedDecodedImageBytes?: number;
  decodedBodySize: number | null;
}): boolean {
  return (
    details.expectedDecodedImageBytes !== undefined &&
    details.decodedBodySize !== null &&
    details.decodedBodySize < details.expectedDecodedImageBytes
  );
}

/** Retry a protected preview that got headers with an empty or short body. */
export function isRetryableAttachmentImageBody(details: {
  tag: string;
  src: string | null;
  resourceOrigin: string | null;
  responseSource: string | null;
  responseStatus: number | null;
  responseMediaType: string | null;
  responseReadMs: number | null;
  encodedBodySize: number | null;
  decodedBodySize: number | null;
  expectedDecodedImageBytes?: number;
  resourceTimingCandidateCount: number | null;
  imageUsesSrcset: boolean | null;
}): boolean {
  return (
    details.tag === "img" &&
    details.src !== null &&
    isStorageUrl(details.src) &&
    details.resourceOrigin === "same-origin" &&
    details.responseSource === "edge" &&
    details.responseStatus === 200 &&
    (details.responseMediaType === "image" ||
      details.responseMediaType === null) &&
    details.responseReadMs !== null &&
    (details.encodedBodySize === 0 || hasShortImageBody(details)) &&
    details.resourceTimingCandidateCount === 1 &&
    details.imageUsesSrcset === false
  );
}

/**
 * Decide whether an observed resource failure should log at `info` instead of
 * `warn`. Visible public-badge retries keep warning so edge body drops remain
 * observable; a hidden tab torn down by `pagehide` before ever becoming visible
 * (`!completed && hiddenAbortedEdgeImage`, prod `HS_w2b5NhUmnSmV8`) matches
 * every other hidden-tab edge image abort and logs at `info`.
 */
export function shouldLogResourceFailureAsInfo(params: {
  observedRecovery: boolean;
  retryablePublicImageBody: boolean;
  completed: boolean;
  hiddenAbortedEdgeImage: boolean;
}): boolean {
  return (
    params.observedRecovery &&
    (!params.retryablePublicImageBody ||
      params.hiddenAbortedEdgeImage ||
      !params.completed)
  );
}

/**
 * The resource recheck already waits for the failed transfer to settle.
 * Once visible and online, retry even if this media is the only pending read.
 */
function whenResourceRetryReady(run: () => void): () => void {
  let done = false;
  const cleanups: (() => void)[] = [];
  const stop = (): void => {
    for (const cleanup of cleanups.splice(0)) {
      cleanup();
    }
  };
  const check = (): void => {
    if (
      done ||
      getVisibilityState() !== "visible" ||
      !isNotExplicitlyFalse(isOnline())
    ) {
      return;
    }
    done = true;
    stop();
    run();
  };
  cleanups.push(addDocumentListener("visibilitychange", check));
  cleanups.push(addWindowListener("online", check));
  cleanups.push(addWindowListener("pageshow", check));
  check();
  return (): void => {
    done = true;
    stop();
  };
}

/**
 * Elements the listener loaded once more. Their next failure belongs to the
 * first failure's report (which reads the retry's outcome), never a new one.
 */
interface ResourceRetry {
  imageSource: string | null;
}

const retriedResources = new WeakMap<HTMLElement, ResourceRetry>();

/** Start a fresh load of a failed image or media element. */
export function reloadFailedResource(target: HTMLElement): ResourceRetry {
  const retry = {
    imageSource:
      typeof HTMLImageElement !== "undefined" &&
      target instanceof HTMLImageElement
        ? target.currentSrc || target.src
        : null,
  };
  retriedResources.set(target, retry);
  if (target instanceof HTMLMediaElement) {
    target.load();
    return retry;
  }
  const src = target.getAttribute("src");
  if (src) {
    // Chromium/Blink short-circuits setAttribute("src", sameValue) as a no-op
    // (prod IgBex9hSYKNbZGQB: retryAfterFailure="sent" with zero new requests).
    // Removing and restoring `src` guarantees the HTML "update the image data"
    // steps start a real fresh fetch without altering the URL.
    target.removeAttribute("src");
    target.setAttribute("src", src);
  }
  return retry;
}

/**
 * The caller also checks that a same-origin image decoded on retry before
 * recording a recovery. A 200 response with bytes alone cannot identify the
 * cause of the original failure.
 */
export function isRecoveredSameOriginEdgeImage(details: {
  tag: string;
  resourceOrigin: string | null;
  responseSource: string | null;
  responseStatus: number | null;
  responseMediaType: string | null;
  resourceFailureKind: string | null;
}): boolean {
  return (
    details.tag === "img" &&
    details.resourceOrigin === "same-origin" &&
    details.responseSource === "edge" &&
    details.responseStatus === 200 &&
    details.responseMediaType === "image" &&
    details.resourceFailureKind === "body-received"
  );
}

/** Pages where a script's own error events were recorded already. */
const scriptMadeErrorPages = new WeakSet<Document>();

/**
 * Only the browser knows whether a load failed, and its events are trusted. A
 * script can fire `error` on any element (prod 1QeZgWzBuk0k-VjB and
 * W02o2NYy06N3aZDj 2026-12-28: automated visits did so on every footer badge,
 * also on lazy images that were never requested, on embedded data: images and
 * on badges whose whole body had arrived). If such an image is broken too, the
 * browser reports that with an event of its own. Recorded once per page.
 */
function isScriptMadeLoadError(
  logger: EndpointLogger,
  event: Event,
  target: HTMLElement,
): boolean {
  if (event.isTrusted) {
    return false;
  }
  if (!scriptMadeErrorPages.has(target.ownerDocument)) {
    scriptMadeErrorPages.add(target.ownerDocument);
    const image = target instanceof HTMLImageElement ? target : null;
    logger.info(OperationalOutcome.SCRIPT_MADE_LOAD_ERROR, {
      tag: target.tagName.toLowerCase(),
      element: describeElement(target),
      ...(image && {
        imageComplete: image.complete,
        imageDecoded: image.complete && image.naturalWidth > 0,
      }),
    });
  }
  return true;
}

function handleWindowError(logger: EndpointLogger, event: Event): void {
  // Resource load failure (script/img/link/media): fires on the element,
  // reaches window only in the capture phase, and is not an ErrorEvent.
  if (!(event instanceof ErrorEvent)) {
    const target = event.target;
    if (target instanceof HTMLElement) {
      if (
        isStylePreloadRepair(target) ||
        isScriptMadeLoadError(logger, event, target)
      ) {
        return;
      }
      const failedAt =
        typeof performance === "undefined" ? null : performance.now();
      const tag = target.tagName.toLowerCase();
      const track =
        typeof HTMLTrackElement !== "undefined" &&
        target instanceof HTMLTrackElement
          ? target
          : null;
      const src =
        target instanceof HTMLImageElement || target instanceof HTMLMediaElement
          ? target.currentSrc || target.src
          : target instanceof HTMLScriptElement ||
              target instanceof HTMLIFrameElement ||
              target instanceof HTMLSourceElement
            ? target.src
            : target instanceof HTMLLinkElement
              ? target.href
              : (track?.src ?? null);
      const resource = describeUrl(src);
      const applicationBundle = isApplicationBundlePath(resource);
      const image = target instanceof HTMLImageElement ? target : null;
      const failedImageSrc = image?.src;
      const failedImageSrcset = image?.srcset;
      const failedImageStillSelected = (): boolean =>
        image !== null &&
        image.src === failedImageSrc &&
        image.srcset === failedImageSrcset &&
        (image.currentSrc || image.src) === src;
      let failedAttachmentTag: string | null = null;
      if (image && src) {
        void attachmentTargetTag(src, getCurrentUrl()).then((value) => {
          failedAttachmentTag = value;
          return value;
        });
      }
      const script = target instanceof HTMLScriptElement ? target : null;
      const nextScriptStrategy = script?.getAttribute("data-nscript");
      const link = target instanceof HTMLLinkElement ? target : null;
      const linkStylesheet = link?.relList.contains("stylesheet") ?? false;
      const foreignElement = !applicationBundle && !isReactRendered(target);
      const resourceOwner =
        foreignElement &&
        ((linkStylesheet && isGoogleTranslateStylesheet(src)) ||
          (image !== null &&
            (isGoogleTranslateLogo(src) ||
              (isGoogleSpacerImage(src) &&
                image.closest(".goog-te-gadget, .goog-te-gadget-simple") !==
                  null))))
          ? "Google Translate"
          : null;
      const scriptOrLink = script !== null || link !== null;
      const resourceFailedAt = Date.now();
      const failedInitiators = script
        ? ["script", "link"]
        : image
          ? ["img", "link"]
          : link
            ? ["link", "css"]
            : null;
      const failedElementAttempt =
        failedAt !== null && failedInitiators
          ? { settledAt: failedAt, initiators: failedInitiators }
          : undefined;
      const visibilityAtFailure = getVisibilityState();
      const resourceContext = scriptOrLink
        ? {
            ...(script
              ? {
                  scriptAsync: script.async,
                  scriptDefer: script.defer,
                  scriptIsModule: script.type === "module",
                  scriptWebpackManaged: script.hasAttribute("data-webpack"),
                  scriptNextStrategy:
                    nextScriptStrategy === "beforeInteractive" ||
                    nextScriptStrategy === "beforePageRender" ||
                    nextScriptStrategy === "afterInteractive" ||
                    nextScriptStrategy === "lazyOnload" ||
                    nextScriptStrategy === "worker"
                      ? nextScriptStrategy
                      : null,
                }
              : {}),
            ...(link
              ? {
                  linkPreload: link.relList.contains("preload"),
                  linkModulePreload: link.relList.contains("modulepreload"),
                  linkStylesheet,
                  linkDestination:
                    link.as === "font" ||
                    link.as === "image" ||
                    link.as === "script" ||
                    link.as === "style"
                      ? link.as
                      : null,
                  ...(foreignElement
                    ? { foreignLinkMarkers: foreignLinkMarkers(link) }
                    : {}),
                }
              : {}),
            documentReadyStateAtFailure: getReadyState(),
            visibilityAtFailure,
            nearbyHttpFailureAtFailure:
              nearbyBrowserTransportFailure("http", resourceFailedAt) ?? null,
            nearbyWebSocketFailureAtFailure:
              nearbyBrowserTransportFailure("websocket", resourceFailedAt) ??
              null,
          }
        : image
          ? { visibilityAtFailure }
          : undefined;
      const media =
        track || target instanceof HTMLSourceElement
          ? target.parentElement
          : target;
      const targetRetry = retriedResources.get(target);
      const retriedOwner =
        targetRetry && (!image || targetRetry.imageSource === src)
          ? target
          : media instanceof HTMLMediaElement &&
              media !== target &&
              retriedResources.has(media)
            ? media
            : null;
      if (retriedOwner) {
        retriedResources.delete(retriedOwner);
        logger.debug(
          `Resource failed to load: <${tag}> retry attempt, reported with the first failure`,
          { resource },
        );
        return;
      }
      const mediaDiagnostics =
        media instanceof HTMLMediaElement
          ? {
              mediaErrorCode: media.error?.code ?? null,
              mediaNetworkState: media.networkState,
              mediaReadyState: media.readyState,
              mediaSelectedSource: Boolean(media.currentSrc),
            }
          : undefined;
      const details = {
        source: "window.error.resource",
        tag,
        resource,
        ...(resourceOwner ? { resourceOwner } : {}),
        // describeUrl keeps only http(s): a null resource with a
        // cross-origin, absolute src was a non-web scheme. Prod 2026-11-25:
        // "body > script" failures on /story with no resource timing at all,
        // most likely an extension-injected chrome-extension:// script.
        resourceScheme: resourceScheme(src),
        resourceExtensionOrigin: extensionOrigin(src ?? undefined),
        resourceSourceKind: resourceSourceKind(
          target.getAttribute(
            target instanceof HTMLLinkElement ? "href" : "src",
          ),
        ),
        imageUsesSrcset: image
          ? Boolean(
              image.getAttribute("srcset") ||
              image.parentElement?.tagName === "PICTURE",
            )
          : null,
        ...(image
          ? { imageHadLayoutBox: image.getClientRects().length > 0 }
          : {}),
        // ids are redacted from `resource`; a missing extension on a file URL
        // means the src was cut short (e.g. a markdown image mid-stream)
        resourceExt: urlExtension(src),
        isConnected: target.isConnected,
        // Which element: ours carry our classes; an extension's or a
        // translator's injected element does not
        element: describeElement(target),
        // src="" resolves to the page URL itself: an element rendered without
        // a source (or one an extension injected), not a missing file
        srcIsPageUrl:
          resource !== null && resource === describeUrl(getCurrentUrl()),
        // next/image hides the real file in ?url=: name it (path only)
        imageUrl: nextImageSource(src),
        // Static requests from a tab that still runs an older build can
        // fail after a rollout even though the current assets are intact.
        pageBuildId: resource?.startsWith("/_next/") ? currentBuildId() : null,
        applicationBundle,
        // Native media errors can identify decode, network, and unsupported
        // sources even when the failed load has no Resource Timing entry.
        ...(track
          ? {
              mediaTrackReadyState: track.readyState,
              mediaTrackMode: track.track.mode,
            }
          : {}),
        ...mediaDiagnostics,
        ...navigationTimingEvidence(),
        ...resourceTiming(src, undefined, failedElementAttempt),
        // Next's loader also creates app asset elements outside React.
        foreignElement,
        ancestors: ancestorChain(target),
      };
      if (
        event.isTrusted &&
        isForeignCrossOriginScriptResource({
          tag,
          applicationBundle,
          foreignElement: details.foreignElement,
          resourceOrigin: details.resourceOrigin,
          resourceExtensionOrigin: details.resourceExtensionOrigin,
          resourceScheme: details.resourceScheme,
        })
      ) {
        logger.info(OperationalOutcome.FOREIGN_SCRIPT_LOAD_FAILED);
        return;
      }
      // resourceOwner is only set for a stylesheet or image our app never
      // rendered whose URL is Google Translate's own.
      if (event.isTrusted && resourceOwner === "Google Translate") {
        logger.info(
          image
            ? OperationalOutcome.TRANSLATOR_IMAGE_LOAD_FAILED
            : OperationalOutcome.TRANSLATOR_STYLESHEET_LOAD_FAILED,
          {
            resource: details.resource,
            resourceFailureKind: details.resourceFailureKind,
          },
        );
        return;
      }
      if (
        event.isTrusted &&
        isForeignSourcelessImage({
          tag,
          applicationBundle,
          foreignElement: details.foreignElement,
          resourceSourceKind: details.resourceSourceKind,
        })
      ) {
        logger.info(OperationalOutcome.FOREIGN_SOURCELESS_IMAGE, {
          element: details.element,
          ancestors: details.ancestors,
        });
        return;
      }
      if (
        event.isTrusted &&
        mediaDiagnostics &&
        isForeignSourcelessMedia({
          tag,
          applicationBundle,
          foreignElement: details.foreignElement,
          resourceSourceKind: details.resourceSourceKind,
          mediaSelectedSource: mediaDiagnostics.mediaSelectedSource,
          mediaNetworkState: mediaDiagnostics.mediaNetworkState,
          mediaErrorCode: mediaDiagnostics.mediaErrorCode,
          resourceTimingCandidateCount: details.resourceTimingCandidateCount,
        })
      ) {
        logger.info(OperationalOutcome.FOREIGN_SOURCELESS_MEDIA, {
          tag,
          element: details.element,
          ancestors: details.ancestors,
        });
        return;
      }
      // The user's own local file (blob:) in a codec this browser cannot
      // decode (MEDIA_ERR_SRC_NOT_SUPPORTED, e.g. a QuickTime/HEVC clip in
      // Chrome, prod 8M0Ot9FqoVLfyKXl). Our attachment player marks itself
      // with data-format-fallback and swaps to the file row; nothing failed
      // to load from any server.
      if (
        event.isTrusted &&
        media instanceof HTMLMediaElement &&
        isHandledLocalMediaFormatFailure({
          tag,
          resourceScheme: details.resourceScheme,
          mediaErrorCode: media.error?.code ?? null,
          formatFallback: media.dataset["formatFallback"] === "true",
        })
      ) {
        logger.info(OperationalOutcome.LOCAL_MEDIA_FORMAT_UNSUPPORTED, {
          tag,
          element: details.element,
        });
        return;
      }
      if (script && applicationBundle) {
        recordApplicationScriptFailure(
          {
            resource,
            edgeRequestId: details.edgeRequestId,
            responseStatus: details.responseStatus,
            timingPhase: details.resourceTimingPhase,
          },
          resourceFailedAt,
        );
      }
      const readScriptLifecycle =
        script && applicationBundle && event.isTrusted && failedAt !== null
          ? observeApplicationScriptFailure(
              script,
              getCurrentOrigin(),
              failedAt,
              true,
            )
          : null;
      const retryableUnanswered = isRetryableUnansweredSameOriginMedia({
        tag,
        applicationBundle,
        resourceOrigin: details.resourceOrigin,
        resourceSourceKind: details.resourceSourceKind,
        responseSource: details.responseSource,
        responseStatus: details.responseStatus,
      });
      const retryableStylePreload =
        link !== null &&
        isRetryableUnansweredStylePreload({
          linkPreload: link.relList.contains("preload"),
          linkDestination: link.as || null,
          applicationBundle,
          resourceOrigin: details.resourceOrigin,
          responseSource: details.responseSource,
          responseStatus: details.responseStatus,
        });
      const retryableHiddenMediaDecode = isHiddenDecodeFailedSameOriginMedia({
        tag,
        applicationBundle,
        visibilityAtFailure,
        resourceOrigin: details.resourceOrigin,
        mediaErrorCode: mediaDiagnostics?.mediaErrorCode ?? null,
      });
      const retryTarget = media instanceof HTMLMediaElement ? media : target;
      // A transport receipt describes the bytes. The browser's load and CSP
      // events can arrive after the element error, even with HTTP 200.
      const recheck =
        readScriptLifecycle !== null ||
        (link !== null && applicationBundle) ||
        details.responseSource === "never-sent" ||
        (applicationBundle && (details.responseStatus ?? 0) === 0) ||
        image !== null ||
        retryableUnanswered ||
        retryableHiddenMediaDecode;
      const scriptLifecycleMetadata = (): {
        browserTransportDetail?: {
          scriptLoadLifecycle: ReturnType<
            NonNullable<typeof readScriptLifecycle>
          >;
        };
      } =>
        readScriptLifecycle
          ? {
              browserTransportDetail: {
                scriptLoadLifecycle: readScriptLifecycle(),
              },
            }
          : {};
      if (!recheck) {
        if (
          script &&
          applicationBundle &&
          claimScriptFailureForPendingReload(logger, {
            resource,
            failedAtMs: resourceFailedAt,
            responseStatus: details.responseStatus,
            edgeRequestId: details.edgeRequestId,
          })
        ) {
          logger.debug(
            "Resource failed to load: <script> already handled by chunk-reload",
            { resource },
          );
          return;
        }
        const hasNearbyHttpFailure =
          resourceContext !== undefined &&
          "nearbyHttpFailureAtFailure" in resourceContext &&
          resourceContext.nearbyHttpFailureAtFailure !== null;
        const hiddenPreloadAbort =
          link !== null &&
          isHiddenAbortedEdgeImagePreload({
            tag,
            linkPreload: link.relList.contains("preload"),
            linkStylesheet,
            linkModulePreload: link.relList.contains("modulepreload"),
            linkDestination: link.as || null,
            visibilityAtFailure,
            resourceOrigin: details.resourceOrigin,
            responseSource: details.responseSource,
            responseStatus: details.responseStatus,
            responseMediaType: details.responseMediaType,
            encodedBodySize: details.encodedBodySize,
            decodedBodySize: details.decodedBodySize,
            durationMs: details.durationMs,
            hasNearbyHttpFailure,
            nearbyAssetEdgeTransfers: details.nearbyAssetEdgeTransfers,
            nearbyAssetHttpErrors: details.nearbyAssetHttpErrors,
          });
        const logImmediate = hiddenPreloadAbort
          ? logger.info.bind(logger)
          : logger.warn.bind(logger);
        logImmediate(`Resource failed to load: <${tag}>`, {
          ...details,
          ...scriptLifecycleMetadata(),
          resourceLoadContext: resourceContext,
        });
        return;
      }
      const hiddenAbortedEdgeImage = isHiddenAbortedEdgeImage({
        tag,
        visibilityAtFailure,
        resourceOrigin: details.resourceOrigin,
        responseSource: details.responseSource,
        responseStatus: details.responseStatus,
        responseMediaType: details.responseMediaType,
        nearbyAssetEdgeTransfers: details.nearbyAssetEdgeTransfers,
        nearbyAssetResponses: details.nearbyAssetResponses,
        nearbyAssetHttpErrors: details.nearbyAssetHttpErrors,
        durationMs: details.durationMs,
      });
      const hiddenUnansweredImage = isHiddenUnansweredSameOriginImage({
        tag,
        visibilityAtFailure,
        resourceOrigin: details.resourceOrigin,
        responseSource: details.responseSource,
        responseStatus: details.responseStatus,
      });
      let visibleRetryStartedAt: number | null = null;
      let retryAfterFailure:
        | "waiting"
        | "sent"
        | "recovered-before-retry"
        | null = null;
      let copyRetryAfterHidden: "waiting" | "sent" | null = null;
      let stylePreloadRepaired: boolean | null = null;
      let cancelRetryWait: (() => void) | null = null;
      let reported = false;
      let chunkRetrySettledAt: number | null = null;
      const neverRequested =
        script !== null &&
        applicationBundle &&
        details.resourceFailureKind === "no-resource-timing";
      let timer: ReturnType<typeof setTimeout> | null = null;
      let removeVisibilityRecheck: (() => void) | null = null;
      let removeImageRetryListeners: (() => void) | null = null;
      let removeFallbackListeners: (() => void) | null = null;
      let imageRetryStartedAt: number | null = null;
      let resourceRetry: ResourceRetry | null = null;
      let imageRetrySettlement: {
        outcome: "load" | "error";
        at: number;
      } | null = null;
      let replacementOutcome: "pending" | "load" | "error" | null = null;
      const reportRecheck = (
        completed: boolean,
        pagehidePersisted?: boolean,
      ): void => {
        if (reported) {
          return;
        }
        if (
          completed &&
          event.isTrusted &&
          image &&
          src !== null &&
          removeFallbackListeners === null &&
          isHandledExternalImagePreviewFallback({
            resource,
            resourceSourceKind: details.resourceSourceKind,
            responseStatus: details.responseStatus,
            hasVisibleFallback: true,
          })
        ) {
          const fallback = pendingExternalFallbackImage(event, src);
          if (fallback) {
            // The component already selected a local copy. Its actual load
            // or error settles the report even when it outlasts the recheck.
            const settleFallback = (): void => reportRecheck(true);
            fallback.addEventListener("load", settleFallback);
            fallback.addEventListener("error", settleFallback);
            removeFallbackListeners = (): void => {
              fallback.removeEventListener("load", settleFallback);
              fallback.removeEventListener("error", settleFallback);
            };
            return;
          }
        }
        // The failed element left the DOM and a new element for the same file
        // is still loading (a re-render after the tab resumed, prod
        // W02o2NYy06N3aZDj): settle on that element's own load or error.
        if (
          completed &&
          image &&
          src !== null &&
          removeFallbackListeners === null &&
          replacementOutcome === null
        ) {
          const replacement = pendingReplacementImage(image, src);
          if (replacement) {
            replacementOutcome = "pending";
            const settle = (outcome: "load" | "error"): void => {
              replacementOutcome = outcome;
              removeFallbackListeners?.();
              reportRecheck(true);
            };
            const onLoad = (): void => settle("load");
            const onError = (): void => settle("error");
            replacement.addEventListener("load", onLoad, { once: true });
            replacement.addEventListener("error", onError, { once: true });
            removeFallbackListeners = (): void => {
              replacement.removeEventListener("load", onLoad);
              replacement.removeEventListener("error", onError);
            };
            return;
          }
        }
        // A matched rejection can arrive after the element event.
        const failedTransferAtRecheck = failedElementAttempt
          ? resourceTiming(src, undefined, failedElementAttempt)
          : null;
        const lateImageRequestId =
          failedTransferAtRecheck?.edgeRequestId ?? null;
        const lateImageTimingMatches =
          failedTransferAtRecheck?.resourceTimingCandidateCount === 1 &&
          (details.edgeRequestId === null ||
            details.edgeRequestId === lateImageRequestId);
        const imageTransfer = lateImageTimingMatches
          ? failedTransferAtRecheck
          : details;
        const ambiguousImageTiming =
          (failedTransferAtRecheck?.resourceTimingCandidateCount ?? 0) > 1 ||
          (lateImageRequestId !== null &&
            details.edgeRequestId !== null &&
            lateImageRequestId !== details.edgeRequestId);
        const resourceTimingCandidateCount = ambiguousImageTiming
          ? null
          : imageTransfer.resourceTimingCandidateCount;
        // Badge and logo requests can publish timing after the error event,
        // just like signed attachments. Give both the same validated transfer.
        const retryablePublicImageBody = isRetryablePublicEdgeImageBody({
          ...details,
          ...imageTransfer,
          resourceTimingCandidateCount,
          visibilityAtFailure,
        });
        const shortAttachmentBody =
          !ambiguousImageTiming && hasShortImageBody(imageTransfer);
        const retryableAttachmentBody = isRetryableAttachmentImageBody({
          ...imageTransfer,
          tag,
          src,
          imageUsesSrcset: details.imageUsesSrcset,
          resourceTimingCandidateCount,
        });
        const imagePolicyBlock = image
          ? imagePolicyBlockAt(src, failedAt)
          : null;
        const lateHttpError =
          (failedTransferAtRecheck?.responseStatus ?? 0) >= 400 &&
          (failedTransferAtRecheck?.resourceTimingInitiator === "link" ||
            (image !== null &&
              failedTransferAtRecheck?.resourceTimingInitiator === "img") ||
            (script !== null &&
              failedTransferAtRecheck?.resourceTimingInitiator === "script") ||
            (link !== null &&
              failedTransferAtRecheck?.resourceTimingInitiator === "css"));
        if (
          completed &&
          event.isTrusted &&
          imagePolicyBlock === null &&
          !lateHttpError &&
          (retryableUnanswered ||
            retryablePublicImageBody ||
            retryableAttachmentBody ||
            retryableHiddenMediaDecode) &&
          retryAfterFailure === null &&
          visibleRetryStartedAt === null &&
          retryTarget.isConnected &&
          (!image || failedImageStillSelected()) &&
          !resourceRecovered(retryTarget, src, failedAt)
        ) {
          retryAfterFailure = "waiting";
          if (timer !== null) {
            clearTimeout(timer);
            timer = null;
          }
          removeVisibilityRecheck?.();
          removeVisibilityRecheck = null;
          cancelRetryWait = whenResourceRetryReady(() => {
            cancelRetryWait = null;
            if (reported) {
              return;
            }
            if (
              !retryTarget.isConnected ||
              (image &&
                (!failedImageStillSelected() ||
                  imagePolicyBlockAt(src, failedAt) !== null))
            ) {
              reportRecheck(true);
              return;
            }
            if (image && resourceRecovered(image, src, failedAt)) {
              retryAfterFailure = "recovered-before-retry";
              reportRecheck(true);
              return;
            }
            retryAfterFailure = "sent";
            retryResource(retryTarget);
          });
          return;
        }
        const hiddenCopy =
          completed &&
          event.isTrusted &&
          image &&
          src !== null &&
          copyRetryAfterHidden === null &&
          isHiddenUnansweredExternalImageCopy({
            tag,
            resourceOrigin: details.resourceOrigin,
            visibilityAtFailure,
            externalImageFallback: describeExternalImageFallback(event, src),
            copy: externalFallbackCopyTransfer(event, src),
          })
            ? failedExternalFallbackCopy(event, src)
            : null;
        if (hiddenCopy) {
          copyRetryAfterHidden = "waiting";
          if (timer !== null) {
            clearTimeout(timer);
            timer = null;
          }
          removeVisibilityRecheck?.();
          removeVisibilityRecheck = null;
          cancelRetryWait = whenResourceRetryReady(() => {
            cancelRetryWait = null;
            if (reported) {
              return;
            }
            if (!hiddenCopy.isConnected) {
              reportRecheck(true);
              return;
            }
            copyRetryAfterHidden = "sent";
            const settleCopy = (): void => {
              if (timer !== null) {
                clearTimeout(timer);
                timer = null;
              }
              reportRecheck(true);
            };
            hiddenCopy.addEventListener("load", settleCopy, { once: true });
            hiddenCopy.addEventListener("error", settleCopy, { once: true });
            removeFallbackListeners = (): void => {
              hiddenCopy.removeEventListener("load", settleCopy);
              hiddenCopy.removeEventListener("error", settleCopy);
            };
            reloadFailedResource(hiddenCopy);
            timer = setTimeout(() => reportRecheck(true), RESOURCE_RECHECK_MS);
          });
          return;
        }
        reported = true;
        removeFallbackListeners?.();
        cancelRetryWait?.();
        cancelRetryWait = null;
        const retriedImage = removeImageRetryListeners !== null;
        removeImageRetryListeners?.();
        removeImageRetryListeners = null;
        // From here on a failure of this element is a new one.
        if (retriedResources.get(retryTarget) === resourceRetry) {
          retriedResources.delete(retryTarget);
        }
        if (timer !== null) {
          clearTimeout(timer);
          timer = null;
        }
        removeVisibilityRecheck?.();
        removeVisibilityRecheck = null;
        removePageHide();
        // Reading the lifecycle releases its capture slot even when
        // chunk-reload owns the report and this listener returns early.
        const scriptEvidence = scriptLifecycleMetadata();
        if (
          script &&
          applicationBundle &&
          claimScriptFailureForPendingReload(logger, {
            resource,
            failedAtMs: chunkRetrySettledAt ?? resourceFailedAt,
            responseStatus: lateHttpError
              ? (failedTransferAtRecheck?.responseStatus ?? null)
              : details.responseStatus,
            edgeRequestId:
              failedTransferAtRecheck?.edgeRequestId ?? details.edgeRequestId,
          })
        ) {
          logger.debug(
            "Resource failed to load: <script> already handled by chunk-reload",
            { resource, completed },
          );
          return;
        }
        if (
          completed &&
          event.isTrusted &&
          image &&
          resource !== null &&
          !resource.startsWith("/") &&
          hasVisibleMarkdownImageFallback(event)
        ) {
          logger.info(OperationalOutcome.MARKDOWN_IMAGE_FALLBACK);
          return;
        }
        const hiddenDecodedExternalFallback =
          image !== null &&
          isHiddenDecodedExternalImageFallback({
            completed,
            visibilityAtFailure,
            visibilityAtRecheck: getVisibilityState(),
            imageHadLayoutBox: details.imageHadLayoutBox === true,
            imageConnected: image.isConnected,
            imageSourceChanged: (image.currentSrc || image.src) !== src,
            imageDecoded: image.complete && image.naturalWidth > 0,
            copyDecoded: externalFallbackCopyDecoded(event, src),
            externalImageFallback: describeExternalImageFallback(event, src),
          });
        if (
          event.isTrusted &&
          image &&
          isHandledExternalImagePreviewFallback({
            resource,
            resourceSourceKind: details.resourceSourceKind,
            responseStatus: details.responseStatus,
            hasVisibleFallback:
              hasVisibleExternalImageFallback(event, src) ||
              hiddenDecodedExternalFallback,
          })
        ) {
          logger.info(
            isUnavailableMediaFallback(event)
              ? OperationalOutcome.UNAVAILABLE_MEDIA_PLACEHOLDER_SHOWN
              : OperationalOutcome.EXTERNAL_IMAGE_PREVIEW_FALLBACK,
            {
              // Which third-party host failed and how: a slow badge host shows
              // here instead of as a broken-image warning.
              failedHost: externalHostOf(src),
              responseStatus: details.responseStatus,
              durationMs: details.durationMs,
              resourceFailureKind: details.resourceFailureKind,
            },
          );
          return;
        }
        const fallbackCopyTransfer =
          completed && image && resource !== null && !resource.startsWith("/")
            ? externalFallbackCopyTransfer(event, src)
            : null;
        if (
          event.isTrusted &&
          isExternalImageBlockedByClient({
            tag,
            resourceOrigin: details.resourceOrigin,
            resourceFailureKind: details.resourceFailureKind,
            durationMs: details.durationMs,
            externalImageFallback: describeExternalImageFallback(event, src),
            copy: fallbackCopyTransfer,
          })
        ) {
          logger.info(OperationalOutcome.EXTERNAL_IMAGE_BLOCKED_BY_CLIENT, {
            failedHost: externalHostOf(src),
            durationMs: details.durationMs,
            copyDurationMs: fallbackCopyTransfer?.durationMs ?? null,
          });
          return;
        }
        const imageRetryReport =
          imageRetryStartedAt !== null
            ? {
                outcome:
                  imageRetrySettlement?.outcome ?? ("unobserved" as const),
                elapsedMs: Math.round(
                  (imageRetrySettlement?.at ?? performance.now()) -
                    imageRetryStartedAt,
                ),
                transfer: {
                  ...resourceTiming(src, undefined, {
                    startedAt: imageRetryStartedAt,
                    settledAt: imageRetrySettlement?.at ?? performance.now(),
                    initiators: ["img"],
                  }),
                },
              }
            : null;
        if (
          event.isTrusted &&
          completed &&
          imageRetryReport !== null &&
          isSameOriginImageBlockedByClient({
            tag,
            resourceOrigin: details.resourceOrigin,
            online: isOnline(),
            visibilityAtFailure,
            retryOutcome: imageRetryReport.outcome,
            retryElapsedMs: imageRetryReport.elapsedMs,
            retryTransfer: imageRetryReport.transfer,
          })
        ) {
          logger.info(OperationalOutcome.IMAGE_BLOCKED_BY_CLIENT, {
            resource,
            retryElapsedMs: imageRetryReport.elapsedMs,
            nearbyAssetEdgeTransfers:
              imageRetryReport.transfer.nearbyAssetEdgeTransfers ?? null,
          });
          return;
        }
        if (
          completed &&
          image &&
          isCrawlerSkippedImageResource({
            tag,
            browserAutomation: identifyBrowserAutomation(getUserAgent()),
            responseSource: details.responseSource,
            responseStatus: details.responseStatus,
            resourceTimingPhase: details.resourceTimingPhase,
            nearbyAssetResponses: details.nearbyAssetResponses,
            nearbyAssetHttpErrors: details.nearbyAssetHttpErrors,
          })
        ) {
          logger.info(OperationalOutcome.CRAWLER_IMAGE_SKIPPED);
          return;
        }
        if (isForeignProxyRateLimitedResource(details)) {
          logger.info(OperationalOutcome.FOREIGN_PROXY_RATE_LIMITED, details);
          return;
        }
        const recoveredLater =
          completed &&
          (applicationBundle && script
            ? scriptEvidence.browserTransportDetail?.scriptLoadLifecycle
                .elementLoad?.element === "failed-element"
            : (stylePreloadRepaired ??
              resourceRecovered(retryTarget, src, failedAt)));
        const webpackPagehide =
          !completed &&
          applicationBundle &&
          Boolean(script?.hasAttribute("data-webpack"));
        const webpackRetryAtPagehide = webpackPagehide
          ? chunkRetryFor(resource)
          : null;
        const observedRecovery =
          (completed && retryAfterFailure === "sent" && recoveredLater) ||
          (!completed &&
            retryAfterFailure !== "waiting" &&
            isPagehideCancelledResource(details)) ||
          isPagehideDuringWebpackChunkRetry({
            completed,
            webpackPagehide,
            hasPendingWebpackRetry: webpackRetryAtPagehide !== null,
            chunkRetryFailed:
              chunkRetrySettledAt !== null &&
              !(
                chunkRetryRefused(webpackRetryAtPagehide) &&
                Date.now() - resourceFailedAt <= NAVIGATION_LEAD_MS
              ),
            responseStatus: details.responseStatus,
            nearbyAssetHttpErrors: details.nearbyAssetHttpErrors,
          }) ||
          ((hiddenAbortedEdgeImage || hiddenUnansweredImage) &&
            (!completed || recoveredLater)) ||
          // The hidden tab unloaded before the copy could be loaded again.
          (!completed && copyRetryAfterHidden === "waiting") ||
          (completed &&
            image !== null &&
            replacementImageDecoded(image, src)) ||
          (completed &&
            image !== null &&
            externalImageFallbackDecodedAfterDetach(event, src)) ||
          (completed &&
            recoveredLater &&
            isRecoveredSameOriginEdgeImage({
              tag,
              resourceOrigin: details.resourceOrigin,
              responseSource: details.responseSource,
              responseStatus: details.responseStatus,
              responseMediaType: details.responseMediaType,
              resourceFailureKind: details.resourceFailureKind,
            }));
        const logAsInfo = shouldLogResourceFailureAsInfo({
          // A matched HTTP error is still a failure when navigation cuts
          // the recheck short.
          observedRecovery:
            imagePolicyBlock === null &&
            observedRecovery &&
            // A phone cuts the downloads of an app in the background.
            !(
              retryableAttachmentBody &&
              shortAttachmentBody &&
              visibilityAtFailure !== "hidden"
            ) &&
            (completed || !lateHttpError),
          retryablePublicImageBody,
          completed,
          hiddenAbortedEdgeImage,
        });
        const log = logAsInfo
          ? logger.info.bind(logger)
          : logger.warn.bind(logger);
        const outsideGateway = isGatewayOutsideOurEdges(details);
        log(
          logAsInfo && retriedImage && recoveredLater
            ? OperationalOutcome.IMAGE_RETRY_RECOVERED
            : outsideGateway
              ? `Resource failed to load: <${tag}> gateway outside our edges (no edge request id)`
              : `Resource failed to load: <${tag}>`,
          {
            ...details,
            ...(outsideGateway ? { gatewayOutsideOurEdges: true } : {}),
            ...scriptEvidence,
            ...(failedAttachmentTag
              ? { attachmentTargetTag: failedAttachmentTag }
              : {}),
            ...(image && completed
              ? {
                  imageStaysConnected: image.isConnected,
                  ...(!image.isConnected && {
                    replacementImageDecoded: replacementImageDecoded(
                      image,
                      src,
                    ),
                    replacementImageOutcome: replacementOutcome,
                    sameSourceImagesAtRecheck: sameSourceImages(image, src),
                  }),
                  imageHasLayoutBoxAtRecheck: image.getClientRects().length > 0,
                  imageSourceChanged: (image.currentSrc || image.src) !== src,
                  imageCompleteAtRecheck: image.complete,
                  imageDecodedAtRecheck:
                    image.complete && image.naturalWidth > 0,
                  ...(resource !== null && !resource.startsWith("/")
                    ? {
                        externalImageFallback: describeExternalImageFallback(
                          event,
                          src,
                        ),
                        fallbackCopyTransfer,
                        markdownImageFallback:
                          describeMarkdownImageFallback(event),
                      }
                    : {}),
                }
              : {}),
            resourceLoadContext: {
              ...resourceContext,
              ...(image ? { imagePolicyBlock } : {}),
              ...(scriptOrLink
                ? { assetStaysConnected: target.isConnected }
                : {}),
              ...(script ? { scriptSourceChanged: script.src !== src } : {}),
              ...(image && !completed
                ? {
                    imageConnectedAtPagehide: image.isConnected,
                    imageSourceChangedAtPagehide:
                      (image.currentSrc || image.src) !== src,
                    imageDecodedAtPagehide:
                      image.complete && image.naturalWidth > 0,
                  }
                : {}),
              documentReadyStateAtRecheck: getReadyState(),
              visibilityAtRecheck: getVisibilityState(),
              // Teardown, BFCache, offline, device sleep or a frozen page,
              // named by the one module that decides it for every reporter.
              ...pageLifecycle().lifecycleEvidence({
                startedAt: resourceFailedAt,
                failedAt: resourceFailedAt,
              }),
              failedTransferAtRecheck: failedTransferAtRecheck
                ? { ...failedTransferAtRecheck }
                : null,
              ...(imageRetryReport !== null && {
                imageRetry: imageRetryReport,
              }),
              nearbyHttpFailure:
                nearbyBrowserTransportFailure("http", resourceFailedAt) ?? null,
              nearbyWebSocketFailure:
                nearbyBrowserTransportFailure("websocket", resourceFailedAt) ??
                null,
            },
            ...(hiddenUnansweredImage || hiddenAbortedEdgeImage
              ? {
                  retriedWhenVisible: visibleRetryStartedAt !== null,
                  ...(visibleRetryStartedAt !== null && {
                    visibleRetryElapsedMs: Math.round(
                      performance.now() - visibleRetryStartedAt,
                    ),
                  }),
                }
              : {}),
            ...(retryAfterFailure !== null ? { retryAfterFailure } : {}),
            ...(copyRetryAfterHidden !== null ? { copyRetryAfterHidden } : {}),
            ...(completed
              ? {
                  recoveredLater,
                  recheckAfterMs:
                    failedAt !== null &&
                    (retriedImage ||
                      neverRequested ||
                      stylePreloadRepaired !== null)
                      ? Math.round(performance.now() - failedAt)
                      : RESOURCE_RECHECK_MS,
                }
              : { recheckInterruptedBy: "pagehide", pagehidePersisted }),
            ...(webpackPagehide && {
              pagehideAfterFailureMs: Math.max(
                0,
                Date.now() - resourceFailedAt,
              ),
              webpackRetryAtPagehide:
                webpackRetryAtPagehide === null
                  ? "unobserved"
                  : webpackRetryAtPagehide.retryStartedAt === null
                    ? "waiting-for-readiness"
                    : "started",
            }),
            ...(chunkRetrySettledAt !== null
              ? {
                  chunkRetry: "failed",
                  ...describeChunkRetry(
                    chunkRetryFor(resource),
                    resourceFailedAt,
                  ),
                }
              : {}),
          },
        );
      };
      const retryResource = (element: HTMLElement): void => {
        if (image && element === image) {
          imageRetryStartedAt = performance.now();
          const settleImage = (imageEvent: Event): void => {
            if (!imageEvent.isTrusted) {
              return;
            }
            if ((image.currentSrc || image.src) === src) {
              imageRetrySettlement ??= {
                outcome: imageEvent.type === "load" ? "load" : "error",
                at: performance.now(),
              };
            }
            if (timer !== null) {
              clearTimeout(timer);
              timer = null;
            }
            if (imageEvent.type === "load") {
              reportRecheck(true);
            } else {
              // Give the component its existing recheck window to render a fallback.
              timer = setTimeout(
                () => reportRecheck(true),
                RESOURCE_RECHECK_MS,
              );
            }
          };
          image.addEventListener("load", settleImage);
          image.addEventListener("error", settleImage);
          removeImageRetryListeners = (): void => {
            image.removeEventListener("load", settleImage);
            image.removeEventListener("error", settleImage);
          };
        }
        resourceRetry = reloadFailedResource(element);
        timer = setTimeout(() => {
          timer = null;
          // A slow image can still be downloading. Its load/error event will
          // settle the retry, while pagehide still records an interruption.
          if (!image || !isImageRetryAwaitingLoad(image, src)) {
            reportRecheck(true);
          }
        }, RESOURCE_RECHECK_MS);
      };
      // chunk-load-retry downloads a chunk that got no answer once more. If
      // that load succeeds, every importer received the module and the page
      // never saw the failure. If it fails, the importer reports it (chunk
      // reload), so the usual recheck window starts from that second failure.
      /**
       * Firefox stops loads when a navigation starts and fires pagehide only
       * once the next document answers (prod I1DcYI0k5R2Ym9y6: 2.1 s later,
       * just after this report). A load the browser refused waits for that.
       */
      const reportUnlessLeaving = (refusedByBrowser: boolean): void => {
        const leftMs = resourceFailedAt + NAVIGATION_LEAD_MS - Date.now();
        if (refusedByBrowser && leftMs > 0) {
          timer = setTimeout(() => reportRecheck(true), leftMs);
        } else {
          reportRecheck(true);
        }
      };
      const recheckAfterChunkRetry = (): void => {
        timer = null;
        const retry =
          script && applicationBundle ? chunkRetryFor(resource) : null;
        if (retry === null) {
          reportUnlessLeaving(neverRequested);
          return;
        }
        if (
          retry.retryStartedAt !== null &&
          resourceFailedAt >= retry.retryStartedAt
        ) {
          // The retry's own element: the first failure reports both attempts.
          reported = true;
          removePageHide();
          logger.debug(
            "Resource failed to load: <script> retry attempt, reported with the first failure",
            { resource },
          );
          return;
        }
        void (async (): Promise<void> => {
          const recovered = await retry.settlement;
          if (reported) {
            return;
          }
          if (!recovered) {
            chunkRetrySettledAt = Date.now();
            timer = setTimeout(
              () => reportUnlessLeaving(chunkRetryRefused(retry)),
              RESOURCE_RECHECK_MS,
            );
            return;
          }
          reported = true;
          removeVisibilityRecheck?.();
          removeVisibilityRecheck = null;
          removePageHide();
          logger.info(OperationalOutcome.CHUNK_RETRY_RECOVERED);
        })();
      };
      if (hiddenAbortedEdgeImage || hiddenUnansweredImage) {
        removeVisibilityRecheck = whenResourceRetryReady(() => {
          // A restored document can already be visible but still offline.
          // Keep the preview pending until the browser can issue the read.
          if (
            image?.isConnected &&
            image.getAttribute("src") &&
            failedImageStillSelected() &&
            imagePolicyBlockAt(src, failedAt) === null &&
            !resourceRecovered(target, src, failedAt)
          ) {
            visibleRetryStartedAt = performance.now();
            retryResource(image);
          } else {
            timer = setTimeout(() => reportRecheck(true), RESOURCE_RECHECK_MS);
          }
        });
      } else if (retryableStylePreload && src !== null && event.isTrusted) {
        // At once: the page may need the file before a recheck is due.
        retryAfterFailure = "sent";
        void (async (): Promise<void> => {
          stylePreloadRepaired = await repairFailedStylePreload(src);
          reportRecheck(true);
        })();
      } else {
        timer = setTimeout(recheckAfterChunkRetry, RESOURCE_RECHECK_MS);
      }
      const removePageHide = pageLifecycle().onPageLifecycle(
        "pagehide",
        (transition) => {
          // BFCache retains this element and its recovery listeners. A
          // navigation that destroys the document still closes the report.
          if (
            transition.persisted === true &&
            image?.isConnected &&
            (hiddenAbortedEdgeImage ||
              hiddenUnansweredImage ||
              retryAfterFailure === "waiting" ||
              copyRetryAfterHidden !== null ||
              removeFallbackListeners !== null)
          ) {
            return;
          }
          reportRecheck(false, transition.persisted === true);
        },
      );
    }
    return;
  }
  const error = event.error instanceof Error ? event.error : null;
  if (error && !claimErrorReport(error)) {
    return;
  }
  const file = describeUrl(event.filename);
  const navigation = navigationTimingEvidence();
  const fromPageDocument =
    file !== null && file === describeUrl(getCurrentUrl());
  const fromNavigationDocument =
    file !== null && file === navigation.documentNavigationPath;
  const documentExecutingScript =
    event.isTrusted && (fromPageDocument || fromNavigationDocument)
      ? executingScriptEvidence()
      : null;
  const linkedRequestFailure = error && browserRequestFailureEvidence(error);
  const context = {
    source: "window.onerror",
    file,
    line: event.lineno,
    column: event.colno,
    pageBuildId: currentBuildId(),
    ...navigation,
    browserTransportDetail: {
      ...routeRenderTransportEvidence(Date.now()),
      ...(documentExecutingScript && { documentExecutingScript }),
      ...(linkedRequestFailure && { linkedRequestFailure }),
    },
    // After a client navigation an inline script can still name the initial HTML URL.
    fromPageDocument,
    fromNavigationDocument,
  };
  if (error) {
    const braveWalletParams: BraveWalletInjectionParams = {
      isTrusted: event.isTrusted,
      fromDocument: fromPageDocument || fromNavigationDocument,
      lineno: event.lineno,
      colno: event.colno,
      filename: event.filename,
      errorName: error.name,
      errorMessage: error.message,
      errorStack: error.stack,
      userAgent: getUserAgent(),
      maxTouchPoints: getMaxTouchPoints(),
    };
    const braveWalletMismatches =
      braveWalletInjectionMismatches(braveWalletParams);
    if (braveWalletMismatches.length === 0) {
      logger.info(OperationalOutcome.BRAVE_WALLET_EXCEPTION);
      return;
    }
    if (
      isInjectedSnippetHelperException({
        isTrusted: event.isTrusted,
        errorName: error.name,
        errorMessage: error.message,
        errorStack: error.stack,
      })
    ) {
      logger.info(OperationalOutcome.INJECTED_SNIPPET_EXCEPTION, {
        source: "window.onerror",
        helperGlobal: injectedSnippetGlobal(error.name, error.message),
      });
      return;
    }
    const attributed = attributeErrorSource({
      message: error.message,
      filename: event.filename,
      lineno: event.lineno,
      stack: error.stack,
    });
    if (
      recordExtensionException(
        logger,
        "window.onerror",
        attributed,
        error.message,
        error.stack,
        event.filename,
      )
    ) {
      return;
    }
    const navigationDocumentUrl = navigation.documentNavigationPath
      ? `${getCurrentOrigin()}${navigation.documentNavigationPath}`
      : undefined;
    // Brave for iOS reader failures (prod 9E610KoucEvEmM8Z) go through the
    // same strict rule as every other host-injected script: exact
    // `window.__firefox__.<helper>` read and a document-only stack. The info
    // row keeps `injectedBy` so the vendor stays countable; any app or
    // extension frame stays an error.
    if (
      isHostWebViewBridgeException({
        isTrusted: event.isTrusted,
        fromDocument: fromPageDocument || fromNavigationDocument,
        errorName: error.name,
        errorMessage: error.message,
        attributed,
        stack: error.stack,
        documentUrls: [getCurrentUrl(), navigationDocumentUrl],
        userAgent: getUserAgent(),
      })
    ) {
      const fallbackInjectedGlobal =
        error.message === "Can't find variable: CONFIG"
          ? "CONFIG"
          : error.message === "Can't find variable: currentInset"
            ? "currentInset"
            : null;
      logger.info(OperationalOutcome.WEBVIEW_BRIDGE_EXCEPTION, {
        source: "window.onerror",
        injectedGlobal: attributed.injectedGlobal ?? fallbackInjectedGlobal,
        injectedBy:
          attributed.injectedBy ??
          (fallbackInjectedGlobal !== null ? X_IOS_CONFIG_INJECTOR : null),
      });
      return;
    }
    if (isChunkLoadError(error)) {
      handleChunkLoadFailure(logger, {
        source: "window.onerror",
        error,
        context,
      });
      return;
    }
    // A lost request is a rejected promise. As an error event it comes from
    // React: the data of a navigation broke off while the page rendered, no
    // boundary of ours caught it, and the whole page is gone (prod
    // n9wnnihth2X_ls6R: /user/signup on a phone, "network error"). The error
    // stays an error, with what is known about the broken read: the reload
    // helps the person and proves nothing about the cause.
    if (
      event.isTrusted &&
      attributed.errorSource === "our-bundle" &&
      isRouteFetchFailure(error)
    ) {
      const at = Date.now();
      logger.error(`Uncaught error: ${error.message}`, {
        ...context,
        ...navigationTimingEvidence(),
        browserTransportDetail: {
          ...routeRenderTransportEvidence(at),
          navigationData: navigationDataEvidence(at),
          exceptionStackShape: readExceptionStackShape(error.stack),
        },
      });
      handleChunkLoadFailure(logger, {
        source: "window.onerror:route-fetch",
        error,
        context,
      });
      return;
    }
    const dom =
      fromPageDocument ||
      fromNavigationDocument ||
      error.name === "RangeError" ||
      error.message.startsWith("Minified React error #")
        ? getDomEnvironmentHints()
        : null;
    const currentPathname = getCurrentPathname();
    const inPlaceScriptTranslated =
      dom !== null &&
      isHydrationTextMismatch(error.message) &&
      hasInPlaceChromeScriptTranslation(
        typeof document === "undefined" ? null : document,
        currentPathname,
      );
    if (
      dom &&
      isTranslatedPageHydrationMismatch({
        errorMessage: error.message,
        translatedClass: dom.translatedClass,
        fontWrapperCount: dom.fontWrapperCount,
        extensionMarkers: dom.extensionMarkers,
        htmlLang: dom.htmlLang,
        pathname: currentPathname,
        inPlaceScriptTranslated,
        browserLanguage: getLanguage(),
      })
    ) {
      logger.info(OperationalOutcome.TRANSLATED_HYDRATION_MISMATCH, {
        source: "window.onerror",
        browserLanguage: getLanguage(),
        fontWrapperCount: dom.fontWrapperCount,
        extensionMarkers: dom.extensionMarkers,
        htmlLang: dom.htmlLang,
        ...(inPlaceScriptTranslated ? { inPlaceScriptTranslated: true } : {}),
      });
      return;
    }
    if (
      dom &&
      !attributed.chromeIosTranslationFailure &&
      isBrowserTranslatorRecursionException({
        isTrusted: event.isTrusted,
        errorName: error.name,
        errorMessage: error.message,
        stack: error.stack,
        translatedClass: dom.translatedClass,
        extensionMarkers: dom.extensionMarkers,
      })
    ) {
      logger.info(OperationalOutcome.TRANSLATOR_RECURSION_EXCEPTION, {
        source: "window.onerror",
        fontWrapperCount: dom.fontWrapperCount,
      });
      return;
    }
    const nextRedirect = parseNextRedirectFlightError(error);
    if (nextRedirect !== null) {
      logger.info(OperationalOutcome.NEXT_REDIRECT_FLIGHT_ERROR, {
        source: "window.onerror",
        redirectType: nextRedirect.redirectType,
        redirectStatus: nextRedirect.redirectStatus,
      });
      return;
    }
    if (
      recordChromeIosTranslatorFailure(logger, "window.onerror", attributed)
    ) {
      return;
    }
    const report = sourceReport("Uncaught error", error.message, attributed);
    const mismatchKind = hydrationMismatchKind(error.message);
    const componentStack = mismatchKind
      ? recoverableComponentStack(error)
      : undefined;
    const foreignPage = foreignPageEvidence(
      attributed,
      null,
      getCurrentPathname(),
    );
    const inlineElse =
      error.name === "SyntaxError" &&
      /Unexpected token ['"]?else\b/.test(error.message) &&
      event.lineno === 1 &&
      event.colno > 0 &&
      (fromPageDocument || fromNavigationDocument)
        ? inlineElseScriptEvidence(event.colno)
        : null;
    if (
      isAndroidWebViewInjectedElseSyntaxError({
        isTrusted: event.isTrusted,
        fromDocument: fromPageDocument || fromNavigationDocument,
        errorName: error.name,
        errorMessage: error.message,
        lineno: event.lineno,
        colno: event.colno,
        userAgent: getUserAgent(),
        stack: error.stack,
        inlineElse,
      })
    ) {
      logger.info(OperationalOutcome.WEBVIEW_BRIDGE_EXCEPTION, {
        source: "window.onerror",
        injectedGlobal: null,
        injectedBy: "android-webview-evaluate-javascript",
        line: event.lineno,
        column: event.colno,
        ...(inlineElse ?? {}),
      });
      return;
    }
    // A script can transfer successfully and fail during parsing, so it
    // never fires the resource-error handler that records asset timing.
    const unparsedBundle =
      event.isTrusted &&
      error.name === "SyntaxError" &&
      attributed.errorSource === "our-bundle" &&
      scriptLocationEvidence(event.filename, getCurrentOrigin())?.kind ===
        "application-bundle";
    const scriptRequest = unparsedBundle
      ? applicationScriptRequest(event.filename)
      : null;
    const stackOverflow = isStackOverflow(error.message)
      ? stackOverflowEvidence()
      : null;
    const metadata: Record<string, LoggerMetadata> = {
      ...context,
      ...(stackOverflow
        ? { browserFailureFacts: stackOverflowFacts(stackOverflow) }
        : {}),
      ...report.meta,
      ...(componentStack ? { componentStack } : {}),
      browserTransportDetail: {
        ...context.browserTransportDetail,
        exceptionStackShape: readExceptionStackShape(error.stack),
        ...(stackOverflow ? { stackOverflow } : {}),
        ...(unparsedBundle
          ? {
              scriptElement:
                scriptRequest === null
                  ? null
                  : scriptElementRequestEvidence(scriptRequest),
              bundleSyntaxTiming: resourceTiming(
                event.filename,
                undefined,
                event.timeStamp,
              ),
            }
          : {}),
        ...(mismatchKind ? { hydrationMismatchKind: mismatchKind } : {}),
      },
      ...renderLoopMetadata(error.message),
      ...reactReentryMetadata(error.message),
      ...(attributed.errorSource === "our-bundle"
        ? reactHeadRemovalMetadata(error.message)
        : {}),
      ...serverRenderErrorEvidence(error),
      ...(inlineElse ?? {}),
      ...(foreignPage ?? {}),
      // A wallet-injection message that did not match the Brave iOS
      // signature: name the failed predicates so the next row explains it.
      ...(attributed.injectedGlobal === "ethereum"
        ? { braveWalletMismatch: braveWalletMismatches.join(",") }
        : {}),
      extensionOrigin: extensionOrigin(error.stack),
      browserStackEvidence: browserStackEvidence(error.stack),
      ...(dom
        ? {
            translatedClass: dom.translatedClass,
            fontWrapperCount: dom.fontWrapperCount,
            extensionMarkers: dom.extensionMarkers,
            // Translators rewrite <html lang> to the target language.
            htmlLang: dom.htmlLang,
            googleSearchApp: /\bGSA\//.test(getUserAgent()),
          }
        : {}),
    };
    if (unparsedBundle) {
      const position = { line: event.lineno, column: event.colno };
      reportWithScriptCopies(
        scriptRequest === null ? [] : [scriptRequest],
        (scriptCopies) =>
          logger.error(report.text, error, {
            ...metadata,
            browserFailureFacts: scriptCopyFacts(scriptCopies, position),
            receivedScripts: receivedScripts(scriptCopies),
          }),
        position,
      );
    } else {
      logger.error(report.text, error, metadata);
    }
    if (dom && isHydrationTextMismatch(error.message)) {
      // An untranslated page failed hydration: name the node (structure
      // only, no text) so the next row says which component to fix.
      const route = getCurrentPathname();
      const browserLanguage = getLanguage();
      const browserEnvironment = readHydrationClientEnvironment();
      const rejectedDom = takeRejectedServerDom();
      void locateHydrationMismatch(
        getCurrentUrl(),
        (evidence, htmlLang, { rejectedText, ...receipt }) => {
          const buildMismatch =
            receipt.clientBuildId !== null &&
            receipt.comparisonBuildId !== null &&
            receipt.clientBuildId !== receipt.comparisonBuildId;
          if (!buildMismatch && hasTranslatedScriptChanges(evidence)) {
            logger.info(OperationalOutcome.TRANSLATED_HYDRATION_MISMATCH, {
              source: "hydration-locate",
              route,
              changedCount: evidence.changedCount,
              differenceCount: evidence.differenceCount,
              inPlaceScriptTranslated: true,
            });
            return;
          }
          logger.warn("[client] Hydration mismatch located", {
            route,
            errorMessage: error.message.slice(0, 40),
            // The comparison fetch may land on the other release in a
            // rolling update. Its DOM changes cannot explain this hydration.
            ...(buildMismatch
              ? { hydrationComparisonSkipped: "different-build" }
              : {
                  serverTextNodes: evidence.serverTextNodes,
                  clientTextNodes: evidence.clientTextNodes,
                  differenceCount: evidence.differenceCount,
                  changedCount: evidence.changedCount,
                  differences: JSON.stringify(evidence.differences),
                }),
            ...browserEnvironment,
            browserLanguage,
            browserTransportDetail: {
              ...navigation,
              ...(mismatchKind ? { hydrationMismatchKind: mismatchKind } : {}),
              ...(rejectedText ? { rejectedText } : {}),
              hydrationHtmlLang: htmlLang,
              hydrationComparison: receipt,
            },
          });
        },
        componentStack ? { dom: rejectedDom, componentStack } : null,
      );
    }
    return;
  }
  // Browsers can hide an uncaught script exception's source and stack.
  const opaqueCrossOrigin = !event.filename && event.lineno === 0;
  const message = event.message || "unknown";
  const attributed = attributeErrorSource({
    message,
    filename: event.filename,
    lineno: event.lineno,
  });
  if (recordChromeIosTranslatorFailure(logger, "window.onerror", attributed)) {
    return;
  }
  const report = sourceReport("Uncaught error", message, attributed);
  const opaqueScriptTiming =
    attributed.errorSource === "opaque-cross-origin"
      ? readOpaqueScriptTiming()
      : null;
  const opaqueDom = opaqueCrossOrigin ? getDomEnvironmentHints() : null;
  const opaqueDiag = opaqueDom
    ? collectOpaqueCrossOriginDiagnostics(
        getUserAgent(),
        opaqueDom,
        getMaxTouchPoints(),
      )
    : null;
  const foreignPage = foreignPageEvidence(
    attributed,
    opaqueDiag?.opaqueErrorHint ?? null,
    getCurrentPathname(),
  );
  const scriptElementLoads =
    attributed.errorSource === "opaque-cross-origin"
      ? opaqueScriptElementLoads()
      : null;
  const opaqueExecutingScript =
    attributed.errorSource === "opaque-cross-origin" && event.isTrusted
      ? executingScriptEvidence()
      : null;
  const opaqueEvidence = {
    isTrusted: event.isTrusted,
    message,
    filename: event.filename,
    lineno: event.lineno,
    colno: event.colno,
    hasErrorObject: Boolean(event.error),
    errorSource: attributed.errorSource,
    opaqueDiag,
    opaqueScriptTiming,
    scriptElementLoads: scriptElementLoads?.latest ?? [],
    executingScript: opaqueExecutingScript,
  };
  if (isIosBraveOpaqueScriptError(opaqueEvidence)) {
    logger.info(
      opaqueDiag?.opaqueErrorHint === "ios-opera-webkit"
        ? OperationalOutcome.IOS_OPERA_OPAQUE_SCRIPT_ERROR
        : OperationalOutcome.IOS_BRAVE_OPAQUE_SCRIPT_ERROR,
      {
        source: "window.onerror",
        opaqueErrorHint: opaqueDiag?.opaqueErrorHint ?? null,
        pageOccurrence: foreignPage?.pageOccurrence ?? null,
      },
    );
    return;
  }
  if (isHostInjectedOpaqueScriptError(opaqueEvidence)) {
    logger.info(OperationalOutcome.EXTENSION_EXCEPTION, {
      source: "window.onerror",
      extensionFailureKind: "host-injected-opaque-script",
      opaqueErrorHint: opaqueDiag?.opaqueErrorHint ?? null,
      pageOccurrence: foreignPage?.pageOccurrence ?? null,
    });
    return;
  }
  if (
    opaqueDom &&
    isGoogleTranslateOpaqueScriptError({
      ...opaqueEvidence,
      translatedClass: opaqueDom.translatedClass,
      fontWrapperCount: opaqueDom.fontWrapperCount,
      extensionMarkers: opaqueDom.extensionMarkers,
    })
  ) {
    logger.info(OperationalOutcome.EXTENSION_EXCEPTION, {
      source: "window.onerror",
      extensionFailureKind: "google-translate-opaque-script",
      opaqueErrorHint: opaqueDiag?.opaqueErrorHint ?? null,
      pageOccurrence: foreignPage?.pageOccurrence ?? null,
    });
    return;
  }
  if (
    isMqqBrowserInjectedOpaqueScriptError({
      ...opaqueEvidence,
      userAgent: getUserAgent(),
    })
  ) {
    logger.info(OperationalOutcome.EXTENSION_EXCEPTION, {
      source: "window.onerror",
      extensionFailureKind: "mqqbrowser-injected-opaque-script",
      opaqueErrorHint: opaqueDiag?.opaqueErrorHint ?? null,
      pageOccurrence: foreignPage?.pageOccurrence ?? null,
    });
    return;
  }
  if (
    isAndroidWebViewAssetLoaderOpaqueScriptError({
      ...opaqueEvidence,
      userAgent: getUserAgent(),
    })
  ) {
    logger.info(OperationalOutcome.EXTENSION_EXCEPTION, {
      source: "window.onerror",
      extensionFailureKind: "android-webview-asset-loader-opaque-script",
      opaqueErrorHint: opaqueDiag?.opaqueErrorHint ?? null,
      pageOccurrence: foreignPage?.pageOccurrence ?? null,
    });
    return;
  }
  const metadata = {
    ...context,
    ...report.meta,
    ...(foreignPage ?? {}),
    opaqueCrossOrigin,
    ...(attributed.errorSource === "opaque-cross-origin"
      ? {
          browserTransportDetail: {
            ...context.browserTransportDetail,
            opaqueErrorEventTrusted: event.isTrusted,
            opaqueScriptTiming,
            opaqueScriptElementLoads: scriptElementLoads,
            opaqueExecutingScript,
            ...(opaqueExecutingScript?.origin ===
            "https://appassets.androidplatform.net"
              ? { opaqueExecutingScriptHost: "android-webview-asset-loader" }
              : {}),
            opaqueInteraction: event.isTrusted ? readOpaqueInteraction() : null,
            opaqueNearbyHttp: event.isTrusted
              ? (browserTransportComparison("http", Date.now()) ?? null)
              : null,
          },
        }
      : {}),
    // DOM and timing observations can suggest a source. The error itself
    // does not identify a script.
    ...(opaqueDom && opaqueDiag
      ? {
          pageOrigin: opaqueDiag.pageOrigin,
          crossOriginScripts: opaqueDiag.crossOriginScripts,
          crossOriginScriptsWithoutCors:
            opaqueDiag.crossOriginScriptsWithoutCors,
          sameOriginScriptsWithoutCors: opaqueDiag.sameOriginScriptsWithoutCors,
          crossOriginIframes: opaqueDiag.crossOriginIframes,
          isEmbeddedDocument: opaqueDiag.isEmbeddedDocument,
          opaqueErrorHint: opaqueDiag.opaqueErrorHint,
          translatedClass: opaqueDom.translatedClass,
          fontWrapperCount: opaqueDom.fontWrapperCount,
          extensionMarkers: opaqueDom.extensionMarkers,
        }
      : {}),
    // The browser message provides no observer or observed element. These
    // surfaces narrow the available scenarios for a local reproduction.
    ...(message.includes("ResizeObserver loop")
      ? {
          radixPopperOpen:
            querySelector("[data-radix-popper-content-wrapper]") !== null,
          popperRole:
            querySelector(
              '[data-radix-popper-content-wrapper] :is([role="menu"],[role="listbox"],[role="dialog"],[role="tooltip"])',
            )?.getAttribute("role") ?? null,
          popperInsideScrollArea:
            querySelector(
              "[data-radix-scroll-area-viewport] [data-radix-popper-content-wrapper]",
            ) !== null,
          radixScrollArea:
            querySelector("[data-radix-scroll-area-viewport]") !== null,
          activeElement: describeActiveElement(),
        }
      : {}),
  };
  if (isResizeObserverLoopMessage(message)) {
    observeResizeObserverDelivery(event.isTrusted, (resizeObserverDelivery) => {
      // The loop notice is the browser's own text: a masked cross-origin
      // script error would read "Script error.". Firefox reports the notice
      // without a filename (prod b121ee8b), so "opaque" says nothing here.
      if (
        event.isTrusted &&
        isSettledResizeObserverDelivery(resizeObserverDelivery)
      ) {
        logger.info(OperationalOutcome.RESIZE_OBSERVER_SETTLED, {
          source: "window.onerror",
          elapsedMs: resizeObserverDelivery.elapsedMs ?? null,
        });
        return;
      }
      if (
        event.isTrusted &&
        isClosedPopperResizeObserverDelivery(resizeObserverDelivery)
      ) {
        logger.info(OperationalOutcome.RESIZE_OBSERVER_SETTLED, {
          source: "window.onerror",
          elapsedMs: resizeObserverDelivery.elapsedMs ?? null,
          endedBy: "popper-closed",
          observation: resizeObserverDelivery.observation,
        });
        return;
      }
      if (
        event.isTrusted &&
        isPopperFollowingItsTrigger(resizeObserverDelivery)
      ) {
        logger.info(OperationalOutcome.RESIZE_OBSERVER_SETTLED, {
          source: "window.onerror",
          elapsedMs: resizeObserverDelivery.elapsedMs ?? null,
          endedBy: "popper-followed-scroll",
          observation: resizeObserverDelivery.observation,
        });
        return;
      }
      // A second notice arrived before two frames while every surface was
      // stable or still resizing inside the shared 250 ms episode window
      // (prod f6a23b43, glK5KrM7A7NGZsFT): the next notice continues the same
      // deadline and decides. A loop that never settles still hits pagehide
      // or the shared 250 ms deadline and is reported.
      if (
        event.isTrusted &&
        (isStableResizeObserverRepeat(resizeObserverDelivery) ||
          isResizingResizeObserverRepeat(resizeObserverDelivery))
      ) {
        return;
      }
      logger.error(report.text, {
        ...metadata,
        browserTransportDetail: {
          ...context.browserTransportDetail,
          resizeObserverDelivery,
        },
      });
    });
    return;
  }
  logger.error(report.text, metadata);
}

/** A document URL cannot name the script. Record positional evidence without
 * reporting script text, which can contain private HTML payloads. */
function inlineElseScriptEvidence(column: number): {
  inlineScriptCount: number;
  inlineScriptsWithElseAtColumn: number;
} {
  let inlineScriptCount = 0;
  let inlineScriptsWithElseAtColumn = 0;
  const scripts =
    querySelector("html")?.querySelectorAll<HTMLScriptElement>("script");
  for (const script of scripts ?? []) {
    if (
      script.src ||
      (script.type &&
        !/^(module|text\/javascript|application\/javascript)$/i.test(
          script.type,
        ))
    ) {
      continue;
    }
    inlineScriptCount++;
    if (
      /\belse\b/.test(script.text.slice(Math.max(0, column - 2), column + 5))
    ) {
      inlineScriptsWithElseAtColumn++;
    }
  }
  return { inlineScriptCount, inlineScriptsWithElseAtColumn };
}

export type OpaqueCrossOriginHint =
  | "cross-origin-script-without-cors"
  | "cross-origin-script"
  | "google-translate-frame"
  | "ios-brave-webkit"
  | "ios-opera-webkit"
  | "ereader-qtwebengine"
  | "embedded-document"
  | "extension-or-content-script";

export interface OpaqueCrossOriginHintInput {
  crossOriginScripts: string;
  crossOriginScriptsWithoutCors: string;
  extensionMarkers: string;
  translatedClass: boolean;
  isEmbeddedDocument: boolean;
  userAgent: string;
  /** navigator.maxTouchPoints; iPadOS/iOS "desktop mode" reports a Mac UA. */
  maxTouchPoints?: number;
}

/**
 * Brave for iOS: the UA carries the Brave token on WebKit (no Chrome engine).
 * In "desktop mode" it reports a Macintosh UA (prod 2026-11-30, tab
 * 004b2502: same device, iPhone UA, then a Mac UA after switching); a touch
 * screen tells it apart from a real Mac.
 */
function isIosBraveWebKit(userAgent: string, maxTouchPoints: number): boolean {
  if (!/\bBrave\b/i.test(userAgent) || /\b(?:Chrome|CriOS)\//.test(userAgent)) {
    return false;
  }
  if (/\b(?:iPhone|iPad|iPod)\b/i.test(userAgent)) {
    return true;
  }
  return (
    /\bMacintosh\b/.test(userAgent) &&
    /\bAppleWebKit\//.test(userAgent) &&
    maxTouchPoints > 1
  );
}

/**
 * Opera for iOS (OPX, older OPT/OPiOS tokens) runs on WebKit and injects its
 * own WKUserScripts (ad blocker, wallet, AI helpers), whose exceptions WebKit
 * mutes like Brave's (prod 2026-12-10 PKlHAg: iPhone OPX/3.4.0, muted error
 * 13 ms after a button click, no cross-origin script or iframe on the page).
 */
function isIosOperaWebKit(userAgent: string): boolean {
  return (
    /\b(?:OPX|OPT|OPiOS)\//.test(userAgent) &&
    /\b(?:iPhone|iPad|iPod)\b/i.test(userAgent) &&
    !/\b(?:Chrome|CriOS)\//.test(userAgent)
  );
}

const INTERACTION_CAPTURE_WINDOW_MS = 10_000;
let lastTrustedInteraction: {
  type: "click" | "submit";
  control: string | null;
  path: string;
  at: number;
} | null = null;

function recordTrustedInteraction(
  event: Event,
  type: "click" | "submit",
): void {
  if (!event.isTrusted) {
    return;
  }
  const control =
    event.target instanceof Element
      ? event.target.closest("a,button,input,select,textarea,form")
      : null;
  lastTrustedInteraction = {
    type,
    control: control?.localName ?? null,
    path: getCurrentPathname(),
    at: performance.now(),
  };
}

function readOpaqueInteraction(): {
  type: "click" | "submit";
  control: string | null;
  samePath: boolean;
  ageMs: number;
} | null {
  if (lastTrustedInteraction === null) {
    return null;
  }
  const ageMs = Math.round(performance.now() - lastTrustedInteraction.at);
  if (ageMs > INTERACTION_CAPTURE_WINDOW_MS) {
    return null;
  }
  return {
    type: lastTrustedInteraction.type,
    control: lastTrustedInteraction.control,
    samePath: lastTrustedInteraction.path === getCurrentPathname(),
    ageMs,
  };
}

/**
 * Pure classification of the most likely source behind an opaque cross-origin
 * "Script error." so triage can distinguish missing CORS attributes on real
 * scripts from browser/WebView content-script injections (iOS Brave, eReaders,
 * translation overlays).
 */
export function inferOpaqueCrossOriginHint(
  input: OpaqueCrossOriginHintInput,
): OpaqueCrossOriginHint {
  if (input.crossOriginScriptsWithoutCors.length > 0) {
    return "cross-origin-script-without-cors";
  }
  if (input.crossOriginScripts.length > 0) {
    return "cross-origin-script";
  }
  if (isIosBraveWebKit(input.userAgent, input.maxTouchPoints ?? 0)) {
    return "ios-brave-webkit";
  }
  if (isIosOperaWebKit(input.userAgent)) {
    return "ios-opera-webkit";
  }
  if (
    /\beReader\b/i.test(input.userAgent) &&
    /\bQtWebEngine\b/i.test(input.userAgent)
  ) {
    return "ereader-qtwebengine";
  }
  if (
    input.translatedClass ||
    input.extensionMarkers.includes("googleTranslateFrame")
  ) {
    return "google-translate-frame";
  }
  if (input.isEmbeddedDocument) {
    return "embedded-document";
  }
  return "extension-or-content-script";
}

interface OpaqueCrossOriginDiagnostics {
  pageOrigin: string;
  crossOriginScripts: string;
  crossOriginScriptsWithoutCors: string;
  sameOriginScriptsWithoutCors: number;
  crossOriginIframes: string;
  isEmbeddedDocument: boolean;
  opaqueErrorHint: OpaqueCrossOriginHint;
}

type OpaqueScriptResource = Pick<
  PerformanceResourceTiming,
  "name" | "initiatorType" | "responseEnd"
> & {
  responseStatus?: number;
  serverTiming?: readonly Pick<
    PerformanceServerTiming,
    "name" | "description"
  >[];
};

type ScriptPolicy = "module" | "classic-cors" | "classic-no-cors" | "mixed";

type OpaqueScriptKind =
  | "applicationBundle"
  | "sameOriginScript"
  | "crossOriginScript"
  | "nonHttpScript";

type OpaqueScriptTiming = Record<
  OpaqueScriptKind,
  {
    responseEndAgeMs: number;
    responseStatus: number | null;
    initiator: string;
    domPolicy: ScriptPolicy | null;
    applicationAsset: string | null;
    edgeRequestId: string | null;
    scriptProxy: ReturnType<typeof scriptProxyFromFrame>;
  } | null
>;

/** Record the nearest observed transfers for each script kind. Resource timing
 * shows fetch completion, and may omit scripts injected by the browser. */
export function opaqueScriptTimingEvidence(
  entries: readonly OpaqueScriptResource[],
  pageOrigin: string,
  reportedAt: number,
  scripts?: Iterable<Pick<HTMLScriptElement, "src" | "type" | "crossOrigin">>,
): OpaqueScriptTiming {
  const domPolicies = new Map<string, ScriptPolicy>();
  for (const script of scripts ?? []) {
    if (!script.src) {
      continue;
    }
    const policy =
      script.type === "module"
        ? "module"
        : script.crossOrigin !== null
          ? "classic-cors"
          : "classic-no-cors";
    const previous = domPolicies.get(script.src);
    domPolicies.set(
      script.src,
      previous && previous !== policy ? "mixed" : policy,
    );
  }
  const latest: OpaqueScriptTiming = {
    applicationBundle: null,
    sameOriginScript: null,
    crossOriginScript: null,
    nonHttpScript: null,
  };
  for (const entry of entries) {
    if (
      (entry.initiatorType !== "script" && entry.initiatorType !== "link") ||
      !(entry.responseEnd > 0 && entry.responseEnd <= reportedAt)
    ) {
      continue;
    }
    let url: URL;
    try {
      url = new URL(entry.name);
    } catch {
      continue;
    }
    const applicationBundle =
      url.origin === pageOrigin &&
      isApplicationBundlePath(url.pathname) &&
      url.pathname.endsWith(".js");
    if (entry.initiatorType === "link" && !applicationBundle) {
      continue;
    }
    const kind = applicationBundle
      ? "applicationBundle"
      : url.protocol !== "https:" && url.protocol !== "http:"
        ? "nonHttpScript"
        : url.origin === pageOrigin
          ? "sameOriginScript"
          : "crossOriginScript";
    const age = reportedAt - entry.responseEnd;
    const previous = latest[kind];
    if (!previous || age < previous.responseEndAgeMs) {
      latest[kind] = {
        responseEndAgeMs: age,
        responseStatus: entry.responseStatus ?? null,
        initiator: entry.initiatorType,
        domPolicy: domPolicies.get(entry.name) ?? null,
        applicationAsset: applicationBundle ? url.pathname : null,
        edgeRequestId:
          url.origin === pageOrigin
            ? readEdgeRequestId(
                entry.serverTiming?.find(
                  ({ name }) => name === EDGE_REQUEST_TIMING_METRIC,
                )?.description,
              )
            : null,
        scriptProxy: scriptProxyFromFrame(entry.name),
      };
    }
  }
  for (const sample of Object.values(latest)) {
    if (sample) {
      sample.responseEndAgeMs = Math.round(sample.responseEndAgeMs);
    }
  }
  return latest;
}

type ScriptElementLoad = NonNullable<
  ReturnType<typeof scriptLocationEvidence>
> & {
  script: WeakRef<HTMLScriptElement> | null;
  loadedAt: number;
  policy: Exclude<ScriptPolicy, "mixed">;
};

const latestScriptLoads = new Map<
  ScriptElementLoad["kind"],
  ScriptElementLoad
>();
let scriptLoadCaptureStartedAtMs: number | null = null;

function recordScriptElementLoad(event: Event): void {
  if (!event.isTrusted || !(event.target instanceof HTMLScriptElement)) {
    return;
  }
  const script = event.target;
  const origin = getCurrentOrigin();
  const loadedAt = performance.now();
  recordApplicationScriptElementLoad(script, origin, loadedAt);
  const location = scriptLocationEvidence(script.src, origin);
  if (!location || location.kind === "inline") {
    return;
  }
  latestScriptLoads.set(location.kind, {
    ...location,
    script: typeof WeakRef === "undefined" ? null : new WeakRef(script),
    loadedAt,
    policy:
      script.type === "module"
        ? "module"
        : script.crossOrigin !== null
          ? "classic-cors"
          : "classic-no-cors",
  });
}

/** Element load observations complement transfer timing. They can survive
 * removal of a script from the DOM, and do not identify the throwing script. */
function opaqueScriptElementLoads(): {
  captureStartedAtMs: number | null;
  latest: {
    kind: ScriptElementLoad["kind"];
    origin: string | null;
    applicationAsset: string | null;
    nonHttpScheme?: string;
    loadAgeMs: number;
    connectedAtReport: boolean | null;
    policy: ScriptElementLoad["policy"];
  }[];
} {
  const reportedAt = performance.now();
  return {
    captureStartedAtMs: scriptLoadCaptureStartedAtMs,
    latest: Array.from(latestScriptLoads.values(), (load) => ({
      kind: load.kind,
      origin: load.origin,
      applicationAsset: load.applicationAsset,
      ...(load.nonHttpScheme && { nonHttpScheme: load.nonHttpScheme }),
      loadAgeMs: Math.round(reportedAt - load.loadedAt),
      connectedAtReport: load.script?.deref()?.isConnected ?? null,
      policy: load.policy,
    })),
  };
}

function readOpaqueScriptTiming(): OpaqueScriptTiming | null {
  try {
    if (typeof PerformanceResourceTiming === "undefined") {
      return null;
    }
    const reportedAt = performance.now();
    const entries = performance
      .getEntriesByType("resource")
      .filter((entry) => entry instanceof PerformanceResourceTiming);
    const scripts =
      querySelector("html")?.querySelectorAll<HTMLScriptElement>("script[src]");
    return opaqueScriptTimingEvidence(
      entries,
      getCurrentOrigin(),
      reportedAt,
      scripts,
    );
  } catch {
    return null;
  }
}

/** Inspect DOM scripts, iframes, and CORS attributes when an opaque Script error fires. */
function collectOpaqueCrossOriginDiagnostics(
  userAgent: string,
  domHints: ReturnType<typeof getDomEnvironmentHints>,
  maxTouchPoints: number,
): OpaqueCrossOriginDiagnostics {
  const pageOrigin = getCurrentOrigin();
  const crossOriginScripts = crossOriginScriptOrigins();
  const missingCorsOrigins = new Set<string>();
  let sameOriginScriptsWithoutCors = 0;
  const iframeOrigins = new Set<string>();
  try {
    const scripts =
      querySelector("html")?.querySelectorAll<HTMLScriptElement>("script[src]");
    for (const script of scripts ?? []) {
      if (!script.src) {
        continue;
      }
      let origin: string;
      try {
        origin = new URL(script.src, pageOrigin).origin;
      } catch {
        continue;
      }
      if (origin === "null") {
        continue;
      }
      const hasCors = Boolean(
        script.getAttribute("crossorigin") !== null || script.crossOrigin,
      );
      if (origin === pageOrigin) {
        if (!hasCors) {
          sameOriginScriptsWithoutCors++;
        }
      } else if (!hasCors && missingCorsOrigins.size < 8) {
        missingCorsOrigins.add(origin);
      }
    }
    const iframes =
      querySelector("html")?.querySelectorAll<HTMLIFrameElement>("iframe[src]");
    for (const iframe of iframes ?? []) {
      if (iframeOrigins.size >= 4) {
        break;
      }
      if (!iframe.src) {
        continue;
      }
      try {
        const origin = new URL(iframe.src, pageOrigin).origin;
        if (origin !== "null" && origin !== pageOrigin) {
          iframeOrigins.add(origin);
        }
      } catch {
        // Ignore unparseable iframe src
      }
    }
  } catch {
    // Diagnostics must never throw
  }
  let isEmbeddedDocument = false;
  try {
    isEmbeddedDocument =
      globalThis.top !== undefined && globalThis.top !== globalThis.self;
  } catch {
    isEmbeddedDocument = true;
  }
  const crossOriginScriptsWithoutCors = [...missingCorsOrigins].join(", ");
  return {
    pageOrigin,
    crossOriginScripts,
    crossOriginScriptsWithoutCors,
    sameOriginScriptsWithoutCors,
    crossOriginIframes: [...iframeOrigins].join(", "),
    isEmbeddedDocument,
    opaqueErrorHint: inferOpaqueCrossOriginHint({
      crossOriginScripts,
      crossOriginScriptsWithoutCors,
      extensionMarkers: domHints.extensionMarkers,
      translatedClass: domHints.translatedClass,
      isEmbeddedDocument,
      userAgent,
      maxTouchPoints,
    }),
  };
}

/** Origins of cross-origin scripts on the page (max 8).
 * Timing history can be unavailable or evict older scripts. */
function crossOriginScriptOrigins(): string {
  try {
    const origins = new Set<string>();
    for (const entry of performance.getEntriesByType("resource")) {
      if (
        !(entry instanceof PerformanceResourceTiming) ||
        entry.initiatorType !== "script"
      ) {
        continue;
      }
      const origin = new URL(entry.name).origin;
      if (origin !== getCurrentOrigin()) {
        origins.add(origin);
      }
      if (origins.size >= 8) {
        break;
      }
    }
    const scripts =
      querySelector("html")?.querySelectorAll<HTMLScriptElement>("script[src]");
    for (const script of scripts ?? []) {
      if (origins.size >= 8) {
        break;
      }
      if (script.src) {
        const origin = new URL(script.src).origin;
        if (origin !== "null" && origin !== getCurrentOrigin()) {
          origins.add(origin);
        }
      }
    }
    return [...origins].join(", ");
  } catch {
    return "";
  }
}

/** tag#id of the focused element (what the user was interacting with). */
function describeActiveElement(): string | null {
  const active = querySelector(":focus");
  if (!(active instanceof HTMLElement)) {
    return null;
  }
  return `${active.tagName.toLowerCase()}${active.id ? `#${active.id}` : ""}`;
}

const EXTENSION_API_INVALID_CALL =
  /^(?:Error: )?Invalid call to [A-Za-z][\w.]*\(\)\./;

/**
 * WebKit hides the script URL of an extension's own code as
 * `webkit-masked-url://hidden/`. A rejection whose every frame is masked and
 * whose message is the WebExtension API's "Invalid call to <api>()" error is
 * the extension calling its own browser API (prod p_VjjPSR1eY00JCo: Edge iOS,
 * `menus.update()`, zero application frames).
 */
export function isMaskedExtensionApiRejection(
  message: string,
  stack: string | null | undefined,
): boolean {
  if (!EXTENSION_API_INVALID_CALL.test(message) || !stack) {
    return false;
  }
  const lines = stack
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  return (
    lines.length > 0 &&
    lines.every((line) => line.includes("webkit-masked-url://hidden/"))
  );
}

/**
 * A rejection that is NOT an `instanceof window.Error` in the page realm, yet
 * has `reasonClass === "Error"` (a genuine Error constructed in a foreign JS
 * realm, such as a Safari Web Extension's isolated content-script world) and
 * whose every stack frame is WebKit's `webkit-masked-url://hidden/` (zero app,
 * document, or same-origin frames; prod ByZpizHdwZ6qLt8n: iOS Safari
 * obfuscated extension TypeError).
 */
export function isCrossRealmMaskedExtensionRejection(details: {
  reasonClass: string | null;
  reasonStack: string | null | undefined;
}): boolean {
  if (details.reasonClass !== "Error" || !details.reasonStack) {
    return false;
  }
  const lines = details.reasonStack
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines.length === 0) {
    return false;
  }
  const shape = exceptionStackShape(details.reasonStack, "");
  return (
    !shape.sampleCapped &&
    shape.frameCount > 0 &&
    shape.frameCount === shape.frameKinds["browser-masked"] &&
    lines.every((line) => line.includes("webkit-masked-url://hidden/"))
  );
}

const NETWORK_FETCH_FAILURE =
  /^(?:TypeError: )?(?:Failed to fetch|Load failed|NetworkError when attempting to fetch resource\.?)$/;
const EXTENSION_FRAME =
  /\b(?:chrome|moz|safari-web)-extension:\/\/([A-Za-z0-9_-]+)\//;

/**
 * An extension that patches `window.fetch` forks the promise of every request
 * it wraps. When the network drops one, the extension's own fork rejects
 * unhandled (prod 4cf6e1b9: top frame in the extension's `window.fetch`
 * wrapper, a second extension's wrapper below it, our request's own failure
 * reported separately as a transport failure). The same holds for an error
 * the wrapper throws in its own code before our frames (prod
 * _qtcuGosDBxvzFpM 12-19 18:40: a wallet extension's `verifyMessageData`
 * structuredClone of our multipart FormData, DataCloneError, our request
 * went on with no failure row). A request of ours that fails is always
 * reported by callApi itself, so only the extension's fork is classified.
 * Returns the id of the extension whose frame is on top, or null when the
 * rejection is not that shape.
 */
export function extensionWrappedFetchFailure(
  message: string,
  stack: string | null | undefined,
): {
  extensionId: string;
  wrapperFrames: number;
  failure: "network" | "thrown-in-wrapper";
} | null {
  if (!stack) {
    return null;
  }
  const frames = stack
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.startsWith("at "));
  const top = frames[0] ? EXTENSION_FRAME.exec(frames[0]) : null;
  const isWrapper = (line: string): boolean =>
    line.startsWith("at window.fetch (") && EXTENSION_FRAME.test(line);
  const wrapperFrames = frames.filter(isWrapper).length;
  if (top?.[1] === undefined || wrapperFrames === 0) {
    return null;
  }
  if (NETWORK_FETCH_FAILURE.test(message.trim())) {
    return { extensionId: top[1], wrapperFrames, failure: "network" };
  }
  // Thrown in the wrapper's own code: every frame up to the first wrapper
  // frame is the extension's or a native one (`<anonymous>`).
  const firstWrapper = frames.findIndex(isWrapper);
  const ownCode = frames
    .slice(0, firstWrapper)
    .every(
      (line) => EXTENSION_FRAME.test(line) || line.includes("(<anonymous>)"),
    );
  return ownCode
    ? { extensionId: top[1], wrapperFrames, failure: "thrown-in-wrapper" }
    : null;
}

function recordExtensionWrappedFetchFailure(
  logger: EndpointLogger,
  message: string,
  stack: string | null | undefined,
): boolean {
  const failure = extensionWrappedFetchFailure(message, stack);
  if (!failure) {
    return false;
  }
  logger.info(OperationalOutcome.EXTENSION_EXCEPTION, {
    source: "unhandledrejection",
    extensionFailureKind:
      failure.failure === "network"
        ? "extension-wrapped-fetch-network-failure"
        : "extension-fetch-wrapper-threw",
    extensionId: failure.extensionId,
    extensionFetchWrapperFrames: failure.wrapperFrames,
  });
  return true;
}

function recordMaskedExtensionApiRejection(
  logger: EndpointLogger,
  message: string,
  stack: string | null | undefined,
): boolean {
  if (!isMaskedExtensionApiRejection(message, stack)) {
    return false;
  }
  logger.info(OperationalOutcome.EXTENSION_EXCEPTION, {
    source: "unhandledrejection",
    extensionName: null,
    extensionScheme: null,
    extensionFailureKind: "extension-api-invalid-call",
  });
  return true;
}

function recordCrossRealmMaskedExtensionRejection(
  logger: EndpointLogger,
  details: NonErrorRejectionDetails,
): boolean {
  if (!isCrossRealmMaskedExtensionRejection(details)) {
    return false;
  }
  logger.info(OperationalOutcome.EXTENSION_EXCEPTION, {
    source: "unhandledrejection",
    extensionName: null,
    extensionScheme: null,
    extensionFailureKind: "cross-realm-masked-error",
    errorName: details.reasonName ?? details.reasonClass,
  });
  return true;
}

function inlineMediaPlaybackRejectionEvidence(
  name: string | null,
  stack: string | null | undefined,
): {
  webKitInlineMediaPlayback?: {
    userActivation: ReturnType<typeof getUserActivation>;
    lastTrustedInteraction: ReturnType<typeof readOpaqueInteraction>;
  };
} {
  return isWebKitInlineMediaPlaybackRejection(name, stack)
    ? {
        webKitInlineMediaPlayback: {
          userActivation: getUserActivation(),
          lastTrustedInteraction: readOpaqueInteraction(),
        },
      }
    : {};
}

function fetchRejectionContext(
  message: string,
  promise: WeakKey | undefined,
  reason?: Error,
): Record<string, LoggerMetadata> | undefined {
  if (!NETWORK_FETCH_FAILURE.test(message.trim())) {
    return undefined;
  }
  return {
    fetchRejectionContext: {
      online: isOnline() ?? null,
      visibility: getVisibilityState(),
      documentReadyState: getReadyState(),
      linkedRequestFailure: browserRequestFailureEvidence(reason),
      fetchWrapper: foreignFetchWrapperEvidence(),
      rejectedPromise: ownPromiseName(promise),
    },
  };
}

export function translateRejectionSource(
  reasonSourceUrl: string | undefined,
  pageUrl: string,
): "unavailable" | "document" | "same-origin" | "other" {
  if (
    !reasonSourceUrl ||
    !URL.canParse(reasonSourceUrl) ||
    !URL.canParse(pageUrl)
  ) {
    return "unavailable";
  }
  const source = new URL(reasonSourceUrl);
  const page = new URL(pageUrl);
  source.hash = "";
  page.hash = "";
  if (source.href === page.href) {
    return "document";
  }
  return source.origin === page.origin ? "same-origin" : "other";
}

function chromeIosTranslateRequestEvidence(
  source: ErrorSourceResult,
  reasonSourceUrl?: string,
): Record<string, LoggerMetadata> {
  if (!source.chromeIosTranslateHtmlRejected) {
    return {};
  }
  return {
    translateHtmlRequest: {
      frame: source.chromeIosGoogleTranslateFrame ?? "unobserved",
      rejectionSource: translateRejectionSource(
        reasonSourceUrl,
        getCurrentUrl(),
      ),
      online: isOnline() ?? null,
      visibility: getVisibilityState(),
      documentReadyState: getReadyState(),
    },
  };
}

function handleUnhandledRejection(
  logger: EndpointLogger,
  event: {
    readonly reason?: Error | NonErrorRejectionReason;
    readonly promise?: WeakKey;
  },
): void {
  const { reason } = event;
  if (reason instanceof Error) {
    if (!claimErrorReport(reason)) {
      return;
    }
    const attributed = attributeErrorSource({
      message: reason.message,
      stack: reason.stack,
    });
    if (
      recordExtensionException(
        logger,
        "unhandledrejection",
        attributed,
        reason.message,
        reason.stack,
      ) ||
      recordMaskedExtensionApiRejection(logger, reason.message, reason.stack) ||
      recordExtensionWrappedFetchFailure(logger, reason.message, reason.stack)
    ) {
      return;
    }
    // Keep cancellation evidence even when Chromium omits the abort stack.
    if (reason.name === "AbortError") {
      const linkedRequestAbort = browserRequestAbortEvidence(reason) ?? null;
      const fetchWrapper = foreignFetchWrapperEvidence();
      // We cancelled this very request, wrote that down as we did it, and
      // handled its rejection. With `fetch` replaced, the only other holder of
      // that rejection is the wrapper's own promise chain. A replaced `fetch`
      // alone proves nothing.
      if (ownRequestAbort(reason) && fetchWrapper) {
        logger.info(OperationalOutcome.EXTENSION_EXCEPTION, {
          source: "unhandledrejection",
          extensionFailureKind: "foreign-fetch-wrapper-abort",
          linkedRequestAbort,
          fetchWrapper,
        });
        return;
      }
      logger.warn(`Unhandled promise rejection (abort): ${reason.message}`, {
        source: "unhandledrejection",
        errorName: reason.name,
        browserFailureFacts: abortFacts(
          ownPromiseName(event.promise),
          (linkedRequestAbort ?? []).map(({ phase }) => phase),
        ),
        browserTransportDetail: {
          ...navigationTimingEvidence(),
          ...routeRenderTransportEvidence(Date.now()),
          exceptionStackShape: readExceptionStackShape(reason.stack),
          linkedRequestAbort,
          fetchWrapper,
          // null: a promise derived from ours by code that is not ours.
          rejectedPromise: ownPromiseName(event.promise),
          recentMediaPlays: recentMediaPlayEvidence(),
          lastTrustedInteraction: readOpaqueInteraction(),
        },
      });
      return;
    }
    if (isChunkLoadError(reason)) {
      handleChunkLoadFailure(logger, {
        source: "unhandledrejection",
        error: reason,
      });
      return;
    }
    const skewedAsset = buildSkewedBundleAsset(reason);
    if (skewedAsset !== null) {
      // The page runs a replaced build and just executed the live build's
      // chunk: same guarded single reload as a stale chunk, so the page
      // starts on one build; a reload that does not help is still reported.
      handleChunkLoadFailure(logger, {
        source: "build-skew",
        error: reason,
        context: { skewedAsset },
      });
      return;
    }
    if (
      recordChromeIosTranslatorFailure(logger, "unhandledrejection", attributed)
    ) {
      return;
    }
    const report = sourceReport(
      "Unhandled promise rejection",
      reason.message,
      attributed,
    );
    const stackShape = readExceptionStackShape(reason.stack);
    const browserMasked =
      stackShape !== null &&
      stackShape.frameCount > 0 &&
      stackShape.frameKinds["browser-masked"] === stackShape.frameCount;
    logger.error(report.text, reason, {
      source: "unhandledrejection",
      ...report.meta,
      ...(foreignPageEvidence(attributed, null, getCurrentPathname()) ?? {}),
      browserTransportDetail: {
        ...navigationTimingEvidence(),
        ...routeRenderTransportEvidence(Date.now()),
        exceptionStackShape: stackShape,
        ...inlineMediaPlaybackRejectionEvidence(reason.name, reason.stack),
        ...fetchRejectionContext(reason.message, event.promise, reason),
        ...chromeIosTranslateRequestEvidence(attributed),
        ...(browserMasked
          ? {
              maskedRejection: {
                documentReadyState: getReadyState(),
                lastTrustedInteraction: readOpaqueInteraction(),
                recentScriptTiming: readOpaqueScriptTiming(),
              },
            }
          : {}),
      },
      ...renderLoopMetadata(reason.message),
      ...serverRenderErrorEvidence(reason),
      extensionOrigin: extensionOrigin(reason.stack),
      browserStackEvidence: browserStackEvidence(reason.stack),
    });
    return;
  }
  const details = describeNonErrorRejection(reason);
  if (details.reasonStack) {
    const attributed = attributeErrorSource({
      message: details.summary,
      stack: details.reasonStack,
    });
    if (
      recordExtensionException(
        logger,
        "unhandledrejection",
        attributed,
        details.summary,
        details.reasonStack,
      ) ||
      recordMaskedExtensionApiRejection(
        logger,
        details.summary,
        details.reasonStack,
      ) ||
      recordCrossRealmMaskedExtensionRejection(logger, details)
    ) {
      return;
    }
    const dom = getDomEnvironmentHints();
    if (
      !attributed.chromeIosTranslationFailure &&
      !attributed.chromeIosTranslateHtmlRejected &&
      isTranslatorInjectedRejection({
        stack: details.reasonStack,
        translatedClass: dom.translatedClass,
        fontWrapperCount: dom.fontWrapperCount,
        summary: details.summary,
      })
    ) {
      logger.info(OperationalOutcome.TRANSLATOR_SCRIPT_REJECTION, {
        source: "unhandledrejection",
        fontWrapperCount: dom.fontWrapperCount,
      });
      return;
    }
    if (
      recordChromeIosTranslatorFailure(logger, "unhandledrejection", attributed)
    ) {
      return;
    }
    const report = sourceReport(
      "Unhandled promise rejection",
      details.summary,
      attributed,
    );
    logger.error(report.text, {
      source: "unhandledrejection",
      reasonType: details.reasonType,
      reasonClass: details.reasonClass,
      errorName: details.reasonName ?? details.reasonClass,
      errorStack: details.reasonStack,
      reasonEventType: details.reasonEventType,
      reasonCode: details.reasonCode,
      reasonKeys: details.reasonKeys,
      ...report.meta,
      ...(foreignPageEvidence(attributed, null, getCurrentPathname()) ?? {}),
      browserTransportDetail: {
        ...navigationTimingEvidence(),
        ...routeRenderTransportEvidence(Date.now()),
        exceptionStackShape: readExceptionStackShape(details.reasonStack),
        rejectionCapturedBy: details.capturedBy,
        ...fetchRejectionContext(details.summary, event.promise),
        ...chromeIosTranslateRequestEvidence(
          attributed,
          details.reasonSourceUrl,
        ),
        ...inlineMediaPlaybackRejectionEvidence(
          details.reasonName,
          details.reasonStack,
        ),
      },
      extensionOrigin: extensionOrigin(details.reasonStack),
      browserStackEvidence: browserStackEvidence(details.reasonStack),
    });
    return;
  }
  if (isWebExtensionApiRejection(details)) {
    logger.info(OperationalOutcome.EXTENSION_EXCEPTION, {
      source: "unhandledrejection",
      extensionFailureKind: "webextension-api-rejection",
      reasonClass: details.reasonClass,
    });
    return;
  }
  const walletGlobal =
    typeof window === "undefined" ? null : injectedWalletGlobal(window);
  if (isInjectedWalletProviderRejection(details, walletGlobal !== null)) {
    logger.info(OperationalOutcome.EXTENSION_EXCEPTION, {
      source: "unhandledrejection",
      extensionFailureKind: "injected-wallet-provider-rejection",
      injectedGlobal: walletGlobal,
      reasonCode: details.reasonCode,
    });
    return;
  }
  const nonErrorDom = getDomEnvironmentHints();
  if (
    isTranslatorDisabledRejection(details, {
      ...nonErrorDom,
      pathname: getCurrentPathname(),
    })
  ) {
    logger.info(OperationalOutcome.TRANSLATOR_SCRIPT_REJECTION, {
      source: "unhandledrejection",
      translatorFailureKind: "translate-disabled",
      reasonClass: details.reasonClass,
    });
    return;
  }
  const linkedNonErrorAbort =
    details.reasonName === "AbortError" &&
    typeof DOMException !== "undefined" &&
    reason instanceof DOMException
      ? (browserRequestAbortEvidence(reason) ?? null)
      : null;
  if (
    linkedNonErrorAbort &&
    reason instanceof DOMException &&
    ownRequestAbort(reason)
  ) {
    const fetchWrapper = foreignFetchWrapperEvidence();
    if (fetchWrapper) {
      logger.info(OperationalOutcome.EXTENSION_EXCEPTION, {
        source: "unhandledrejection",
        extensionFailureKind: "foreign-fetch-wrapper-abort",
        linkedRequestAbort: linkedNonErrorAbort,
        fetchWrapper,
      });
      return;
    }
  }
  const honorAdRequestId = readHonorAdEmptyResponseRequestId(
    details,
    getUserAgent(),
  );
  const message = honorAdRequestId
    ? "Unhandled promise rejection [third-party-script: Honor Browser Ads SDK]: Empty ad response"
    : `Unhandled promise rejection: ${details.summary}`;
  const abortEvidence = nonErrorAbortEvidence(
    details,
    linkedNonErrorAbort,
    ownPromiseName(event.promise),
  );
  const fetchEvidence = fetchRejectionContext(details.summary, event.promise);
  logger.error(message, {
    source: "unhandledrejection",
    reasonType: details.reasonType,
    reasonClass: details.reasonClass,
    reasonName: details.reasonName,
    reasonEventType: details.reasonEventType,
    reasonCode: details.reasonCode,
    reasonKeys: details.reasonKeys,
    ...(honorAdRequestId
      ? {
          errorSource: "third-party-script",
          injectedBy: "Honor Browser Ads SDK",
          browserTransportDetail: {
            ...navigationTimingEvidence(),
            honorAdsRequestId: honorAdRequestId,
          },
        }
      : fetchEvidence
        ? {
            browserTransportDetail: {
              ...navigationTimingEvidence(),
              ...routeRenderTransportEvidence(Date.now()),
              ...fetchEvidence,
            },
          }
        : abortEvidence),
  });
}

/**
 * WebKit DOMException(AbortError) is not `instanceof Error`, so it misses the
 * Error abort branch above (prod vezrQFWLs-I717c_ 12-21: iOS Safari 18.7).
 * Attach the same transport, interaction and page-lifecycle context so the
 * next occurrence explains what aborted it.
 */
export function nonErrorAbortEvidence(
  details: Pick<NonErrorRejectionDetails, "reasonName">,
  linkedRequestAbort: ReturnType<
    typeof browserRequestAbortEvidence
  > | null = null,
  rejectedPromise: string | null = null,
): Record<string, LoggerMetadata> {
  if (details.reasonName !== "AbortError") {
    return {};
  }
  const now = Date.now();
  return {
    browserFailureFacts: abortFacts(
      rejectedPromise,
      (linkedRequestAbort ?? []).map(({ phase }) => phase),
    ),
    browserTransportDetail: {
      ...navigationTimingEvidence(),
      ...routeRenderTransportEvidence(now),
      linkedRequestAbort: linkedRequestAbort ?? null,
      fetchWrapper: foreignFetchWrapperEvidence(),
      rejectedPromise,
      recentMediaPlays: recentMediaPlayEvidence(),
      lastTrustedInteraction: readOpaqueInteraction(),
    },
    ...pageLifecycle().lifecycleEvidence({
      startedAt: now,
      failedAt: now,
    }),
  };
}

/** Honor Ads code 30005 identifies an empty ad response when paired with its
 * exact stackless browser error. Keep the receipt out of the group message. */
export function readHonorAdEmptyResponseRequestId(
  details: Pick<
    NonErrorRejectionDetails,
    "reasonCode" | "reasonStack" | "summary"
  >,
  userAgent: string,
): string | null {
  if (
    details.reasonCode !== 30005 ||
    details.reasonStack !== null ||
    !/\bHonorBrowser\/[\d.]+\b/i.test(userAgent)
  ) {
    return null;
  }
  return (
    /^Object: Ad loaded,but response or ad data is empty, and reqId is\s*:\s*([a-f0-9]{32})$/i.exec(
      details.summary,
    )?.[1] ?? null
  );
}

/**
 * A rejection raised by the WebExtension messaging API of an extension or of
 * the browser's own built-in protections (DuckDuckGo iOS, prod 5dbe04e0:
 * "Invalid call to runtime.sendMessage(). Tab not found." while the tab was
 * hidden). It reaches the page as a stackless Error from another realm (not
 * `instanceof Error`); our code never calls the runtime messaging API.
 */
export function isWebExtensionApiRejection(
  details: Pick<
    NonErrorRejectionDetails,
    "summary" | "reasonType" | "reasonStack"
  >,
): boolean {
  return (
    details.reasonType === "object" &&
    details.reasonStack === null &&
    /^(?:Error: )?(?:Invalid call to (?:browser\.)?(?:runtime\.(?:sendMessage|connect)|storage\.(?:local|sync|session)\.(?:get|set|remove|clear))\(\)|Could not establish connection\. Receiving end does not exist\.|Extension context invalidated\.)/.test(
      details.summary,
    )
  );
}

/**
 * Page globals crypto wallets inject. Wallets for other chains, and wallets
 * that leave `window.ethereum` to a competitor, only set their own (prod
 * 3seLpjV75akUFkag: Edge, the same JSON-RPC object without window.ethereum).
 */
const INJECTED_WALLET_GLOBALS = [
  "ethereum",
  "web3",
  "solana",
  "phantom",
  "okxwallet",
  "trustwallet",
  "coinbaseWalletExtension",
  "BinanceChain",
  "tronWeb",
  "tronLink",
  "keplr",
  "rabby",
] as const;

/** The first wallet global on this page, or null when no wallet injected one. */
export function injectedWalletGlobal(
  page: Window | Record<string, null>,
): string | null {
  return INJECTED_WALLET_GLOBALS.find((name) => name in page) ?? null;
}

/**
 * An injected crypto wallet (window.ethereum, EIP-1193) rejects its own
 * JSON-RPC calls with a plain `{ code, message }` object: -32603 "Internal
 * JSON-RPC error." (prod 2026-12-18 A-upAT_zQZRH3nlO, _zo9aW9stqjasTT1,
 * oEKqfghFRgdrpVQy: hidden tabs of one account on three routes). The app has
 * no wallet integration and never calls the provider, so a stackless
 * JSON-RPC or EIP-1193 provider error on a page where a wallet injected its
 * global is the extension's own call.
 */
export function isInjectedWalletProviderRejection(
  details: Pick<
    NonErrorRejectionDetails,
    "reasonType" | "reasonClass" | "reasonStack" | "reasonCode" | "reasonKeys"
  >,
  walletInjected: boolean,
): boolean {
  if (
    !walletInjected ||
    details.reasonType !== "object" ||
    details.reasonClass !== "Object" ||
    details.reasonStack !== null ||
    typeof details.reasonCode !== "number"
  ) {
    return false;
  }
  const keys = new Set((details.reasonKeys ?? "").split(","));
  const code = details.reasonCode;
  const jsonRpcCode = code <= -32000 && code >= -32768;
  const providerCode = [4001, 4100, 4200, 4900, 4901].includes(code);
  return (
    keys.has("code") &&
    keys.has("message") &&
    [...keys].every((key) =>
      ["code", "message", "data", "stack"].includes(key),
    ) &&
    (jsonRpcCode || providerCode)
  );
}

/**
 * Safari/Brave's built-in page translator rejects with a stackless cross-realm
 * `Error: translateDisabled` when translation is active on the document (prod
 * `5HajmCRyOQwp4ypX`). Our codebase never throws `translateDisabled`.
 */
export function isTranslatorDisabledRejection(
  details: Pick<
    NonErrorRejectionDetails,
    "summary" | "reasonType" | "reasonStack"
  >,
  dom: Parameters<typeof isBrowserTranslatedPage>[0],
): boolean {
  return (
    details.reasonType === "object" &&
    details.reasonStack === null &&
    details.summary === "Error: translateDisabled" &&
    isBrowserTranslatedPage(dom)
  );
}

/** CSP reports keywords as well as URLs. Resolve URLs without logging data payloads. */
export function describeCspViolation(
  event: Pick<
    SecurityPolicyViolationEvent,
    | "blockedURI"
    | "sourceFile"
    | "lineNumber"
    | "columnNumber"
    | "disposition"
    | "effectiveDirective"
    | "originalPolicy"
    | "statusCode"
  >,
): {
  blocked: string | null;
  file: string | null;
  line: number;
  column: number;
  policyDisposition: SecurityPolicyViolationEvent["disposition"];
  blockedApplicationBundle: boolean;
  sourceApplicationBundle: boolean;
  policySourceDirective: string | null;
  policyListsSelf: boolean;
  policyBlocksAllSources: boolean;
  policyHasNonceOrHash: boolean;
  policyUsesStrictDynamic: boolean;
  documentStatus: number | null;
} {
  const keyword = [
    "inline",
    "eval",
    "wasm-eval",
    "trusted-types-policy",
    "trusted-types-sink",
  ].find((value) => value === event.blockedURI);
  const scheme = keyword
    ? null
    : (/^[a-z][a-z0-9+.-]*:/i.exec(event.blockedURI)?.[0].toLowerCase() ??
      resourceScheme(event.blockedURI));
  const blocked =
    keyword ??
    (scheme === "http:" || scheme === "https:"
      ? describeUrl(event.blockedURI)
      : scheme);
  const file = describeUrl(event.sourceFile);
  const directives = event.originalPolicy
    .split(";")
    .map((directive) => directive.trim().toLowerCase().split(/\s+/));
  const sourceDirectives =
    event.effectiveDirective === "script-src-elem" ||
    event.effectiveDirective === "script-src-attr"
      ? [event.effectiveDirective, "script-src", "default-src"]
      : event.effectiveDirective === "script-src"
        ? ["script-src", "default-src"]
        : [];
  const matched = sourceDirectives
    .map((name) => directives.find(([directive]) => directive === name))
    .find((directive) => directive !== undefined);
  const [policySourceDirective = null, ...sources] = matched ?? [];
  return {
    blocked,
    file,
    line: event.lineNumber,
    column: event.columnNumber,
    policyDisposition: event.disposition,
    blockedApplicationBundle: isApplicationBundlePath(blocked),
    sourceApplicationBundle: isApplicationBundlePath(file),
    policySourceDirective,
    policyListsSelf: sources.includes("'self'"),
    policyBlocksAllSources:
      matched !== undefined &&
      (sources.length === 0 ||
        (sources.length === 1 && sources[0] === "'none'")),
    policyHasNonceOrHash: sources.some((source) =>
      /^'(?:nonce|sha256|sha384|sha512)-/.test(source),
    ),
    policyUsesStrictDynamic: sources.includes("'strict-dynamic'"),
    documentStatus: event.statusCode > 0 ? event.statusCode : null,
  };
}

function handleCspViolation(
  logger: EndpointLogger,
  event: SecurityPolicyViolationEvent,
): void {
  const at = performance.now();
  recordApplicationScriptPolicyBlock(event, getCurrentOrigin(), at);
  if (
    event.isTrusted &&
    event.disposition === "enforce" &&
    event.effectiveDirective === "img-src" &&
    URL.canParse(event.blockedURI)
  ) {
    const url = new URL(event.blockedURI);
    if (url.origin === getCurrentOrigin()) {
      url.hash = "";
      imagePolicyBlocks.push({ url: url.href, at });
      if (imagePolicyBlocks.length > 8) {
        imagePolicyBlocks.shift();
      }
    }
  }
  const details = {
    source: "securitypolicyviolation",
    directive: event.effectiveDirective,
    ...describeCspViolation(event),
    browserTransportDetail: navigationTimingEvidence(),
  };
  const outcome = cspViolationOutcome(details.policyDisposition);
  if (outcome !== null) {
    logger.info(outcome, details);
    return;
  }
  logger.warn(`CSP blocked ${event.effectiveDirective}`, details);
}

/**
 * A report-only policy blocks nothing: the browser loaded and ran the
 * resource and only reported what an enforced policy would have stopped.
 * Prod 2026-12-19 05:37Z (dQWuD8RYO6UYw7xX and 6 sibling groups, 63
 * reports): one Windows Chrome tab on /story reported `script-src 'none'`
 * report-only violations for every app chunk while the page ran. We send no
 * Content-Security-Policy, so the policy came from the visitor's side (an
 * extension, proxy or tooling). Enforced violations stay warnings: those
 * did block a resource.
 */
export function cspViolationOutcome(
  disposition: SecurityPolicyViolationEvent["disposition"],
): typeof OperationalOutcome.CSP_REPORT_ONLY_VIOLATION | null {
  return disposition === "report"
    ? OperationalOutcome.CSP_REPORT_ONLY_VIOLATION
    : null;
}

/**
 * Install the listeners once per page. Later calls (locale change, HMR,
 * a second provider) just swap the logger the listeners report through.
 */
export function installGlobalErrorListeners(logger: EndpointLogger): void {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }
  const alreadyInstalled = globalThis.__vibeGlobalErrorListeners !== undefined;
  globalThis.__vibeGlobalErrorListeners = logger;
  if (alreadyInstalled) {
    return;
  }
  observeRecentResourceTimings();
  watchRejectedServerDom();
  installReactReentryEvidence();
  observeMediaPlays();
  // Every audio/video player and microphone from the first moment, so a
  // stale tab never reloads under one (stale-build.ts / page-busy.ts).
  installPageMediaObservers();
  // Teardown, sleep and offline are recorded from the first moment, so every
  // reporter below asks the same record (page-lifecycle.ts).
  pageLifecycle();
  const current = (): EndpointLogger =>
    globalThis.__vibeGlobalErrorListeners ?? logger;
  addWindowListener(
    "click",
    (event) => recordTrustedInteraction(event, "click"),
    {
      capture: true,
      passive: true,
    },
  );
  addWindowListener(
    "submit",
    (event) => recordTrustedInteraction(event, "submit"),
    {
      capture: true,
      passive: true,
    },
  );
  addWindowListener(
    "error",
    (event) => {
      try {
        handleWindowError(current(), event);
      } catch {
        // reporting must never throw into the page
      }
    },
    // capture: resource load errors don't bubble
    true,
  );
  addWindowListener("unhandledrejection", (event) => {
    try {
      handleUnhandledRejection(current(), event);
    } catch {
      // reporting must never throw into the page
    }
  });
  addDocumentListener("securitypolicyviolation", (event) => {
    try {
      handleCspViolation(current(), event);
    } catch {
      // reporting must never throw into the page
    }
  });
  scriptLoadCaptureStartedAtMs = Math.round(performance.now());
  querySelector("html")?.addEventListener(
    "load",
    recordScriptElementLoad,
    true,
  );
  observeChunkReloadOutcome(logger);
  reportEnvPlaceholderLeaks(logger);
}

/**
 * Client env keys that still held their build sentinel at load time
 * (define-env-client.ts fell back to the default). Always a deploy bug: the
 * served bundle skipped the start-time runtime env patch.
 */
function reportEnvPlaceholderLeaks(logger: EndpointLogger): void {
  const leaks = takeClientEnvPlaceholderLeaks();
  if (!leaks?.length) {
    return;
  }
  logger.error("[env] Unpatched runtime env placeholder reached the browser", {
    keys: leaks.join(", ").slice(0, 500),
    buildId: currentBuildId(),
    errorSource: "runtime-env-patch",
  });
}
