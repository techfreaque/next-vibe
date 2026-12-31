/**
 * Browser context attached to every client error report.
 *
 * Kept free of React and server imports so the client logger, the global
 * window error listeners and the error boundaries can all share it.
 * No PII: paths are sanitized (ids/tokens -> ":id"), no query string, no
 * referrer, no user input.
 */

import { coreClientEnv as envClient } from "next-vibe/core/env-client";
import { rootHasClass } from "next-vibe/ui/lib/css-vars";
import { getVisibilityState } from "next-vibe/ui/lib/dom";
import {
  getCurrentHostname,
  getCurrentPathname,
} from "next-vibe/ui/lib/location";
import { getUserAgent, isOnline } from "next-vibe/ui/lib/media";
import { getViewportLabel } from "next-vibe/ui/lib/screen";

import {
  identifyBrowserAutomation,
  sanitizeRoutePath,
} from "./request-diagnostics";
import { nearbyAssetEvidence } from "./resource-diagnostics";

export {
  identifyBrowserAutomation,
  sanitizeRoutePath,
  userAgentFamily,
} from "./request-diagnostics";

export type ClientReportPlatform = "web" | "native" | "server";

export function detectClientPlatform(): ClientReportPlatform {
  if (typeof document !== "undefined") {
    return "web";
  }
  return getUserAgent() === "React Native" ? "native" : "server";
}

/** Current sanitized route, or null outside a browser. */
export function getClientRoute(): string | null {
  if (detectClientPlatform() !== "web") {
    return null;
  }
  return sanitizeRoutePath(getCurrentPathname());
}

/**
 * Host of a page of ours that runs somewhere else: a web proxy or a copy.
 * Without cookies its requests are refused, and the row alone could not say
 * whose page it was (prod LKUFuQwa0Supf-qA, 2026-12-22). Null on our own host.
 */
export function foreignPageHost(
  hostname: string,
  appUrl: string,
): string | null {
  const own = URL.parse(appUrl)?.hostname.replace(/^www\./, "");
  return !hostname || !own || hostname.replace(/^www\./, "") === own
    ? null
    : hostname.slice(0, 253);
}

/**
 * Context fields every client report carries. Values are primitives so they
 * pass the client-log endpoint's metadata schema untouched.
 */
export function getClientReportContext(): Record<
  string,
  string | number | boolean | null
> {
  const platform = detectClientPlatform();
  if (platform !== "web") {
    return { platform };
  }
  const userAgent = getUserAgent();
  return {
    platform,
    route: getClientRoute(),
    foreignHost: foreignPageHost(
      getCurrentHostname(),
      envClient.NEXT_PUBLIC_APP_URL,
    ),
    userAgent: userAgent.slice(0, 300),
    browserAutomation: identifyBrowserAutomation(userAgent),
    viewport: getViewportLabel(),
    online: isOnline(),
    visibility: getVisibilityState(),
    // Google Translate & co. rewrite React's DOM -> insertBefore/removeChild errors
    pageTranslated:
      rootHasClass("translated-ltr") || rootHasClass("translated-rtl"),
  };
}

/**
 * Errors already sent by a boundary/handler. React re-throws boundary errors
 * in dev and an uncaught one also fires window "error"; without this the
 * same crash would be reported twice from two places.
 */
const reportedErrors = new WeakSet<Error>();

// The error handler and the placeholder commit can straddle navigation.
const markdownImageFallbacks = new WeakMap<Event, HTMLSpanElement | null>();
interface ExternalImageFallback {
  element: HTMLElement;
  seenVisible: boolean;
  replacementImage?: { element: HTMLImageElement; url: string };
}

const externalImageFallbacks = new WeakMap<Event, ExternalImageFallback>();
/**
 * The same fallback keyed by the failed `<img>` and its failed URL. next/image
 * re-sets `src` after hydration to replay an error React missed, so its
 * handler sees a second event: the window listener's first event is never the
 * recorded one (prod 3A6zoO 12-09: LaunchNest badge swapped to its copy, the
 * pre-hydration failure still reported). Only the URL that failed counts, so a
 * failing self-hosted copy on the same element stays a warning.
 */
const externalImageFallbacksByElement = new WeakMap<
  EventTarget,
  Map<string, ExternalImageFallback>
>();

