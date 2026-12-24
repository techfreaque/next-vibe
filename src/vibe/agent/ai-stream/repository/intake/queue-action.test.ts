import { expect, it } from "bun:test";

import { ThreadStreamingState } from "../../../chat/enum";
import { getQueueAction, shouldDrainQueueAfterTurn } from "./queue-action";

it("queues every send while a run holds the thread", () => {
  expect(getQueueAction(ThreadStreamingState.STREAMING)).toBe("queue");
  expect(getQueueAction(ThreadStreamingState.WAITING)).toBe("queue");
});

it("starts a run on an idle thread or over an aborting one", () => {
  expect(getQueueAction(ThreadStreamingState.ABORTING)).toBe("start");
  expect(getQueueAction(ThreadStreamingState.IDLE)).toBe("start");
  expect(getQueueAction(undefined)).toBe("start");
});

it("drains the queue after a finished turn even when it injected a send", () => {
  expect(
    shouldDrainQueueAfterTurn({
      handedOff: false,
      aborted: false,
      superseded: false,
    }),
  ).toBe(true);
  expect(
    shouldDrainQueueAfterTurn({
      handedOff: false,
      aborted: true,
      superseded: false,
    }),
  ).toBe(false);
  expect(
    shouldDrainQueueAfterTurn({
      handedOff: true,
      aborted: false,
      superseded: false,
    }),
  ).toBe(false);
  expect(
    shouldDrainQueueAfterTurn({
      handedOff: false,
      aborted: false,
      superseded: true,
    }),
  ).toBe(false);
});
