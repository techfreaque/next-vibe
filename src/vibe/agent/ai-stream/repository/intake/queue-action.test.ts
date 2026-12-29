import { expect, it } from "bun:test";

import { AbortReason, StreamAbortError } from "../run-state/constants";
import { queueAfterTurn } from "./queue-action";

const ended = { handedOff: false, superseded: false, abort: null };

it("starts the next message after a finished turn", () => {
  expect(queueAfterTurn(ended)).toBe("start-next");
});

it("releases the waiting messages when the person stopped the turn", () => {
  expect(
    queueAfterTurn({
      ...ended,
      abort: new StreamAbortError(AbortReason.USER_CANCELLED),
    }),
  ).toBe("release");
});

it("answers the next message after a turn the provider ended", () => {
  expect(
    queueAfterTurn({
      ...ended,
      abort: new StreamAbortError(AbortReason.STREAM_TIMEOUT),
    }),
  ).toBe("start-next");
});

it("leaves the messages waiting when this process shuts down", () => {
  expect(
    queueAfterTurn({
      ...ended,
      abort: new StreamAbortError(AbortReason.SERVER_SHUTDOWN),
    }),
  ).toBe("keep");
});

it("leaves them to the run or node that took over", () => {
  expect(queueAfterTurn({ ...ended, handedOff: true })).toBe("keep");
  expect(queueAfterTurn({ ...ended, superseded: true })).toBe("keep");
});