function failedImageUrl(failure: Event): string | null {
  const target = failure.target;
  return typeof HTMLImageElement !== "undefined" &&
    target instanceof HTMLImageElement
    ? target.currentSrc || target.src || null
    : null;
}

function isVisibleFallbackElement(element: HTMLElement | undefined): boolean {
  return Boolean(
    element?.isConnected &&
    element.getClientRects().length > 0 &&
    getComputedStyle(element).visibility === "visible",
  );
}

export function recordMarkdownImageFallback(
  failure: Event,
  placeholder: HTMLSpanElement | null,
): void {
  markdownImageFallbacks.set(failure, placeholder);
}

export function hasVisibleMarkdownImageFallback(failure: Event): boolean {
  return isVisibleFallbackElement(
    markdownImageFallbacks.get(failure) ?? undefined,
  );
}

export function describeMarkdownImageFallback(failure: Event): string {
  const placeholder = markdownImageFallbacks.get(failure);
  if (placeholder === undefined) {
    return "handler-unobserved";
  }
  if (placeholder === null) {
    return "waiting-for-commit";
  }
  if (!placeholder.isConnected) {
    return "placeholder-detached";
  }
  return isVisibleFallbackElement(placeholder)
    ? "placeholder-visible"
    : "placeholder-hidden";
}

/**
 * `failedUrl`: the URL that failed, read when the error fired. Pass it when
 * the handler swaps `src` before recording (the target already shows the
 * fallback URL then).
 */
export function recordExternalImageFallback(
  failure: Event,
  fallback: HTMLElement,
  failedUrl: string | null = failedImageUrl(failure),
): void {
  const target = failure.target;
  // Verify a replacement image whether it is a preloaded sibling or the
  // original image with its source swapped inside the wrapper.
  let replacementImage: ExternalImageFallback["replacementImage"];
  if (failedUrl !== null && typeof HTMLImageElement !== "undefined") {
    if (fallback instanceof HTMLImageElement && fallback !== target) {
      replacementImage = { element: fallback, url: fallback.src };
    } else if (
      target instanceof HTMLImageElement &&
      fallback.contains(target) &&
      target.src !== failedUrl
    ) {
      replacementImage = { element: target, url: target.src };
    }
  }
  const receipt: ExternalImageFallback = {
    element: replacementImage?.element ?? fallback,
    seenVisible: false,
    replacementImage,
  };
  const recordVisibility = (): void => {
    receipt.seenVisible = isVisibleExternalFallback(receipt);
  };
  recordVisibility();
  if (replacementImage && !replacementImageIsDecoded(replacementImage)) {
    replacementImage.element.addEventListener("load", recordVisibility, {
      once: true,
    });
  }
  externalImageFallbacks.set(failure, receipt);
  if (!target || !failedUrl) {
    return;
  }
  const receipts =
    externalImageFallbacksByElement.get(target) ??
    new Map<string, ExternalImageFallback>();
  receipts.set(failedUrl, receipt);
  externalImageFallbacksByElement.set(target, receipts);
}

function replacementImageIsDecoded(
  replacement: NonNullable<ExternalImageFallback["replacementImage"]>,
): boolean {
  const { element, url } = replacement;
  return (
    element.currentSrc === url && element.complete && element.naturalWidth > 0
  );
}

function isVisibleExternalFallback(receipt: ExternalImageFallback): boolean {
  return (
    isVisibleFallbackElement(receipt.element) &&
    (!receipt.replacementImage ||
      replacementImageIsDecoded(receipt.replacementImage))
  );
}

/** `failedUrl`: the URL the window listener saw fail on `failure.target`. */
function externalImageFallback(
  failure: Event,
  failedUrl: string | null,
): ExternalImageFallback | undefined {
  const target = failure.target;
  const byUrl =
    target && failedUrl !== null
      ? externalImageFallbacksByElement.get(target)?.get(failedUrl)
      : undefined;
  return externalImageFallbacks.get(failure) ?? byUrl;
}

/**
 * The recorded fallback is a separate copy image that decoded. Its own
 * visibility is the page's business (a footer the story home keeps hidden
 * until a tab is picked): once shown, it shows the copy, not a broken badge.
 */
export function externalFallbackCopyDecoded(
  failure: Event,
  failedUrl: string | null,
): boolean {
  const replacement = externalImageFallback(
    failure,
    failedUrl,
  )?.replacementImage;
  return (
    replacement !== undefined &&
    replacement.element !== failure.target &&
    replacement.element.isConnected &&
    replacementImageIsDecoded(replacement)
  );
}

