import { describe, expect, it } from "bun:test";

import {
  FORM_BLOCK_MESSAGE,
  FORM_BLOCK_STUCK_MESSAGE,
  formBlockErrorLogMessage,
  STUCK_SUBMIT_THRESHOLD,
} from "./form-block-report";

describe("form validation block reporting", () => {
  it("keeps a block whose field was focused out of the error log", () => {
    for (const validationFeedback of [
      "first-field-focused",
      "alternative-field-focused",
    ] as const) {
      expect(
        formBlockErrorLogMessage({
          validationFeedback,
          consecutiveBlockedSubmits: 1,
          inlineMessageVisible: true,
        }),
      ).toBeNull();
    }
  });

  it("keeps a focused field without a visible inline error in the error log", () => {
    expect(
      formBlockErrorLogMessage({
        validationFeedback: "first-field-focused",
        consecutiveBlockedSubmits: 1,
        inlineMessageVisible: false,
      }),
    ).toBe(FORM_BLOCK_MESSAGE);
  });

  it("logs a block the page could not show", () => {
    for (const validationFeedback of [
      "focus-declined",
      "no-field",
      "form-alert",
      "form-unmounted",
    ] as const) {
      expect(
        formBlockErrorLogMessage({
          validationFeedback,
          consecutiveBlockedSubmits: 1,
          inlineMessageVisible: true,
        }),
      ).toBe(FORM_BLOCK_MESSAGE);
    }
  });

  it("logs a person stuck on the same block even when the field was focused", () => {
    expect(
      formBlockErrorLogMessage({
        validationFeedback: "first-field-focused",
        inlineMessageVisible: true,
        consecutiveBlockedSubmits: STUCK_SUBMIT_THRESHOLD - 1,
      }),
    ).toBeNull();
    expect(
      formBlockErrorLogMessage({
        validationFeedback: "first-field-focused",
        inlineMessageVisible: true,
        consecutiveBlockedSubmits: STUCK_SUBMIT_THRESHOLD,
      }),
    ).toBe(FORM_BLOCK_STUCK_MESSAGE);
    expect(
      formBlockErrorLogMessage({
        validationFeedback: "form-alert",
        inlineMessageVisible: false,
        inlineMessageInViewport: null,
        consecutiveBlockedSubmits: STUCK_SUBMIT_THRESHOLD,
      }),
    ).toBe(FORM_BLOCK_STUCK_MESSAGE);
    expect(
      formBlockErrorLogMessage({
        validationFeedback: "first-field-focused",
        inlineMessageVisible: true,
        inlineMessageInViewport: false,
        consecutiveBlockedSubmits: STUCK_SUBMIT_THRESHOLD,
      }),
    ).toBe(FORM_BLOCK_STUCK_MESSAGE);
  });

  it("leaves repeated submits against an on-screen field error to the funnel", () => {
    // Prod 9a6b94a4 / e6e5cb67: terms box and short password, message in view.
    expect(
      formBlockErrorLogMessage({
        validationFeedback: "first-field-focused",
        inlineMessageVisible: true,
        inlineMessageInViewport: true,
        consecutiveBlockedSubmits: STUCK_SUBMIT_THRESHOLD,
      }),
    ).toBeNull();
  });
});
