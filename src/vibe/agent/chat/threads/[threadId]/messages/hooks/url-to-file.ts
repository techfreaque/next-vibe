"use client";

import { isBrowserNetworkLossMessage } from "next-vibe/core/utils/parse-error";
import { TEARDOWN_LEAD_MS } from "next-vibe/logger/page-lifecycle";
import {
  readEdgeRequestTimingHeader,
  readEdgeTimingHeader,
} from "next-vibe/realtime/core/proxy-timing";
import {
  concurrentDropRetryDelaysMs,
  waitForRequestRetry,
  waitForRetryBackoff,
} from "next-vibe/unified-ui/hooks/request-retry";

/**
 * Download a stored attachment for editing or branching a message.
 * A download the network cut is tried again once the line had time to come back.
 * Returns null if it still fails, with one receipt of the last attempt. A cut
 * download is reported only when the page stays: a browser that is loading the
 * next document refuses every request at once (prod Eda2sCBPPNzWaDVT: three
 * refused in 0 ms, page gone within 2 s).
 */
export async function urlToFile(
  url: string,
  filename: string,
  mimeType: string,
  /** Fixture-aware fetch when called inside a stream; defaults to live fetch. */
  // oxlint-disable-next-line restricted/restricted-syntax -- live-fetch default for callers without a fixture chain
  fetchImpl: typeof globalThis.fetch = fetch,
  onFailure?: (receipt: {
    phase: "fetch" | "response" | "body";
    status: number | null;
    redirected: boolean | null;
    durationMs: number;
    edgeRequestId: string | null;
    edgeTimingNode: string | null;
    browserNetworkLoss: boolean;
    aborted: boolean;
    attempts: number;
  }) => void,
): Promise<File | null> {
  const firstStartedAt = Date.now();
  for (let attempt = 0; ; attempt++) {
    const startedAt = performance.now();
    let response: Response | null = null;
    let networkLoss = false;
    let aborted = false;
    try {
      response =
        attempt === 0
          ? await fetchImpl(url)
          : await fetchImpl(url, { cache: "reload" });
      if (response.ok) {
        const blob = await response.blob();
        return new File([blob], filename, { type: mimeType });
      }
    } catch (error) {
      if (error instanceof Error) {
        networkLoss = isBrowserNetworkLossMessage(error.message);
        aborted = error.name === "AbortError";
      }
    }

    const retryDelayMs = concurrentDropRetryDelaysMs[attempt];
    if (networkLoss && !aborted && retryDelayMs !== undefined) {
      // An immediate retry meets the same dead line (prod Y5_08ljJ0rFgAuHr:
      // refused after 27 ms). A page that is gone needs no file.
      const pause = await waitForRetryBackoff(retryDelayMs, firstStartedAt);
      const readiness =
        pause.outcome === "page-unloaded"
          ? pause
          : await waitForRequestRetry(firstStartedAt);
      if (readiness.outcome === "page-unloaded") {
        return null;
      }
      continue;
    }
    const timing = response?.headers.get("server-timing") ?? null;
    const receipt = {
      phase: response === null ? "fetch" : response.ok ? "body" : "response",
      status: response?.status ?? null,
      redirected: response?.redirected ?? null,
      durationMs: Math.round(performance.now() - startedAt),
      edgeRequestId: readEdgeRequestTimingHeader(timing),
      edgeTimingNode: readEdgeTimingHeader(timing),
      browserNetworkLoss: networkLoss,
      aborted,
      attempts: attempt + 1,
    } as const;
    if (networkLoss && !aborted) {
      void waitForRetryBackoff(TEARDOWN_LEAD_MS, firstStartedAt).then(
        ({ outcome }) =>
          outcome === "page-unloaded" ? undefined : onFailure?.(receipt),
      );
    } else {
      onFailure?.(receipt);
    }
    return null;
  }
}
