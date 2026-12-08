import { describe, expect, it } from "bun:test";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";

import { isBalanceCutStreamError } from "./balance-cut";

describe("isBalanceCutStreamError", () => {
  it("recognizes the budget-cut row finalize writes (plain text, 402 in streamError)", () => {
    expect(
      isBalanceCutStreamError({
        errorCode: null,
        metadata: {
          streamError: {
            key: ErrorResponseTypes.PAYMENT_REQUIRED.errorKey,
            status: 402,
          },
        },
      }),
    ).toBe(true);
  });

  it("leaves provider failures and rows without stream errors alone", () => {
    expect(
      isBalanceCutStreamError({
        errorCode: null,
        metadata: {
          streamError: {
            key: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR.errorKey,
            status: 500,
          },
        },
      }),
    ).toBe(false);
    expect(isBalanceCutStreamError({ metadata: {}, errorCode: null })).toBe(
      false,
    );
    expect(isBalanceCutStreamError({ metadata: {}, errorCode: "500" })).toBe(
      false,
    );
  });

  it("recognizes a live stream error event with a 402 code (compacting the wallet cannot pay for)", () => {
    expect(isBalanceCutStreamError({ metadata: null, errorCode: "402" })).toBe(
      true,
    );
  });
});