/** The network record of a fallback copy image, read from Resource Timing. */
export type FallbackCopyTransfer = {
  sameOrigin: boolean;
  entries: number;
  responseStatus: number | null;
  transferSize: number | null;
  decodedBodySize: number | null;
  durationMs: number | null;
  nextHopProtocol: string | null;
  /** What our edge delivered to this page around the time the copy failed. */
  nearbyAssetEdgeTransfers?: number;
  nearbyAssetHttpErrors?: number;
  onlyPicturesRefused?: boolean;
};

/**
 * How the recorded fallback copy of a failed external image travelled: a
 * same-origin copy exposes its status, so a copy that "failed" with no bytes,
 * no protocol and no status within milliseconds never reached our edge.
 */
export function externalFallbackCopyTransfer(
  failure: Event,
  failedUrl: string | null,
): FallbackCopyTransfer | null {
  const replacement = externalImageFallback(
    failure,
    failedUrl,
  )?.replacementImage;
  if (
    !replacement ||
    typeof performance === "undefined" ||
    typeof location === "undefined" ||
    !URL.canParse(replacement.url, location.href)
  ) {
    return null;
  }
  const url = new URL(replacement.url, location.href);
  const entries = performance
    .getEntriesByName(url.href, "resource")
    .filter(
      (entry): entry is PerformanceResourceTiming =>
        typeof PerformanceResourceTiming !== "undefined" &&
        entry instanceof PerformanceResourceTiming,
    );
  const last = entries.at(-1);
  const nearby = last ? nearbyAssetEvidence(last, location.origin) : null;
  return {
    sameOrigin: url.origin === location.origin,
    entries: entries.length,
    responseStatus: last?.responseStatus ?? null,
    transferSize: last?.transferSize ?? null,
    decodedBodySize: last?.decodedBodySize ?? null,
    durationMs: last ? Math.round(last.duration) : null,
    nextHopProtocol: last ? last.nextHopProtocol || null : null,
    ...(nearby && {
      nearbyAssetEdgeTransfers: nearby.nearbyAssetEdgeTransfers ?? 0,
      nearbyAssetHttpErrors: nearby.nearbyAssetHttpErrors ?? 0,
      onlyPicturesRefused: nearby.onlyPicturesRefused ?? false,
    }),
  };
}

export function pendingExternalFallbackImage(
  failure: Event,
  failedUrl: string,
): HTMLImageElement | null {
  const replacement = externalImageFallback(
    failure,
    failedUrl,
  )?.replacementImage;
  if (!replacement) {
    return null;
  }
  const { element, url } = replacement;
  return element.isConnected && element.src === url && !element.complete
    ? element
    : null;
}

/**
 * The recorded fallback copy that finished without decoding: the element the
 * listener can load once more when the tab is back (it still shows the copy
 * URL the component picked).
 */
export function failedExternalFallbackCopy(
  failure: Event,
  failedUrl: string,
): HTMLImageElement | null {
  const replacement = externalImageFallback(
    failure,
    failedUrl,
  )?.replacementImage;
  if (!replacement) {
    return null;
  }
  const { element, url } = replacement;
  return element.isConnected &&
    element.src === url &&
    element.complete &&
    element.naturalWidth === 0
    ? element
    : null;
}

/**
 * Failures whose fallback is our own "media unavailable" placeholder (the
 * file was deleted with its thread). Same visibility rules as an external
 * fallback; the listener names the outcome after the placeholder.
 */
const unavailableMediaFallbackEvents = new WeakSet<Event>();

export function recordUnavailableMediaFallback(
  failure: Event,
  placeholder: HTMLElement,
): void {
  unavailableMediaFallbackEvents.add(failure);
  recordExternalImageFallback(failure, placeholder);
}

export function isUnavailableMediaFallback(failure: Event): boolean {
  return unavailableMediaFallbackEvents.has(failure);
}

export function hasVisibleExternalImageFallback(
  failure: Event,
  failedUrl: string | null = null,
): boolean {
  const receipt = externalImageFallback(failure, failedUrl);
  if (!receipt) {
    return false;
  }
  // A connected fallback must still be visible. A navigation or re-render
  // can detach an already rendered fallback before we get to recheck it.
  return receipt.element.isConnected
    ? isVisibleExternalFallback(receipt)
    : receipt.seenVisible;
}

