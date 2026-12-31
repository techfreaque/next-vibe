import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { expect, test } from "vitest";

import { StreamErrorType } from "../../ai-stream/repository/run-state/constants";
import {
  adviceFor,
  agentReasonOf,
  failureOf,
  needsPerson,
  reasonOf,
  type StoredFailure,
} from "./reason";

const { PAYMENT_REQUIRED, EXTERNAL_SERVICE_ERROR } = ErrorResponseTypes;

const stored = (failure: Partial<StoredFailure>): StoredFailure => ({
  errorType: StreamErrorType.STREAM_ERROR,
  key: null,
  cause: null,
  ...failure,
});

test("used-up credits of a person are no failed answer, however they were stored", () => {
  expect(
    failureOf(stored({ errorType: String(PAYMENT_REQUIRED.errorCode) })),
  ).toBeNull();
  expect(failureOf(stored({ key: PAYMENT_REQUIRED.errorKey }))).toBeNull();
  expect(failureOf(stored({ cause: "abort:budget_exceeded" }))).toBeNull();
});

test("a pause or a stop is no failed answer", () => {
  for (const errorType of [
    StreamErrorType.TURN_STEP_LIMIT,
    StreamErrorType.STREAM_INTERRUPTED,
  ]) {
    expect(failureOf(stored({ errorType }))).toBeNull();
  }
});

test("failures are told apart by who can act on them", () => {
  const key = EXTERNAL_SERVICE_ERROR.errorKey;
  expect(failureOf(stored({ key }))).toBe("error");
  expect(
    failureOf(stored({ key, errorType: StreamErrorType.PROVIDER_ACCOUNT_HELD })),
  ).toBe("account");
  expect(
    failureOf(stored({ errorType: StreamErrorType.CONTENT_FILTERED })),
  ).toBe("refused");
});

test("the stored cause names the reason, else the kind of failure does", () => {
  const { STREAM_ERROR, PROVIDER_ACCOUNT_HELD } = StreamErrorType;
  expect(
    reasonOf({
      errorType: PROVIDER_ACCOUNT_HELD,
      cause: "errors.providerModelFamilyPaused",
    }),
  ).toBe("failures.reasons.paused");
  expect(reasonOf({ errorType: PROVIDER_ACCOUNT_HELD, cause: null })).toBe(
    "failures.reasons.account",
  );
  expect(reasonOf({ errorType: STREAM_ERROR, cause: null })).toBeUndefined();
});

test("a report of a coding agent becomes a reason with its own next step", () => {
  const limit = agentReasonOf(
    "You've hit your 5-hour limit. Resets at 3:00 PM.",
  );
  const model = agentReasonOf(
    "The model is not supported when using this account.",
  );
  expect(limit).toBe("failures.reasons.planLimit");
  expect(adviceFor("error", limit, "a-model")).toBe("wait");
  expect(model).toBe("failures.reasons.notInPlan");
  expect(adviceFor("error", model, "a-model")).toBe("agentAccount");
  expect(
    agentReasonOf("The agent stopped before it was done: app-server exited: exit SIGKILL"),
  ).toBe("failures.reasons.agentStopped");
  expect(
    agentReasonOf("GPT-6.2 Sol (Codex) Weekly quota reached the owner reserve (99% used)"),
  ).toBe("failures.reasons.planLimit");
  expect(agentReasonOf("Something else")).toBeUndefined();
  expect(adviceFor("account", undefined, "a-model")).toBe("account");
});

test("only what a person must do is work", () => {
  expect(needsPerson(adviceFor("error", "failures.reasons.busy", "a-model"))).toBe(false);
  expect(needsPerson(adviceFor("error", "failures.reasons.restart", "a-model"))).toBe(false);
  expect(adviceFor("error", "failures.reasons.notSaved", "a-model")).toBe("errorLog");
  expect(adviceFor("error", undefined, "a-model")).toBe("otherModel");
  expect(adviceFor("error", undefined, null)).toBe("errorLog");
  expect(needsPerson("errorLog")).toBe(true);
  expect(needsPerson(adviceFor("refused", "failures.reasons.refused", "a-model"))).toBe(true);
});
