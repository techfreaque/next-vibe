"use client";

import {
  addDocumentListener,
  addWindowListener,
  getVisibilityState,
} from "next-vibe/ui/lib/dom";
import { isOnline } from "next-vibe/ui/lib/media";

import { pageLifecycle } from "../../logger/page-lifecycle";

const DEFAULT_CONCURRENT_DROP_RETRY_DELAYS_MS: readonly number[] = [
  1_000, 2_000,
];
export let concurrentDropRetryDelaysMs: readonly number[] =
  DEFAULT_CONCURRENT_DROP_RETRY_DELAYS_MS;

/** Test hook: override concurrent-drop read retry backoff delays. */
export function setConcurrentDropRetryDelaysForTests(
  delaysMs?: readonly number[],
): void {
  concurrentDropRetryDelaysMs =
    delaysMs ?? DEFAULT_CONCURRENT_DROP_RETRY_DELAYS_MS;
}

/** Page visibility, null outside a browser document (SSR, workers). */
export function currentVisibility(): string | null {
  try {
    return getVisibilityState();
  } catch {
    return null;
  }
}

export function browserOnline(): boolean {
  try {
    return isOnline();
  } catch {
    return true;
  }
}

export interface RetryBackoffResult {
  outcome: "retry" | "page-unloaded" | "unavailable";
}

export function waitForRetryBackoff(
  delayMs: number,
  startedAt: number,
  signal?: AbortSignal,
  canRetry = browserCanRetryRead,
): Promise<RetryBackoffResult> {
  if (signal?.aborted) {
    return Promise.resolve({ outcome: "unavailable" });
  }
  const unloadedAfterMs = pageLifecycle().pageUnloadedSince(startedAt);
  if (unloadedAfterMs !== null) {
    return Promise.resolve({
      outcome: "page-unloaded",
    });
  }
  if (delayMs <= 0) {
    return Promise.resolve({
      outcome: canRetry() ? "retry" : "unavailable",
    });
  }
  return new Promise<RetryBackoffResult>((resolve) => {
    let settled = false;
    const finish = (result: RetryBackoffResult): void => {
      if (settled) {
        return;
      }
      settled = true;
      clearTimeout(timer);
      removePageHide();
      signal?.removeEventListener("abort", cancel);
      resolve(result);
    };
    const cancel = (): void => {
      finish({ outcome: "unavailable" });
    };
    const removePageHide = pageLifecycle().onPageLifecycle(
      "pagehide",
      (event) => {
        if (!event.persisted) {
          finish({ outcome: "page-unloaded" });
        }
      },
    );
    const timer = setTimeout(() => {
      finish({
        outcome: canRetry() ? "retry" : "unavailable",
      });
    }, delayMs);
    signal?.addEventListener("abort", cancel, { once: true });
  });
}

export function browserCanRetryRead(): boolean {
  return currentVisibility() === "visible" && browserOnline();
}

interface RequestRetryWaitResult {
  outcome: "retry" | "page-unloaded" | "aborted" | "unavailable";
  sawVisibleBeforeUnload: boolean;
}

/** A suspended document can be hidden for hours before the next useful request. */
export function waitForRequestRetry(
  startedAt: number,
  signal?: AbortSignal,
): Promise<RequestRetryWaitResult> {
  if (signal?.aborted) {
    return Promise.resolve({
      outcome: "aborted",
      sawVisibleBeforeUnload: false,
    });
  }
  if (pageLifecycle().pageUnloadedSince(startedAt) !== null) {
    return Promise.resolve({
      outcome: "page-unloaded",
      sawVisibleBeforeUnload: false,
    });
  }
  if (!globalThis.document) {
    return Promise.resolve({
      outcome: "unavailable",
      sawVisibleBeforeUnload: false,
    });
  }
  if (browserCanRetryRead()) {
    return Promise.resolve({
      outcome: "retry",
      sawVisibleBeforeUnload: false,
    });
  }
  return new Promise<RequestRetryWaitResult>((resolve) => {
    let sawVisibleBeforeUnload = currentVisibility() === "visible";
    const onAbort = (): void => {
      finish("aborted");
    };
    const finish = (outcome: RequestRetryWaitResult["outcome"]): void => {
      removeVisibility();
      removeOnline?.();
      removePageShow?.();
      removePageHide();
      signal?.removeEventListener("abort", onAbort);
      resolve({ outcome, sawVisibleBeforeUnload });
    };
    const check = (): void => {
      if (currentVisibility() === "visible") {
        sawVisibleBeforeUnload = true;
      }
      if (browserCanRetryRead()) {
        finish("retry");
      }
    };
    signal?.addEventListener("abort", onAbort, { once: true });
    const removeVisibility = addDocumentListener("visibilitychange", check);
    const removeOnline =
      typeof window !== "undefined" ? addWindowListener("online", check) : null;
    const removePageShow =
      typeof window !== "undefined"
        ? addWindowListener("pageshow", check)
        : null;
    const removePageHide = pageLifecycle().onPageLifecycle(
      "pagehide",
      (event) => {
        if (!event.persisted) {
          finish("page-unloaded");
        }
      },
    );
  });
}

/** Give an interrupted write a fresh chance once the browser returns. */
export async function waitForInterruptedWriteRetry(
  startedAt: number,
  requestId: string | undefined,
  signal: AbortSignal,
): Promise<boolean> {
  const wasParked = !browserCanRetryRead();
  if ((await waitForRequestRetry(startedAt, signal)).outcome !== "retry") {
    return false;
  }
  // An isolated upload can fail twice on the same connection in quick
  // succession. Use the existing transport backoff even without a sibling
  // error, and start it after the browser is visible and online.
  if (!requestId && !wasParked) {
    return true;
  }
  const backoff = await waitForRetryBackoff(
    concurrentDropRetryDelaysMs[0] ?? 0,
    startedAt,
    signal,
  );
  return (
    backoff.outcome !== "page-unloaded" &&
    (await waitForRequestRetry(startedAt, signal)).outcome === "retry"
  );
}
