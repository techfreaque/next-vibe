import { expect, it } from "bun:test";

import { useAIStreamStore } from "../store";
import {
  cancelCallAndWaitForIdle,
  type CancelOutcome,
  confirmCallIdle,
  pendingCallCancel,
} from "./cancel";

it("keeps the incognito finish subscription through a cancelled send rollback", () => {
  const state = useAIStreamStore.getState();
  try {
    state.addIncognitoStream("incognito");
    state.setAborting("incognito", true);
    state.setAborting("private", true);
    state.removeIncognitoStream("incognito");
    expect(useAIStreamStore.getState().incognitoStreams.has("incognito")).toBe(
      false,
    );
    expect(useAIStreamStore.getState().abortingThreads.get("incognito")).toBe(
      true,
    );
    expect(useAIStreamStore.getState().abortingThreads.get("private")).toBe(
      false,
    );
    state.clearThread("incognito");
    expect(state.isAborting("incognito")).toBe(false);
  } finally {
    state.reset();
  }
});

it("a new private turn waits for both HTTP cancellation and its own idle frame", async () => {
  for (const idleFirst of [true, false]) {
    let answer: ((outcome: CancelOutcome) => void) | undefined;
    const ready = cancelCallAndWaitForIdle(
      "private",
      async (_id, onOutcome) => {
        answer = onOutcome;
      },
    );
    expect(pendingCallCancel("private")).toBe(ready);
    confirmCallIdle("unrelated");
    if (idleFirst) {
      confirmCallIdle("private");
    } else {
      answer?.("requested");
    }
    expect(pendingCallCancel("private")).toBe(ready);
    if (idleFirst) {
      answer?.("requested");
    } else {
      confirmCallIdle("private");
    }
    expect(await ready).toBe(true);
    expect(pendingCallCancel("private")).toBeUndefined();
  }
});

it("accepts authoritative idle and refuses a failed or unconfirmed cancellation", async () => {
  for (const outcome of ["idle", "failed", "requested"] as const) {
    const result = await cancelCallAndWaitForIdle(
      "private",
      async (_id, onOutcome) => onOutcome?.(outcome),
      5,
    );
    expect(result).toBe(outcome === "idle");
  }
});
