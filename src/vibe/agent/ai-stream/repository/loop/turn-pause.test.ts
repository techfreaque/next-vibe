import { expect, it } from "bun:test";

import { turnPause } from "./turn-pause";

const none = {
  nextStepUnavailable: false,
  reachedRepeatedToolCall: null,
  reachedTruncatedToolCall: null,
  reachedTurnCreditLimit: null,
  reachedTurnStepLimit: null,
};

it("a loop that ended because the next step's credit hold failed is a pause", () => {
  expect(turnPause(none)).toBeNull();
  expect(turnPause({ ...none, nextStepUnavailable: true })).toEqual({
    kind: "unavailable",
  });
});
