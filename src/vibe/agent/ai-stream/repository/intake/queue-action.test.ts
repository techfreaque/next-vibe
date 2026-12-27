import { expect, it } from "bun:test";

import { shouldDrainQueueAfterTurn } from "./queue-action";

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
