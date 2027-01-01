/**
 * A request can hang on a connection that died unnoticed while the page's next
 * requests already use another one (prod uaFJD3Dx_KpOGALA 01-01: a read hung
 * 35 s until the person left, while our edge answered others). The page asks
 * the hub about this very request, like a chat message does. Not seen twice in
 * a row means lost: this copy is dropped and one new copy goes out. Only for
 * calls that may run twice.
 */

import { watchUnconfirmedSend } from "../../agent/ai-stream/stream/hooks/unconfirmed-send";
import { combineAbortSignals } from "../../core/utils/combine-abort-signals";
import { recordBrowserRequestAbort } from "../../logger/browser-transport-evidence";

export async function fetchAgainWhenUnseen(
  send: (signal: AbortSignal | undefined) => Promise<Response>,
  request: { requestId: string; endpoint: string; signal?: AbortSignal | null },
  onUnseen: () => void,
): Promise<Response> {
  const caller = request.signal ?? undefined;
  const copy = new AbortController();
  let endWatch: (() => void) | undefined;
  const unseen = new Promise<null>((resolve) => {
    endWatch = watchUnconfirmedSend({
      onLineDead: () => undefined,
      requestId: () => request.requestId,
      onRequestLost: () => resolve(null),
    });
  });
  const sent = send(
    caller ? combineAbortSignals([caller, copy.signal]) : copy.signal,
  );
  try {
    const response = await Promise.race([sent, unseen]);
    if (response !== null) {
      return response;
    }
  } finally {
    endWatch?.();
  }
  sent.catch(() => undefined);
  copy.abort();
  if (copy.signal.reason instanceof Error) {
    recordBrowserRequestAbort(copy.signal.reason, {
      endpoint: request.endpoint,
      requestId: request.requestId,
      phase: "never-arrived",
      responseStatus: null,
    });
  }
  onUnseen();
  return send(caller);
}
