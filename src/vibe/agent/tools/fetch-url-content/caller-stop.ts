/** Stop for a running page fetch: it ends every outgoing call at once. */

import "server-only";

import { combineAbortSignals } from "next-vibe/core/utils/combine-abort-signals";
import { TOOL_CANCELLED_REASON } from "next-vibe/execute-tool/tool-cancel";

import { isTurnEndedByUser } from "../../ai-stream/repository/tools/tool-failure-log";

/**
 * Aborts only when the person ended the call. A turn also aborts to park for a
 * confirmation or a remote result, and the fetch it started must finish then.
 */
export function callerStopSignal(turn: AbortSignal): AbortSignal {
  const stop = new AbortController();
  const follow = (): void => {
    const reason = turn.reason instanceof Error ? turn.reason : null;
    if (
      reason &&
      (reason.message === TOOL_CANCELLED_REASON || isTurnEndedByUser(reason))
    ) {
      stop.abort(reason);
    }
  };
  if (turn.aborted) {
    follow();
  } else {
    turn.addEventListener("abort", follow, { once: true });
  }
  return stop.signal;
}

/** `fetchImpl` that sends nothing once stopped and cuts what is in flight. */
export function stoppableFetch(
  fetchImpl: typeof globalThis.fetch,
  stop: AbortSignal,
): typeof globalThis.fetch {
  return Object.assign(
    (input: string | URL | Request, init?: RequestInit): Promise<Response> =>
      stop.aborted
        ? Promise.reject(new DOMException("Stopped by caller", "AbortError"))
        : fetchImpl(input, {
            ...init,
            signal: init?.signal
              ? combineAbortSignals([init.signal, stop])
              : stop,
          }),
    { preconnect: fetchImpl.preconnect },
  );
}
