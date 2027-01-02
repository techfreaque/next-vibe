"use client";

/**
 * Signed links for chat media on the page.
 *
 * Players and downloads that leave the page's session (Android's media
 * player and download manager, proxy browsers) cannot send our cookies and
 * were refused (prod j0n461orP0hAqWSU). Media elements and download links
 * therefore use a short-lived signed link to the same file. Requests from one
 * render batch go out as one call; links renew five minutes before they
 * expire. The element waits for its signed link: a cookie link handed to an
 * iOS/WebKit download or player leaves the session and is refused (prod
 * j0n461orP0hAqWSU, MobileSafari CFNetwork fetching an .mp4). Only a real
 * signing or storage failure falls back to the cookie link, marked
 * `via=fallback`. The app shows explicit access refusals as unavailable.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { pageLifecycle } from "next-vibe/logger/page-lifecycle";
import type { EndpointLogger } from "next-vibe/logger/types";
import { usePathname } from "next-vibe/ui/hooks/use-pathname";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { callApiReportsFailure } from "next-vibe/unified-ui/hooks/call-api-report-policy";
import { executeMutation } from "next-vibe/unified-ui/hooks/mutation-executor";
import {
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useSyncExternalStore,
} from "react";

import definitions, {
  SIGNED_URLS_MAX_PATHS,
} from "../threads/files/signed-urls/definition";
import {
  mergeSignedFileQuery,
  signableChatFilePath,
  withAttachmentLinkVia,
} from "./signed-file-url-params";

/** Renew a link this long before it expires. */
const RENEW_BEFORE_MS = 5 * 60 * 1000;
/** Collect the paths of one render pass into one request. */
const BATCH_DELAY_MS = 20;

interface CachedLink {
  url: string;
  expiresAtMs: number;
}

interface SignContext {
  user: JwtPayloadType;
  logger: EndpointLogger;
  locale: CountryLanguage;
}

type SigningOrigin = {
  surface: "chat" | "studio" | "cortex" | "other";
  source: "attachment" | "markdown" | "studio-reference";
  trigger: "render" | "resume" | "renewal" | "player-error";
};

/** Signed links by viewer + path; renewal keeps the old link until the new one arrives. */
const cache = new Map<string, CachedLink>();
const FILE_UNAVAILABLE = Symbol("file-unavailable");
type LinkSnapshot = string | typeof FILE_UNAVAILABLE | null | undefined;

/** `never-stored`: a link to a file the chat never had, no use asking again. */
const unsigned = new Map<string, "fallback" | "unavailable" | "never-stored">();
const listeners = new Map<string, Set<() => void>>();
interface SigningSession {
  viewer: string;
  context: SignContext;
  inFlight: Map<string, SigningOrigin | undefined>;
  queued: Map<string, { path: string; origin?: SigningOrigin }>;
}

let signingSession: SigningSession | null = null;
let flushTimer: ReturnType<typeof setTimeout> | null = null;

function viewerKey(user: JwtPayloadType): string {
  return user.isPublic
    ? `lead:${user.leadId}`
    : `user:${user.id}:lead:${user.leadId}`;
}

function cacheKey(user: JwtPayloadType, path: string): string {
  return `${viewerKey(user)}|${path}`;
}

function isFresh(key: string, nowMs: number): boolean {
  const link = cache.get(key);
  return link !== undefined && link.expiresAtMs - RENEW_BEFORE_MS > nowMs;
}

function notify(key: string): void {
  for (const listener of listeners.get(key) ?? []) {
    listener();
  }
}

function subscribe(key: string, listener: () => void): () => void {
  let set = listeners.get(key);
  if (!set) {
    set = new Set();
    listeners.set(key, set);
  }
  set.add(listener);
  return (): void => {
    set.delete(listener);
  };
}

