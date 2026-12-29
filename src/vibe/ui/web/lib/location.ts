import { z } from "zod";

import type { EndpointLogger } from "../../../logger/types";

export function getCurrentUrl(): string {
  return window.location.href;
}

export function getCurrentOrigin(): string {
  return window.location.origin;
}

export function getCurrentPathname(): string {
  return window.location.pathname;
}

export function getCurrentSearch(): string {
  return window.location.search;
}

export function getCurrentHostname(): string {
  return window.location.hostname;
}

export function getCurrentProtocol(): string {
  return window.location.protocol;
}

export function getCurrentHost(): string {
  return window.location.host;
}

export function openUrl(url: string): void {
  window.location.href = url;
}

/**
 * Open a URL in a new tab. Pass a logger so a popup blocker swallowing the
 * window (window.open returns null) reaches the error log.
 */
export function openInNewTab(url: string, logger: EndpointLogger): void {
  const opened = window.open(url, "_blank");
  if (!opened) {
    logger.warn("window.open returned null (popup blocked?)", {
      operation: "openInNewTab",
      urlScheme: url.split(":")[0]?.slice(0, 16) ?? null,
    });
  }
}

let pageNavigationRequestedAt: number | null = null;

export function assignUrl(url: string): void {
  pageNavigationRequestedAt = Date.now();
  window.location.assign(url);
}

/**
 * When this document last asked the browser to navigate away (assignUrl).
 * Loads still in flight are cancelled by that navigation, not failed.
 */
export function getPageNavigationRequestedAt(): number | null {
  return pageNavigationRequestedAt;
}

export function reloadPage(): void {
  window.location.reload();
}

type HistoryChange = "write" | "traverse";
type HistoryListener = (change: HistoryChange) => void;
const historyListeners = new Set<HistoryListener>();

function publishHistoryWrite(): void {
  for (const listener of historyListeners) {
    listener("write");
  }
}

function publishHistoryTraversal(): void {
  for (const listener of historyListeners) {
    listener("traverse");
  }
}

/** Observe application history writes and browser traversal through one listener. */
export function subscribeToBrowserHistory(
  listener: HistoryListener,
): () => void {
  if (historyListeners.size === 0) {
    window.addEventListener("popstate", publishHistoryTraversal);
  }
  historyListeners.add(listener);
  return (): void => {
    historyListeners.delete(listener);
    if (historyListeners.size === 0) {
      window.removeEventListener("popstate", publishHistoryTraversal);
    }
  };
}

const tanstackHistoryStateSchema = z.object({
  __TSR_index: z.number(),
  __TSR_key: z.string().optional(),
  key: z.string().optional(),
});

function historyWriteState(
  push: boolean,
  navState: string | undefined,
): {
  __TSR_index?: number;
  __TSR_key?: string;
  key?: string;
  [HISTORY_NAV_STATE_KEY]?: string;
} | null {
  const widgetState =
    navState === undefined ? null : { [HISTORY_NAV_STATE_KEY]: navState };
  const tanstack = tanstackHistoryStateSchema.safeParse(window.history.state);
  if (!tanstack.success) {
    // Next.js copies its router state into the data supplied to its wrapper.
    return widgetState;
  }
  if (!push) {
    return { ...tanstack.data, ...widgetState };
  }
  const key = crypto.randomUUID();
  return {
    __TSR_index: tanstack.data.__TSR_index + 1,
    __TSR_key: key,
    key,
    ...widgetState,
  };
}

export function silentPushState(url: string, navState?: string): void {
  window.history.pushState(historyWriteState(true, navState), "", url);
  publishHistoryWrite();
}

export function silentReplaceState(url: string, navState?: string): void {
  const current = getCurrentUrl();
  if (
    navState !== undefined ||
    new URL(url, current).href !== current ||
    getHistoryNavState() !== null
  ) {
    window.history.replaceState(historyWriteState(false, navState), "", url);
    publishHistoryWrite();
  }
}

/** history.state key holding the widget navigation stack (JSON string). */
export const HISTORY_NAV_STATE_KEY = "__vibeNav";

const historyNavStateSchema = z.object({
  [HISTORY_NAV_STATE_KEY]: z.string(),
});

/** The widget navigation state stored on the current history entry. */
export function getHistoryNavState(): string | null {
  const parsed = historyNavStateSchema.safeParse(window.history.state);
  return parsed.success ? parsed.data[HISTORY_NAV_STATE_KEY] : null;
}

export function historyGo(delta: number): void {
  window.history.go(delta);
}

export function historyBack(): void {
  window.history.back();
}

/**
 * One page back when that page is ours, otherwise to `fallback`: after a link
 * from a search result or a mail, or in a new tab, back would leave or do nothing.
 */
export function historyBackOr(fallback: string): void {
  const cameFromUs =
    window.history.length > 1 &&
    document.referrer.startsWith(`${getCurrentOrigin()}/`);
  // The Navigation API lists only entries of our origin. Older browsers lack it.
  const canGoBack =
    "navigation" in window ? window.navigation.canGoBack : cameFromUs;
  if (canGoBack) {
    historyBack();
  } else {
    assignUrl(fallback);
  }
}

export function replaceUrl(url: string): void {
  window.location.replace(url);
}

export function openWithTarget(
  url: string,
  target: string,
  logger: EndpointLogger,
): void {
  const opened = window.open(url, target);
  if (!opened) {
    logger.warn("window.open returned null (popup blocked?)", {
      operation: "openWithTarget",
      target,
      urlScheme: url.split(":")[0]?.slice(0, 16) ?? null,
    });
  }
}
