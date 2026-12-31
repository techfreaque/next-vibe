import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { expect, test } from "vitest";

import { StreamErrorType } from "../ai-stream/repository/run-state/constants";
import { failureOf } from "./attention";

const { PAYMENT_REQUIRED, EXTERNAL_SERVICE_ERROR } = ErrorResponseTypes;

test("used-up credits of a person are no failed answer, however they were stored", () => {
  expect(failureOf(String(PAYMENT_REQUIRED.errorCode), null)).toBeNull();
  expect(
    failureOf(StreamErrorType.STREAM_ERROR, PAYMENT_REQUIRED.errorKey),
  ).toBeNull();
});

test("a pause or a stop is no failed answer", () => {
  expect(failureOf(StreamErrorType.TURN_STEP_LIMIT, null)).toBeNull();
  expect(failureOf(StreamErrorType.STREAM_INTERRUPTED, null)).toBeNull();
});

test("failures are told apart by who can act on them", () => {
  const { errorKey } = EXTERNAL_SERVICE_ERROR;
  expect(failureOf(StreamErrorType.STREAM_ERROR, errorKey)).toBe("error");
  expect(failureOf(StreamErrorType.PROVIDER_ACCOUNT_HELD, errorKey)).toBe(
    "account",
  );
  expect(failureOf(StreamErrorType.CONTENT_FILTERED, null)).toBe("refused");
});
