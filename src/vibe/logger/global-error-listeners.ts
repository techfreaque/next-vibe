/**
 * Global browser error capture: anything that escapes every try/catch and
 * error boundary (event handlers, timers, promise chains, failed resource
 * loads, CSP blocks) is reported to the error log. Installed once per page
 * by LoggerProvider. Client-only; a no-op outside a browser.
 */

import {
  addDocumentListener,
  addWindowListener,
  getDocumentHtml,
  getInlineScripts,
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

import { takeClientEnvPlaceholderLeaks } from "../env/define-env-client";
import {
  EDGE_REQUEST_TIMING_METRIC,
  readEdgeRequestId,
} from "../realtime/core/proxy-timing";
import { handleCspViolation } from "./browser-csp-violation";
import {
  exceptionStackShape,
  isExtensionOnlyExceptionStack,
  isHostInjectedAnonymousExceptionStack,
  isWebKitInlineMediaPlaybackRejection,
} from "./browser-exception-stack";
import {
  abortFacts,
  applicationScriptRequest,
  cancelledNativeStart,
  isStackOverflow,
  observeMediaPlays,
  ownPromiseName,
  recentMediaPlayEvidence,
  reportOnceWith,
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
  trackResizeObserverDeliveries,
} from "./browser-resize-observer";
import { handleResourceLoadError } from "./browser-resource-failure";
import { recordApplicationScriptElementLoad } from "./browser-script-load";
import {
  browserRequestAbortEvidence,
  browserRequestFailureEvidence,
  browserTransportComparison,
  foreignFetchWrapperEvidence,
  ownRequestAbort,
  recentRequestAbortEvidence,
  routeRenderTransportEvidence,
} from "./browser-transport-evidence";
import {
  buildSkewedBundleAsset,
  currentBuildId,
  handleChunkLoadFailure,
  isChunkLoadError,
  loadedDocumentUrl,
  observeChunkReloadOutcome,
} from "./chunk-reload";
import { isRouteFetchFailure } from "./chunk-reload-policy";
import { claimErrorReport } from "./client-context";
import type { ErrorSourceInput, ErrorSourceResult } from "./error-source";
import {
  BRAVE_IOS_READER_INJECTOR,
  browserExtensionFailureKind,
  classifyErrorSource,
  errorSourceTag,
  extensionOrigin,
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
  foreignCustomElement,
  hasInPlaceChromeScriptTranslation,
  hasTranslatedScriptChanges,
  hydrationMismatchKind,
  isHydrationTextMismatch,
  locateHydrationMismatch,
  readHydrationClientEnvironment,
  takeRejectedServerDom,
  watchRejectedServerDom,
} from "./hydration-mismatch-evidence";
import { isInjectedDocumentScript } from "./injected-document-script";
import { navigationDataEvidence } from "./navigation-data";
import { OperationalOutcome } from "./operational-outcomes";
import { pageLifecycle } from "./page-lifecycle";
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
  navigationTimingEvidence,
  observeRecentResourceTimings,
  resourceTiming,
  scriptLocationEvidence,
} from "./resource-diagnostics";
import { installPageMediaObservers } from "./stale-build";
import type { EndpointLogger, LoggerMetadata } from "./types";
export {
  cspViolationOutcome,
  describeCspViolation,
} from "./browser-csp-violation";
export {
  isImageRetryAwaitingLoad,
  pendingReplacementImage,
  reloadFailedResource,
  replacementImageDecoded,
  sameSourceImages,
} from "./browser-resource-failure";
export {
  chunkRetryRefused,
  foreignLinkMarkers,
  isCrawlerSkippedImageResource,
  isExternalImageBlockedByClient,
  isForeignCrossOriginScriptResource,
  isForeignProxyRateLimitedResource,
  isForeignSourcelessImage,
  isForeignSourcelessMedia,
  isGatewayOutsideOurEdges,
  isHandledExternalImagePreviewFallback,
  isHandledStoredMediaRefusal,
  isHiddenAbortedEdgeImage,
  isHiddenAbortedEdgeImagePreload,
  isHiddenDecodedExternalImageFallback,
  isHiddenDecodeFailedSameOriginMedia,
  isHiddenUnansweredExternalImageCopy,
  isHiddenUnansweredSameOriginImage,
  isPagehideCancelledResource,
  isPagehideDuringWebpackChunkRetry,
  isRecoveredSameOriginEdgeImage,
  isRetryableAttachmentImageBody,
  isRetryablePublicEdgeImageBody,
  isRetryableUnansweredSameOriginMedia,
  isRetryableUnansweredStylePreload,
  isSameOriginImageBlockedByClient,
  isUndecodablePickedMedia,
  shouldLogResourceFailureAsInfo,
} from "./resource-failure-rules";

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

