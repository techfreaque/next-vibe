import { describe, expect, it } from "bun:test";
import { toolCancelledError } from "next-vibe/execute-tool/tool-cancel";

import {
  AbortReason,
  StreamAbortError,
} from "../../ai-stream/repository/run-state/constants";
import { callerStopSignal, stoppableFetch } from "./caller-stop";

describe("Stop for a running page fetch", () => {
  it.each([
    ["Stop in the chat", new StreamAbortError(AbortReason.USER_CANCELLED)],
    ["a newer message", new StreamAbortError(AbortReason.SUPERSEDED)],
    ["the call's own Stop", toolCancelledError()],
  ])("%s cuts the call in flight and sends nothing more", async (...args) => {
    const turn = new AbortController();
    let sent = 0;
    const fetchImpl = stoppableFetch(
      Object.assign(
        (...[, init]: [input: RequestInfo | URL, init?: RequestInit]) => {
          sent++;
          return new Promise<Response>((_resolve, reject) => {
            init?.signal?.addEventListener("abort", () =>
              reject(new DOMException("Aborted", "AbortError")),
            );
          });
        },
        { preconnect: fetch.preconnect },
      ),
      callerStopSignal(turn.signal),
    );
    const inFlight = fetchImpl("https://example.com");
    turn.abort(args[1]);
    expect(await inFlight.catch((error: Error) => error.name)).toBe(
      "AbortError",
    );
    expect(
      await fetchImpl("https://example.com").catch((error: Error) => error.name),
    ).toBe("AbortError");
    expect(sent).toBe(1);
  });

  it("lets the fetch finish when the turn only parks for a confirmation", () => {
    const turn = new AbortController();
    const stop = callerStopSignal(turn.signal);
    turn.abort(new StreamAbortError(AbortReason.TOOL_CONFIRMATION));
    expect(stop.aborted).toBe(false);
  });
});
