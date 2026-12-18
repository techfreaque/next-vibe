import { describe, expect, it } from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";

import { LocalControl } from "./local-control";

describe("LocalControl.deriveAbortSignal", () => {
  it("stops the call with the turn's own abort reason", () => {
    const stream = new AbortController();
    const handler = LocalControl.deriveAbortSignal(
      { ...rootlessToolExecutionContext(), abortSignal: stream.signal },
      new AbortController(),
    );
    const reason = new Error("loop_stop");
    stream.abort(reason);
    expect(handler.signal.aborted).toBe(true);
    expect(handler.signal.reason).toBe(reason);
  });

  it("keeps a call converted to the background running when the turn ends (prod 2026-12-17)", () => {
    const stream = new AbortController();
    const perCall = new AbortController();
    const handler = LocalControl.deriveAbortSignal(
      { ...rootlessToolExecutionContext(), abortSignal: stream.signal },
      perCall,
    );
    handler.releaseFromStream();
    stream.abort(new Error("loop_stop"));
    expect(handler.signal.aborted).toBe(false);
    // The task watchdog / an admin cancel still reaches it.
    const cancel = new Error("cancelled by admin");
    perCall.abort(cancel);
    expect(handler.signal.aborted).toBe(true);
    expect(handler.signal.reason).toBe(cancel);
  });

  it("starts aborted when the turn already ended", () => {
    const stream = new AbortController();
    stream.abort(new Error("superseded"));
    const handler = LocalControl.deriveAbortSignal(
      { ...rootlessToolExecutionContext(), abortSignal: stream.signal },
      new AbortController(),
    );
    expect(handler.signal.aborted).toBe(true);
  });
});
