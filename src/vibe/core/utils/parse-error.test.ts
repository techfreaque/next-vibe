import { expect, it } from "bun:test";

import { scopedTranslation as hooksTranslation } from "../../unified-ui/hooks/i18n";
import { defaultLocale } from "../i18n/core/config";
import { ErrorResponseTypes, fail, failInline } from "../route/response.schema";
import {
  isBrowserNetworkLossFailure,
  isBrowserNetworkLossMessage,
  parseError,
} from "./parse-error";

it("extracts a provider error message without serializing the rest of the response", () => {
  const error = { error: { message: "Invalid format", request: { body: "sample text" } } };
  expect(parseError(error).message).toBe("Invalid format");
});

it("surfaces the causes of a connection aggregate without a headline", () => {
  const aggregate = new AggregateError([
    new Error("connect ECONNREFUSED ::1:5433"),
    new Error("connect ECONNREFUSED 127.0.0.1:5433"),
  ]);
  expect(parseError(aggregate).message).toContain("connect ECONNREFUSED");
  expect(parseError(aggregate).cause).toBe(aggregate);
});

// The shape callApi returns for a lost request (prod FSXtwp72UB1zSOoB).
it("sees a network loss behind callApi's translated message", () => {
  const lost = (errorType: typeof ErrorResponseTypes.INTERNAL_ERROR) =>
    fail({
      message: hooksTranslation
        .scopedT(defaultLocale)
        .t("apiUtils.errors.connectionLost"),
      errorType,
      cause: failInline({
        message:
          "NetworkError when attempting to fetch resource.",
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      }),
    });
  expect(
    isBrowserNetworkLossFailure(lost(ErrorResponseTypes.INTERNAL_ERROR)),
  ).toBe(true);
  expect(
    isBrowserNetworkLossFailure(lost(ErrorResponseTypes.PAYMENT_REQUIRED)),
  ).toBe(false);
});

// A body cut after the headers (prod QL2haFS-eCbbG_hg, Firefox Android).
it.each([
  "Content-Length header of network response exceeds response Body.",
  "Error in input stream",
  "network error",
])("counts a cut response body as a network loss: %s", (message) => {
  expect(isBrowserNetworkLossMessage(message)).toBe(true);
});
