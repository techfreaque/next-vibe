import { expect, it } from "bun:test";

import { ThreadStreamingState } from "../../../chat/enum";
import { getQueueAction } from "./queue-action";

it("queues every send while a run holds the thread", () => {
  expect(getQueueAction(ThreadStreamingState.STREAMING)).toBe("queue");
  expect(getQueueAction(ThreadStreamingState.WAITING)).toBe("queue");
});

it("starts a run on an idle thread or over an aborting one", () => {
  expect(getQueueAction(ThreadStreamingState.ABORTING)).toBe("start");
  expect(getQueueAction(ThreadStreamingState.IDLE)).toBe("start");
  expect(getQueueAction(undefined)).toBe("start");
});