/**
 * Why a failed external image did or did not count as a handled fallback, for
 * the warning when it did not (prod 02ea289c 12-11: LaunchNest badge swapped
 * to its copy and the copy decoded, still a warning; the row could not tell
 * whether the swap was never recorded, recorded for another URL, or recorded
 * with a wrapper that had no layout box).
 */
function findExternalImageFallback(
  failure: Event,
  failedUrl: string | null,
): ExternalImageFallback | undefined {
  const target = failure.target;
  const receipts = target ? externalImageFallbacksByElement.get(target) : null;
  return (
    externalImageFallbacks.get(failure) ??
    (failedUrl === null ? undefined : receipts?.get(failedUrl))
  );
}

/**
 * Our recorded copy of a failed external image loaded and decoded, and only
 * then the element left the DOM (the page or route changed). The copy is
 * proven good, so the badge was handled; it was simply no longer on screen
 * (prod 3A6zoOu_8NZ8t4sE 12-19: the badge host gave no answer for 5 s, the
 * copy decoded, and the user had moved from /story to a chat by the recheck).
 */
export function externalImageFallbackDecodedAfterDetach(
  failure: Event,
  failedUrl: string | null,
): boolean {
  const receipt = findExternalImageFallback(failure, failedUrl);
  const replacement = receipt?.replacementImage;
  return (
    receipt !== undefined &&
    !receipt.element.isConnected &&
    replacement !== undefined &&
    replacementImageIsDecoded(replacement)
  );
}

export function describeExternalImageFallback(
  failure: Event,
  failedUrl: string | null,
): string {
  const target = failure.target;
  const receipts = target ? externalImageFallbacksByElement.get(target) : null;
  const receipt = findExternalImageFallback(failure, failedUrl);
  if (!receipt) {
    return receipts
      ? `recorded-for-other-url:${receipts.size}`
      : "not-recorded";
  }
  const fallback = receipt.element;
  if (!fallback.isConnected) {
    if (receipt.seenVisible) {
      return "fallback-detached-after-visible";
    }
    return receipt.replacementImage &&
      replacementImageIsDecoded(receipt.replacementImage)
      ? "fallback-detached-copy-decoded"
      : "fallback-detached";
  }
  const replacement = receipt.replacementImage;
  if (replacement && !replacementImageIsDecoded(replacement)) {
    const { element, url } = replacement;
    if (element.src !== url) {
      return "fallback-image-source-replaced";
    }
    // The browser may still expose the previous selection immediately after
    // the src mutation. Its completion belongs to the old request.
    if (element.currentSrc && element.currentSrc !== url) {
      return "fallback-image-selection-pending";
    }
    return element.complete
      ? "fallback-image-load-failed"
      : "fallback-image-loading";
  }
  if (fallback.getClientRects().length === 0) {
    return "fallback-without-layout-box";
  }
  const visibility = getComputedStyle(fallback).visibility;
  return visibility === "visible" ? "visible" : `fallback-${visibility}`;
}

/** A thrown value as engines deliver it, whatever the static type says. */
export type ThrownValue =
  | Error
  | string
  | number
  | boolean
  | bigint
  | symbol
  | null
  | undefined;

/**
 * Turn a thrown primitive into an Error so reporters can read message/stack.
 * React and DOM handlers type caught values as Error, but engines throw
 * primitives too: Firefox raises the bare string "out of memory" on OOM.
 */
export function toThrownError(thrown: ThrownValue): Error {
  if (typeof thrown === "object" && thrown !== null) {
    return thrown;
  }
  const error = new Error(String(thrown));
  error.name = `Thrown${typeof thrown === "string" ? "String" : "Primitive"}`;
  return error;
}

/** Returns true the first time it sees `error`, false on every repeat. */
export function claimErrorReport(error: ThrownValue): boolean {
  // A WeakSet rejects primitives (prod 8pMEIh 12-08: Firefox threw the string
  // "out of memory", `add` raised a TypeError inside componentDidCatch and
  // the boundary crashed instead of showing its fallback). Primitives cannot
  // be deduped by identity; report each.
  if (typeof error !== "object" || error === null) {
    return true;
  }
  if (reportedErrors.has(error)) {
    return false;
  }
  reportedErrors.add(error);
  return true;
}