async function flush(): Promise<void> {
  flushTimer = null;
  const session = signingSession;
  if (!session) {
    return;
  }
  const { context, queued, inFlight } = session;
  const batch = [...queued];
  queued.clear();
  for (let start = 0; start < batch.length; start += SIGNED_URLS_MAX_PATHS) {
    const chunk = batch.slice(start, start + SIGNED_URLS_MAX_PATHS);
    for (const [key] of chunk) {
      inFlight.set(key, undefined);
    }
    const startedAt = Date.now();
    let requestId: string | undefined;
    const response = await executeMutation({
      endpoint: definitions.POST,
      logger: context.logger,
      user: context.user,
      requestData: { paths: chunk.map(([, { path }]) => path) },
      pathParams: undefined,
      locale: context.locale,
      onRequestId: (id) => {
        requestId = id;
      },
      // Signing stores nothing, so a lost request is asked again, also once the
      // browser is back online, and one cut off by a closing page is a read.
      options: {
        retryIdempotentTransport: true,
        refetchesOnReconnect: true,
      },
    });
    // A cookie-backed call can finish after the browser switched accounts.
    // Once we observe the switch, discard the previous session's response.
    if (signingSession !== session) {
      return;
    }
    const signed = new Map<string, CachedLink>();
    if (response.success) {
      for (const entry of response.data.urls) {
        signed.set(entry.path, {
          url: entry.url,
          expiresAtMs: entry.expiresAt * 1000,
        });
      }
    }
    const refused = new Set(response.success ? response.data.refusedPaths : []);
    const neverStored = new Set(
      response.success ? response.data.neverStoredPaths : [],
    );
    const unsignedPaths = chunk.filter(([, { path }]) => !signed.has(path));
    const missing = unsignedPaths.length;
    if (!response.success || missing > 0) {
      const missingReasons = response.success
        ? response.data.missingReasons
        : undefined;
      // One failure, one row: the signer warns for the omissions it accounts
      // for, and callApi reports a failed request or settles one that a
      // closing page cut off.
      const isReportedElsewhere = response.success
        ? missingReasons !== undefined &&
          Object.values(missingReasons).reduce(
            (total, count) => total + count,
            0,
          ) === missing
        : callApiReportsFailure(
            response.errorType.errorKey,
            context.user.isPublic,
          );
      const level = isReportedElsewhere ? "info" : "warn";
      const unsignedOrigins: Record<string, number> = {};
      for (const [, { origin }] of unsignedPaths) {
        if (origin) {
          const label = `${origin.surface}/${origin.source}/${origin.trigger}`;
          unsignedOrigins[label] = (unsignedOrigins[label] ?? 0) + 1;
        }
      }
      context.logger[level]("Chat file links could not be signed", {
        requestId,
        signingFailure: response.success ? "not-signed" : "request-failed",
        errorKey: response.success ? null : response.errorType.errorKey,
        refusalDetail: {
          requested: chunk.length,
          missing,
          renewal: chunk.filter(([key]) => cache.has(key)).length,
          ...(Object.keys(unsignedOrigins).length > 0 && { unsignedOrigins }),
          ...(missingReasons && { missingReasons }),
        },
        ...(!response.success
          ? pageLifecycle().lifecycleEvidence({
              startedAt,
              failedAt: Date.now(),
            })
          : {}),
      });
    }
    for (const [key, { path }] of chunk) {
      const resumeOrigin = inFlight.get(key);
      inFlight.delete(key);
      if (!response.success && resumeOrigin) {
        requestSignedLink(session.context, key, path, resumeOrigin);
        continue;
      }
      const link = signed.get(path);
      if (link) {
        // A player keeps the address it has while that is good for long.
        if (!isFresh(key, Date.now())) {
          cache.set(key, link);
        }
        unsigned.delete(key);
      } else if (refused.has(path)) {
        cache.delete(key);
        unsigned.set(
          key,
          neverStored.has(path) ? "never-stored" : "unavailable",
        );
      } else {
        unsigned.set(key, "fallback");
      }
      notify(key);
    }
  }
}

/** Queue a signing request for one path (one batch per render pass). */
export function requestSignedLink(
  context: SignContext,
  key: string,
  path: string,
  origin?: SigningOrigin,
): void {
  if (unsigned.get(key) === "never-stored") {
    return;
  }
  const viewer = viewerKey(context.user);
  if (signingSession?.viewer !== viewer) {
    signingSession = {
      viewer,
      context,
      inFlight: new Map(),
      queued: new Map(),
    };
  }
  if (signingSession.inFlight.has(key)) {
    // Keep a refresh that arrived during the request in case that request fails.
    if (origin?.trigger === "resume" && !signingSession.queued.has(key)) {
      signingSession.inFlight.set(key, origin);
    }
    return;
  }
  signingSession.context = context;
  signingSession.inFlight.set(key, undefined);
  signingSession.queued.set(key, { path, origin });
  flushTimer ??= setTimeout(() => {
    void flush();
  }, BATCH_DELAY_MS);
}

/** The page a signing request comes from. */
function useSigningSurface(): SigningOrigin["surface"] {
  const page = usePathname().split("/")[2];
  return page === "threads"
    ? "chat"
    : page === "media-studio" || page === "create"
      ? "studio"
      : page === "cortex"
        ? "cortex"
        : "other";
}

/**
 * Asks the signer again about a file whose player failed. A signed link lives
 * on in this tab after its chat was deleted elsewhere, and the player cannot
 * read the 404 (Chrome reports status 0). A refusal turns the link into
 * `null`; a file that is still there keeps its link.
 */
export function useRecheckChatFileLink(
  src: string | null | undefined,
): () => void {
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const locale = useWidgetLocale();
  const surface = useSigningSurface();
  const path = signableChatFilePath(src);
  const askedFor = useRef<string | null>(null);
  return useCallback((): void => {
    // Once per file: a second failure of the same player says nothing new.
    if (!path || askedFor.current === path) {
      return;
    }
    askedFor.current = path;
    requestSignedLink({ user, logger, locale }, cacheKey(user, path), path, {
      surface,
      source: surface === "studio" ? "studio-reference" : "attachment",
      trigger: "player-error",
    });
  }, [path, user, logger, locale, surface]);
}

/**
 * The link to use for a chat media element or download: a signed link for a
 * stored chat file, `undefined` while it is being made (render no src or
 * link yet), `null` for a definitively refused stored file, the original
 * `src` for anything else, or the cookie link after a signing failure.
 */
