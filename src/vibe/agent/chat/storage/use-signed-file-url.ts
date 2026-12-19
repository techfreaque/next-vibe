"use client";

/**
 * Signed links for chat media on the page.
 *
 * Players and downloads that leave the page's session (Android's media
 * player and download manager, proxy browsers) cannot send our cookies and
 * were refused (prod j0n461orP0hAqWSU). Media elements and download links
 * therefore use a short-lived signed link to the same file. Requests from one
 * render batch go out as one call; links renew five minutes before they
 * expire. A file the server will not sign keeps its cookie link.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { useCallback, useEffect, useSyncExternalStore } from "react";

import definitions, {
  SIGNED_URLS_MAX_PATHS,
} from "../threads/files/signed-urls/definition";
import {
  mergeSignedFileQuery,
  signableChatFilePath,
} from "./signed-file-url-params";

/** Renew a link this long before it expires. */
const RENEW_BEFORE_MS = 5 * 60 * 1000;
/** Collect the paths of one render pass into one request. */
const BATCH_DELAY_MS = 20;
/** Use the cookie link when no signed link arrived in time. */
const PENDING_FALLBACK_MS = 3000;

interface CachedLink {
  url: string;
  expiresAtMs: number;
}

interface SignContext {
  user: JwtPayloadType;
  logger: EndpointLogger;
  locale: CountryLanguage;
}

/** Signed links by viewer + path; renewal keeps the old link until the new one arrives. */
const cache = new Map<string, CachedLink>();
/** Paths the server would not sign (or no answer in time): keep the cookie link. */
const unsigned = new Set<string>();
const listeners = new Map<string, Set<() => void>>();
const inFlight = new Set<string>();
const queued = new Map<string, string>();
let flushTimer: ReturnType<typeof setTimeout> | null = null;
let flushContext: SignContext | null = null;

function cacheKey(user: JwtPayloadType, path: string): string {
  return `${user.isPublic ? `lead:${user.leadId}` : `user:${user.id}`}|${path}`;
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
  const context = flushContext;
  const batch = [...queued];
  queued.clear();
  if (!context || batch.length === 0) {
    return;
  }
  for (let start = 0; start < batch.length; start += SIGNED_URLS_MAX_PATHS) {
    const chunk = batch.slice(start, start + SIGNED_URLS_MAX_PATHS);
    const response = await apiClient.mutate(
      definitions.POST,
      context.logger,
      context.user,
      { paths: chunk.map(([, path]) => path) },
      undefined,
      context.locale,
    );
    const signed = new Map<string, CachedLink>();
    if (response.success) {
      for (const entry of response.data.urls) {
        signed.set(entry.path, {
          url: entry.url,
          expiresAtMs: entry.expiresAt * 1000,
        });
      }
    }
    for (const [key, path] of chunk) {
      inFlight.delete(key);
      const link = signed.get(path);
      if (link) {
        cache.set(key, link);
        unsigned.delete(key);
      } else if (!cache.has(key)) {
        unsigned.add(key);
      }
      notify(key);
    }
  }
}

function requestSignedLink(
  context: SignContext,
  key: string,
  path: string,
): void {
  if (inFlight.has(key)) {
    return;
  }
  inFlight.add(key);
  queued.set(key, path);
  flushContext = context;
  flushTimer ??= setTimeout(() => {
    void flush();
  }, BATCH_DELAY_MS);
}

/**
 * The link to use for a chat media element or download: a signed link for a
 * stored chat file, `undefined` while it is being made (render no src yet),
 * the original `src` for anything else or when signing failed.
 */
export function useSignedChatFileUrl(
  src: string | null | undefined,
): string | null | undefined {
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const locale = useWidgetLocale();
  const path = signableChatFilePath(src);
  const key = path ? cacheKey(user, path) : null;

  const subscribeKey = useCallback(
    (listener: () => void): (() => void) =>
      key ? subscribe(key, listener) : (): void => undefined,
    [key],
  );
  const snapshot = useSyncExternalStore(
    subscribeKey,
    (): string | null | undefined => {
      if (!key) {
        return null;
      }
      const link = cache.get(key);
      if (link) {
        return link.url;
      }
      return unsigned.has(key) ? null : undefined;
    },
    (): undefined => undefined,
  );

  // Ask for a link when none is cached; give up waiting after a few seconds.
  useEffect(() => {
    if (!key || !path || cache.has(key) || unsigned.has(key)) {
      return undefined;
    }
    requestSignedLink({ user, logger, locale }, key, path);
    const fallback = setTimeout(() => {
      if (!cache.has(key)) {
        unsigned.add(key);
        notify(key);
      }
    }, PENDING_FALLBACK_MS);
    return (): void => clearTimeout(fallback);
  }, [key, path, user, logger, locale]);

  // Renew five minutes before expiry; the old link serves until then.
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
          requestSignedLink({ user, logger, locale }, key, path);
        }
      },
      Math.max(0, link.expiresAtMs - RENEW_BEFORE_MS - Date.now()),
    );
    return (): void => clearTimeout(renew);
  }, [key, path, snapshot, user, logger, locale]);

  if (!path || !src) {
    return src;
  }
  if (snapshot === undefined) {
    return undefined;
  }
  return snapshot ? mergeSignedFileQuery(src, snapshot) : src;
}
