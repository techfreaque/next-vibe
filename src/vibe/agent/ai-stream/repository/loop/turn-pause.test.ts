import { expect, it } from "bun:test";

import { turnPause } from "./turn-pause";

const none = {
  limitAnswer: null,
  nextStepUnavailable: false,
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

it("names the settled spend after the answer step a credit limit granted", () => {
  const reached = { limit: 50, used: 41.5 };
  expect(
    turnPause({ ...none, reachedTurnCreditLimit: reached }, 47.25),
  ).toEqual({ kind: "credits", limit: 50, used: 41.5 });
  expect(
    turnPause(
      { ...none, limitAnswer: "credits", reachedTurnCreditLimit: reached },
      47.25,
    ),
  ).toEqual({ kind: "credits", limit: 50, used: 47.25 });
});