export function useSignedChatFileUrl(
  src: string | null | undefined,
  source: "attachment" | "markdown" = "attachment",
): string | null | undefined {
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const locale = useWidgetLocale();
  const surface = useSigningSurface();
  const signingSource = surface === "studio" ? "studio-reference" : source;
  const path = signableChatFilePath(src);
  const key = path ? cacheKey(user, path) : null;

  const subscribeKey = useCallback(
    (listener: () => void): (() => void) =>
      key ? subscribe(key, listener) : (): void => undefined,
    [key],
  );
  const snapshot = useSyncExternalStore(
    subscribeKey,
    (): LinkSnapshot => linkSnapshot(key),
    (): undefined => undefined,
  );

  // Browsers can suspend timers while the tab is hidden or frozen, so
  // recheck on return before offering the cached link again.
  useEffect(() => {
    if (!key || !path) {
      return undefined;
    }
    const refresh = (afterResume = false): void => {
      const needsLink = cache.has(key)
        ? !isFresh(key, Date.now())
        : afterResume || !unsigned.has(key);
      if (needsLink) {
        requestSignedLink({ user, logger, locale }, key, path, {
          surface,
          source: signingSource,
          trigger: afterResume ? "resume" : "render",
        });
      }
      notify(key);
    };
    refresh();
    const lifecycle = pageLifecycle();
    const refreshAfterResume = (): void => refresh(true);
    const stopVisible = lifecycle.onPageLifecycle(
      "visible",
      refreshAfterResume,
    );
    const stopRestore = lifecycle.onPageLifecycle(
      "pageshow",
      refreshAfterResume,
    );
    const stopWake = lifecycle.onPageLifecycle(
      "device-wake",
      refreshAfterResume,
    );
    const stopOnline = lifecycle.onPageLifecycle("online", refreshAfterResume);
    return (): void => {
      stopVisible();
      stopRestore();
      stopWake();
      stopOnline();
    };
  }, [key, path, user, logger, locale, surface, signingSource]);

  // Renew ahead of expiry and remove the old link at its expiry even if
  // the renewal is still pending or has failed.
  useEffect(() => {
    if (!key || !path || typeof snapshot !== "string") {
      return undefined;
    }
    const link = cache.get(key);
    if (!link) {
      return undefined;
    }
    const renew = setTimeout(
      () => {
        if (!isFresh(key, Date.now())) {
          requestSignedLink({ user, logger, locale }, key, path, {
            surface,
            source: signingSource,
            trigger: "renewal",
          });
        }
      },
      Math.max(0, link.expiresAtMs - RENEW_BEFORE_MS - Date.now()),
    );
    const expire = setTimeout(
      () => notify(key),
      Math.max(0, link.expiresAtMs - Date.now()),
    );
    return (): void => {
      clearTimeout(renew);
      clearTimeout(expire);
    };
  }, [key, path, snapshot, user, logger, locale, surface, signingSource]);

  return resolveChatFileLink(src, path, snapshot);
}

/** Only a confirmed access refusal uses the unavailable state. */
function linkSnapshot(key: string | null): LinkSnapshot {
  if (!key) {
    return null;
  }
  const link = cache.get(key);
  if (link && link.expiresAtMs > Date.now()) {
    return link.url;
  }
  const refusal = unsigned.get(key);
  if (refusal === "unavailable" || refusal === "never-stored") {
    return FILE_UNAVAILABLE;
  }
  return refusal === "fallback" ? null : undefined;
}

/**
 * The hook's answer for a `src` from its signable path and cache snapshot:
 * anything not signable unchanged, `undefined` while pending, the signed
 * link, or the `via=fallback` cookie link after a failed signing.
 */
export function resolveChatFileLink(
  src: string | null | undefined,
  path: string | null,
  snapshot: LinkSnapshot,
): string | null | undefined {
  if (!path || !src) {
    return src;
  }
  if (snapshot === undefined) {
    return undefined;
  }
  if (snapshot === FILE_UNAVAILABLE) {
    return null;
  }
  return snapshot
    ? mergeSignedFileQuery(src, snapshot)
    : withAttachmentLinkVia(src, "fallback");
}

/** The current answer for one viewer and `src` without React (tests, callbacks). */
export function currentChatFileLink(
  user: JwtPayloadType,
  src: string | null | undefined,
): string | null | undefined {
  const path = signableChatFilePath(src);
  return resolveChatFileLink(
    src,
    path,
    linkSnapshot(path ? cacheKey(user, path) : null),
  );
}

/** The shared cache key of one viewer's path. */
export function chatFileLinkKey(user: JwtPayloadType, path: string): string {
  return cacheKey(user, path);
}

/**
 * Render-prop form of the hook for shared renderers that cannot call it
 * themselves (markdown links and videos in a chat view).
 */
export function SignedChatFileLink({
  src,
  children,
}: {
  src: string | null | undefined;
  children: (link: string | null | undefined) => ReactNode;
}): ReactNode {
  return children(useSignedChatFileUrl(src, "markdown"));
}
