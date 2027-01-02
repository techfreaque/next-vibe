import { isStorageUrl } from "../agent/chat/storage/storage-url";
import type { ChunkRetryRecord } from "./chunk-load-retry";
import type { FallbackCopyTransfer } from "./client-context";
import { REFUSED_IN_BROWSER_MS } from "./page-lifecycle";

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

/**
 * A player of a stored chat file whose file is gone: the signer refused it
 * after the failure and our placeholder took the player's place. Chrome gives
 * a media element's 404 as status 0, so the placeholder is the proof. An
 * answer that names a server failure stays a warning.
 */
export function isHandledStoredMediaRefusal(details: {
  storedFile: boolean;
  responseStatus: number | null;
  placeholderShown: boolean;
}): boolean {
  return (
    details.storedFile &&
    details.placeholderShown &&
    (details.responseStatus === null ||
      details.responseStatus === 0 ||
      details.responseStatus === 404)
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
 * Time does not matter when the browser refused all pictures and only them.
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
  const onlyPicturesRefused = copy?.onlyPicturesRefused === true;
  const badgeRefusedAtOnce =
    details.durationMs !== null &&
    details.durationMs <= BLOCKED_BEFORE_REQUEST_MAX_MS;
  return (
    details.tag === "img" &&
    details.resourceOrigin === "cross-origin" &&
    (details.resourceFailureKind === "opaque-or-no-response" ||
      details.resourceFailureKind === "no-resource-timing") &&
    (details.durationMs === null ||
      badgeRefusedAtOnce ||
      onlyPicturesRefused) &&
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
      ((badgeRefusedAtOnce || onlyPicturesRefused) &&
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
 * and stays a warning. Time does not matter when the browser refused all
 * pictures of the page and only them.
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
    onlyPicturesRefused?: boolean;
  } | null;
}): boolean {
  const { retryTransfer } = details;
  const refusedInTime = (elapsedMs: number | null): boolean =>
    elapsedMs !== null &&
    (elapsedMs <= BLOCKED_BEFORE_REQUEST_MAX_MS ||
      retryTransfer?.onlyPicturesRefused === true);
  return (
    details.tag === "img" &&
    details.resourceOrigin === "same-origin" &&
    details.online &&
    details.visibilityAtFailure === "visible" &&
    details.retryOutcome === "error" &&
    refusedInTime(details.retryElapsedMs) &&
    retryTransfer !== null &&
    retryTransfer.responseSource === "never-sent" &&
    retryTransfer.responseStatus === 0 &&
    retryTransfer.transferSize === 0 &&
    retryTransfer.decodedBodySize === 0 &&
    retryTransfer.nextHopProtocol === null &&
    retryTransfer.resourceTimingPhase === "no-request-start" &&
    refusedInTime(retryTransfer.durationMs) &&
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

/** A template name nobody filled in, e.g. `__PULLTAB_CSS_URL__`. */
const UNFILLED_TEMPLATE_URL = /(?:^|\/)__[A-Z][A-Z0-9_]*__$/;

/** A bundler chunk asked for at the site root. Ours are under `/_next/`. */
const ROOT_CHUNK_PATH = /^\/static\/chunks\/[^/]+\.js$/;

/**
 * A script or stylesheet our app never rendered that points elsewhere, or at
 * a path only its author's own bundle knows, which the browser resolves
 * against our page: an unfilled template name (prod asNNFzTnGzIjTYEP: an
 * add-on's `div > link` in Firefox) or a chunk of a bundle built for another
 * site root (prod wkUYdLYDC0m1fIXu). Our own loader marks its script elements.
 */
export function isForeignCrossOriginScriptResource(details: {
  tag: string;
  resource?: string | null;
  applicationBundle: boolean;
  foreignElement: boolean;
  resourceOrigin: string | null;
  resourceExtensionOrigin: string | null;
  resourceScheme?: string | null;
  scriptWebpackManaged?: boolean;
}): boolean {
  return (
    !details.applicationBundle &&
    details.foreignElement &&
    ((details.tag === "script" &&
      (details.resourceOrigin === "cross-origin" ||
        details.resourceExtensionOrigin !== null ||
        (details.scriptWebpackManaged === false &&
          ROOT_CHUNK_PATH.test(details.resource ?? "")))) ||
      (details.tag === "link" &&
        (details.resourceExtensionOrigin !== null ||
          details.resourceScheme === "chrome:")) ||
      ((details.tag === "script" || details.tag === "link") &&
        UNFILLED_TEMPLATE_URL.test(details.resource ?? "")))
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
/**
 * Chromium's text for a container it read whose codecs it lacks. Other bytes,
 * an error page or a missing file get another text.
 */
const MEDIA_CODEC_UNSUPPORTED = "DEMUXER_ERROR_NO_SUPPORTED_STREAMS";
/** HTMLMediaElement NETWORK_NO_SOURCE. */
const MEDIA_NETWORK_NO_SOURCE = 3;

/**
 * A file the person picked that this browser cannot decode (e.g.
 * QuickTime/HEVC in Chrome, prod 8M0Ot9FqoVLfyKXl), on one of our media
 * elements that swaps to the file row on that error. Before the upload it is a
 * local blob:. After it, the file itself is proven to be the reason by a
 * delivery of every stored byte (prod 9Xh3bExgBYb5IuyN: a 2,254-byte test
 * upload) or by the browser having read its container: Chromium then cancels
 * the download and reports zero bytes (prod IFGRtzNu7LN9zfCN).
 * Every other network-sourced media failure keeps the warning.
 */
export function isUndecodablePickedMedia(details: {
  tag: string;
  resourceScheme: string | null;
  resourceOrigin: string | null;
  responseSource: string | null;
  decodedBodySize: number | null;
  mediaErrorCode: number | null;
  mediaErrorMessage: string | null;
  formatFallback: boolean;
  /** Stored size of the person's upload, null for any other file. */
  pickedFileSize: number | null;
}): boolean {
  return (
    (details.tag === "video" || details.tag === "audio") &&
    details.formatFallback &&
    details.mediaErrorCode === MEDIA_SRC_NOT_SUPPORTED &&
    (details.resourceScheme === "blob:" ||
      (details.resourceOrigin === "same-origin" &&
        details.pickedFileSize !== null &&
        details.pickedFileSize > 0 &&
        (details.mediaErrorMessage?.includes(MEDIA_CODEC_UNSUPPORTED) ||
          (details.responseSource === "edge" &&
            details.decodedBodySize === details.pickedFileSize))))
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

export function hasShortImageBody(details: {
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
