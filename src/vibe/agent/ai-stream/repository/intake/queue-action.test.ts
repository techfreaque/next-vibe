import { expect, it } from "bun:test";

import { ThreadStreamingState } from "../../../chat/enum";
import { getQueueAction } from "./queue-action";

it("never accepts a recording into the text queue or starts it over an aborting run", () => {
  for (const state of [
    ThreadStreamingState.STREAMING,
    ThreadStreamingState.WAITING,
    ThreadStreamingState.ABORTING,
  ]) {
    expect(getQueueAction(state, true)).toBe("busy");
  }
  expect(getQueueAction(ThreadStreamingState.IDLE, true)).toBe("start");
  expect(getQueueAction(undefined, true)).toBe("start");
});

it("preserves the normal text queue decisions", () => {
  expect(getQueueAction(ThreadStreamingState.STREAMING, false)).toBe("queue");
  expect(getQueueAction(ThreadStreamingState.WAITING, false)).toBe("queue");
  expect(getQueueAction(ThreadStreamingState.ABORTING, false)).toBe("start");
  expect(getQueueAction(ThreadStreamingState.IDLE, false)).toBe("start");
});
