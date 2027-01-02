import {
  addDocumentListener,
  addWindowListener,
  getReadyState,
  getVisibilityState,
  querySelector,
} from "next-vibe/ui/lib/dom";
import { getCurrentOrigin, getCurrentUrl } from "next-vibe/ui/lib/location";
import { getUserAgent, isOnline } from "next-vibe/ui/lib/media";

import { attachmentTargetTag } from "./attachment-target";
import { imagePolicyBlockAt } from "./browser-csp-violation";
import { observeApplicationScriptFailure } from "./browser-script-load";
import {
  nearbyBrowserTransportFailure,
  recordApplicationScriptFailure,
} from "./browser-transport-evidence";
import {
  chunkRetryFor,
  type ChunkRetryRecord,
  missingChunkRetryReason,
} from "./chunk-load-retry";
import {
  claimScriptFailureForPendingReload,
  currentBuildId,
} from "./chunk-reload";
import {
  describeExternalImageFallback,
  describeMarkdownImageFallback,
  externalFallbackCopyDecoded,
  externalFallbackCopyTransfer,
  externalImageFallbackDecodedAfterDetach,
  failedExternalFallbackCopy,
  hasVisibleExternalImageFallback,
  hasVisibleMarkdownImageFallback,
  identifyBrowserAutomation,
  isUnavailableMediaFallback,
  pendingExternalFallbackImage,
} from "./client-context";
import { extensionOrigin } from "./error-source";
import { type LocalImageBytes, readLocalImageBytes } from "./local-image-bytes";
import { navigationDataEvidence } from "./navigation-data";
import { OperationalOutcome } from "./operational-outcomes";
import { NAVIGATION_LEAD_MS, pageLifecycle } from "./page-lifecycle";
import {
  describeUrl,
  isApplicationBundlePath,
  isGoogleSpacerImage,
  isGoogleTranslateLogo,
  isGoogleTranslateStylesheet,
  navigationTimingEvidence,
  resourceScheme,
  resourceSourceKind,
  resourceTiming,
  transferredResourceAfter,
  urlExtension,
} from "./resource-diagnostics";
import {
  chunkRetryRefused,
  foreignLinkMarkers,
  hasShortImageBody,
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
import {
  isStylePreloadRepair,
  repairFailedStylePreload,
} from "./style-preload-repair";
import type { EndpointLogger, LoggerMetadata } from "./types";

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
 * Tells one broken file from a phone that dropped its media decoder: the
 * second takes every player of the page with it (prod _iaqIGhAZC2NMCZl).
 */
export function pageMediaEvidence(media: HTMLMediaElement): {
  players: number;
  playersFailed: number;
  durationSeconds: number | null;
  bufferedSeconds: number | null;
} {
  const players = [
    ...media.ownerDocument.querySelectorAll<HTMLMediaElement>("video, audio"),
  ];
  const { buffered, duration } = media;
  return {
    players: players.length,
    playersFailed: players.filter((player) => player.error !== null).length,
    durationSeconds: Number.isFinite(duration) ? duration : null,
    bufferedSeconds:
      buffered.length > 0 ? buffered.end(buffered.length - 1) : null,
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

export function handleResourceLoadError(
  logger: EndpointLogger,
  event: Event,
): void {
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
            // Code 4 alone cannot tell a missing codec from a refused or
            // unreadable response; the browser's own text can.
            mediaErrorMessage: media.error?.message || null,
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
        target.getAttribute(target instanceof HTMLLinkElement ? "href" : "src"),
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
        resource: details.resource,
        applicationBundle,
        foreignElement: details.foreignElement,
        resourceOrigin: details.resourceOrigin,
        resourceExtensionOrigin: details.resourceExtensionOrigin,
        resourceScheme: details.resourceScheme,
        scriptWebpackManaged: script?.hasAttribute("data-webpack"),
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
    // The person's own file cannot be decoded by this browser. Our attachment
    // player marks itself with data-format-fallback and swaps to the file row.
    if (
      event.isTrusted &&
      media instanceof HTMLMediaElement &&
      isUndecodablePickedMedia({
        tag,
        resourceScheme: details.resourceScheme,
        resourceOrigin: details.resourceOrigin,
        responseSource: details.responseSource,
        decodedBodySize: details.decodedBodySize,
        mediaErrorCode: media.error?.code ?? null,
        mediaErrorMessage: media.error?.message ?? null,
        formatFallback: media.dataset["formatFallback"] === "true",
        pickedFileSize: Number(media.dataset["pickedFileSize"]) || null,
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
    // Its component asks the signer whether the file still exists.
    const storedFilePlayer =
      media instanceof HTMLMediaElement &&
      media.dataset["storedFile"] === "true";
    // A transport receipt describes the bytes. The browser's load and CSP
    // events can arrive after the element error, even with HTTP 200.
    const recheck =
      readScriptLifecycle !== null ||
      (link !== null && applicationBundle) ||
      details.responseSource === "never-sent" ||
      (applicationBundle && (details.responseStatus ?? 0) === 0) ||
      image !== null ||
      storedFilePlayer ||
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
    // A local picture has no transfer to read. Its bytes say whether the file
    // is there and the browser cannot decode it, or whether it is gone.
    let localImageBytes: LocalImageBytes | "pending" | null =
      image &&
      src !== null &&
      (details.resourceScheme === "blob:" || details.resourceScheme === "data:")
        ? "pending"
        : null;
    if (localImageBytes === "pending" && src !== null) {
      void readLocalImageBytes(src).then((bytes) => {
        localImageBytes = bytes;
        return undefined;
      });
    }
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
      const lateImageRequestId = failedTransferAtRecheck?.edgeRequestId ?? null;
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
        ? imagePolicyBlockAt(src, failedAt, RESOURCE_RECHECK_MS)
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
                imagePolicyBlockAt(src, failedAt, RESOURCE_RECHECK_MS) !==
                  null))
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
      if (
        event.isTrusted &&
        isHandledStoredMediaRefusal({
          storedFile: storedFilePlayer,
          responseStatus: details.responseStatus,
          placeholderShown:
            isUnavailableMediaFallback(event) &&
            hasVisibleExternalImageFallback(event, src),
        })
      ) {
        logger.info(OperationalOutcome.UNAVAILABLE_MEDIA_PLACEHOLDER_SHOWN, {
          tag,
          responseStatus: details.responseStatus,
          durationMs: details.durationMs,
        });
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
              outcome: imageRetrySettlement?.outcome ?? ("unobserved" as const),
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
      if (
        completed &&
        event.isTrusted &&
        image &&
        !image.isConnected &&
        localImageBytes !== null &&
        localImageBytes !== "pending" &&
        localImageBytes.size > 0 &&
        !localImageBytes.decodesAgain
      ) {
        logger.info(OperationalOutcome.LOCAL_MEDIA_FORMAT_UNSUPPORTED, {
          tag,
          element: details.element,
          ...localImageBytes,
        });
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
        (completed && image !== null && replacementImageDecoded(image, src)) ||
        // Its replacement loaded, even if that one has left the page since.
        (completed && replacementOutcome === "load") ||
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
                ...(localImageBytes !== null && {
                  localImageBytes:
                    localImageBytes === "pending"
                      ? localImageBytes
                      : { ...localImageBytes },
                }),
                ...(!image.isConnected && {
                  replacementImageDecoded: replacementImageDecoded(image, src),
                  replacementImageOutcome: replacementOutcome,
                  sameSourceImagesAtRecheck: sameSourceImages(image, src),
                }),
                imageHasLayoutBoxAtRecheck: image.getClientRects().length > 0,
                imageSourceChanged: (image.currentSrc || image.src) !== src,
                imageCompleteAtRecheck: image.complete,
                imageDecodedAtRecheck: image.complete && image.naturalWidth > 0,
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
            // Read at the recheck, so players that failed just after count.
            ...(media instanceof HTMLMediaElement
              ? { pageMedia: pageMediaEvidence(media) }
              : {}),
            ...(scriptOrLink
              ? { assetStaysConnected: target.isConnected }
              : {}),
            // Whether a page change asked for the script or nothing the
            // visitor waits for (prod togKshgufBBNNtAj).
            ...(script
              ? {
                  scriptSourceChanged: script.src !== src,
                  navigationData: navigationDataEvidence(resourceFailedAt),
                }
              : {}),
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
            pagehideAfterFailureMs: Math.max(0, Date.now() - resourceFailedAt),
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
            : completed &&
                applicationBundle &&
                script?.hasAttribute("data-webpack") &&
                chunkRetryFor(resource) === null
              ? { chunkRetry: missingChunkRetryReason(resource) }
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
            timer = setTimeout(() => reportRecheck(true), RESOURCE_RECHECK_MS);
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
          imagePolicyBlockAt(src, failedAt, RESOURCE_RECHECK_MS) === null &&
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
}