/** A script put into the page by the browser app or an add-on: none of ours ran. */
function recordInjectedDocumentScript(
  logger: EndpointLogger,
  source: "window.onerror" | "unhandledrejection",
  message: string,
  stack: string | undefined,
  event?: ErrorEvent,
): boolean {
  if (
    !isInjectedDocumentScript({
      pageOrigin: getCurrentOrigin(),
      message,
      filename: event?.filename ?? "",
      lineno: event?.lineno ?? 0,
      colno: event?.colno ?? 0,
      stack: stack ?? "",
      readDocumentHtml: getDocumentHtml,
      readInlineScripts: getInlineScripts,
    })
  ) {
    return false;
  }
  logger.info(OperationalOutcome.EXTENSION_EXCEPTION, {
    source,
    extensionFailureKind: "injected-document-script",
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

/** WebKit inside an app: Safari alone names itself with `Version/… Safari/…`. */
const IOS_APP_WEB_VIEW =
  /\b(?:iPhone|iPad|iPod)\b(?!.*\bSafari\/).*\bAppleWebKit\//i;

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
  // An iOS app calls its own bridge, `window.webkit.messageHandlers.<name>`,
  // from a script it injected, after the bridge detached (prod
  // -by4LTMNgIR-BBBf: X `scrollEventHandler`, WeChat `transHandler`). Our code
  // never names that global. Safari itself has no such bridge, and any frame
  // of ours stays an error.
  return (
    params.errorName === "TypeError" &&
    params.attributed.injectedGlobal === "webkit.messageHandlers" &&
    typeof params.errorMessage === "string" &&
    WEBKIT_MESSAGE_HANDLER_POST.test(params.errorMessage) &&
    typeof params.userAgent === "string" &&
    IOS_APP_WEB_VIEW.test(params.userAgent) &&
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

/** True when the comma-separated list is not empty and each origin passes. */
function areAllOrigins(
  origins: string,
  isExpected: (origin: string) => boolean,
): boolean {
  const parts = origins
    .split(",")
    .map((entry) => entry.trim().replace(/\/+$/, ""))
    .filter((entry) => entry.length > 0);
  return parts.length > 0 && parts.every(isExpected);
}

function areAllGoogleTranslateOrigins(origins: string): boolean {
  return areAllOrigins(origins, (origin) =>
    GOOGLE_TRANSLATE_SCRIPT_ORIGINS.has(origin),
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

function isQqOrigin(origin: string): boolean {
  return MQQ_INJECTED_ORIGIN.test(origin);
}

/**
 * QQ Mobile Browser (`MQQBrowser/...`) injects classic cross-origin helper
 * scripts from `*.qq.com` (e.g. `https://bak.res.qq.com/`, prod
 * `dakEG_-nzvpXye-m`) without `crossorigin`. Count a muted `"Script error."`
 * on MQQBrowser as browser-injected when `document.currentScript` names such a
 * script, or, in a callback that has no current script (2027-01-01, a click),
 * when every cross-origin script of a page without frames is one: our own
 * scripts are same-origin and never muted.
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
  const { executingScript, opaqueDiag } = params;
  const throwingScriptIsQq = executingScript
    ? executingScript.kind === "cross-origin" &&
      executingScript.cors === "unset" &&
      isQqOrigin(executingScript.origin?.replace(/\/+$/, "") ?? "")
    : opaqueDiag !== null &&
      opaqueDiag.crossOriginIframes === "" &&
      !opaqueDiag.isEmbeddedDocument &&
      areAllOrigins(opaqueDiag.crossOriginScripts, isQqOrigin) &&
      areAllOrigins(opaqueDiag.crossOriginScriptsWithoutCors, isQqOrigin);
  return (
    params.isTrusted &&
    !params.hasErrorObject &&
    params.message === "Script error." &&
    !params.filename &&
    params.lineno === 0 &&
    params.colno === 0 &&
    params.errorSource === "opaque-cross-origin" &&
    /\bMQQBrowser\//i.test(params.userAgent) &&
    opaqueDiag !== null &&
    opaqueDiag.sameOriginScriptsWithoutCors === 0 &&
    throwingScriptIsQq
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

function handleWindowError(logger: EndpointLogger, event: Event): void {
  // Resource load failure (script/img/link/media): fires on the element,
  // reaches window only in the capture phase, and is not an ErrorEvent.
  if (!(event instanceof ErrorEvent)) {
    handleResourceLoadError(logger, event);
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
      // Firefox names a broken read without a stack: only the reads of the
      // page change tell what broke (prod OP51qpf2WcT0RqpL).
      ...(error &&
        isRouteFetchFailure(error) && {
          navigationData: navigationDataEvidence(Date.now()),
        }),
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
      logger.error(`Uncaught error: ${error.message}`, {
        ...context,
        browserTransportDetail: {
          ...context.browserTransportDetail,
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
      recordChromeIosTranslatorFailure(logger, "window.onerror", attributed) ||
      recordInjectedDocumentScript(
        logger,
        "window.onerror",
        error.message,
        error.stack,
        event,
      )
    ) {
      return;
    }
    const report = sourceReport("Uncaught error", error.message, attributed);
    const mismatchKind = hydrationMismatchKind(error.message);
    const componentStack = mismatchKind
      ? recoverableComponentStack(error)
      : undefined;
    const rejectedDom =
      dom && isHydrationTextMismatch(error.message)
        ? takeRejectedServerDom()
        : [];
    const foreignElement =
      event.isTrusted && mismatchKind === "html"
        ? foreignCustomElement(rejectedDom)
        : null;
    if (foreignElement !== null) {
      logger.info(OperationalOutcome.EXTENSION_HYDRATION_MISMATCH, {
        source: "window.onerror",
        foreignElement,
      });
      return;
    }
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
    } else if (!dom || !isHydrationTextMismatch(error.message)) {
      logger.error(report.text, error, metadata);
    } else {
      // Only a fresh copy of the page tells a node an add-on put into it from
      // a node of ours, so the report waits for that copy.
      const settle = reportOnceWith<string[]>((foreignNodes) => {
        if (foreignNodes === null) {
          logger.error(report.text, error, metadata);
          return;
        }
        logger.info(OperationalOutcome.EXTENSION_HYDRATION_MISMATCH, {
          source: "hydration-locate",
          foreignElement: foreignNodes.join(" "),
        });
      });
      // An untranslated page failed hydration: name the node (structure
      // only, no text) so the next row says which component to fix.
      const route = getCurrentPathname();
      const browserLanguage = getLanguage();
      const browserEnvironment = readHydrationClientEnvironment();
      void locateHydrationMismatch(
        // The browser may already show the next address while this document
        // is still the one it hydrates.
        loadedDocumentUrl() ?? getCurrentUrl(),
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
            settle(null);
            return;
          }
          const foreignNodes =
            event.isTrusted && mismatchKind === "html" && !buildMismatch
              ? (rejectedText?.added ?? null)
              : null;
          settle(foreignNodes);
          if (foreignNodes !== null) {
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
      ).then(
        () => settle(null),
        () => settle(null),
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
  if (
    recordChromeIosTranslatorFailure(logger, "window.onerror", attributed) ||
    recordInjectedDocumentScript(
      logger,
      "window.onerror",
      message,
      undefined,
      event,
    )
  ) {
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
 * A wrapper without a name shows for a lost request as the extension's frame
 * directly above the page's (prod XH1ur3gFKUN8mApe 12-31: Urban VPN).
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
  if (top?.[1] === undefined) {
    return null;
  }
  const isWrapper = (line: string): boolean =>
    line.startsWith("at window.fetch (") && EXTENSION_FRAME.test(line);
  const wrapperFrames = frames.filter(isWrapper).length;
  if (NETWORK_FETCH_FAILURE.test(message.trim())) {
    const caller = frames.findIndex((line) => !EXTENSION_FRAME.test(line));
    const calledByPage = /https?:\/\//.test(frames[caller] ?? "");
    return wrapperFrames > 0 || calledByPage
      ? {
          extensionId: top[1],
          wrapperFrames: Math.max(wrapperFrames, 1),
          failure: "network",
        }
      : null;
  }
  if (wrapperFrames === 0) {
    return null;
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
          recentOwnAborts: recentRequestAbortEvidence(),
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
      recordChromeIosTranslatorFailure(
        logger,
        "unhandledrejection",
        attributed,
      ) ||
      recordInjectedDocumentScript(
        logger,
        "unhandledrejection",
        reason.message,
        reason.stack,
      )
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
      recordChromeIosTranslatorFailure(
        logger,
        "unhandledrejection",
        attributed,
      ) ||
      recordInjectedDocumentScript(
        logger,
        "unhandledrejection",
        details.summary,
        details.reasonStack,
      )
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
  const cancelledStart =
    details.reasonName === "AbortError" &&
    linkedNonErrorAbort === null &&
    ownPromiseName(event.promise) === null
      ? cancelledNativeStart()
      : null;
  if (cancelledStart) {
    logger.info(OperationalOutcome.MEDIA_START_CANCELLED, cancelledStart);
    return;
  }
  const honorAd = readHonorAdFailure(details, getUserAgent());
  const message = honorAd
    ? `Unhandled promise rejection [third-party-script: Honor Browser Ads SDK]: ${honorAd.failure}`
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
    ...(honorAd
      ? {
          errorSource: "third-party-script",
          injectedBy: "Honor Browser Ads SDK",
          browserTransportDetail: {
            ...navigationTimingEvidence(),
            honorAdsRequestId: honorAd.requestId,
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

/**
 * Honor Browser injects its ads SDK into pages, whose stackless rejections are
 * only known by code and wording (we load no ads). One group per failure, and
 * the request id stays out of the group message.
 */
export function readHonorAdFailure(
  details: Pick<
    NonErrorRejectionDetails,
    "reasonCode" | "reasonStack" | "summary"
  >,
  userAgent: string,
): {
  failure: "Empty ad response" | "Ad load timeout";
  requestId: string | null;
} | null {
  if (
    details.reasonStack !== null ||
    !/\bHonorBrowser\/[\d.]+\b/i.test(userAgent)
  ) {
    return null;
  }
  if (
    details.reasonCode === 30013 &&
    details.summary.startsWith(
      "Object: The ad loading process exceeded the timeout period set by the developer.",
    )
  ) {
    return { failure: "Ad load timeout", requestId: null };
  }
  const requestId =
    details.reasonCode === 30005
      ? /^Object: Ad loaded,but response or ad data is empty, and reqId is\s*:\s*([a-f0-9]{32})$/i.exec(
          details.summary,
        )?.[1]
      : undefined;
  return requestId ? { failure: "Empty ad response", requestId } : null;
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
  trackResizeObserverDeliveries();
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
