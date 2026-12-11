/** Report missing inline validation feedback and repeated blocks as warnings. */
export const STUCK_SUBMIT_THRESHOLD = 3;

/** How revealInvalidField answered the block */
export type ValidationFeedback =
  | "first-field-focused"
  | "alternative-field-focused"
  | "focus-declined"
  | "no-field"
  | "form-alert"
  | "form-unmounted";

export const FORM_BLOCK_MESSAGE = "Form validation blocked submit";
export const FORM_BLOCK_STUCK_MESSAGE =
  "Form validation blocked submit repeatedly";

/**
 * The error-log message for this block, or null when the funnel record is
 * enough. Every block, with its consecutive count, is in the form-block
 * funnel; the error log keeps the blocks where the page failed to show the
 * problem. A person who submits again while the focused field's error sits
 * on screen is still deciding (prod 9a6b94a4: terms box left unticked,
 * e6e5cb67: Enter on a too-short password, both with the message in view):
 * that is funnel data, not a page fault.
 */
export function formBlockErrorLogMessage(params: {
  validationFeedback: ValidationFeedback;
  consecutiveBlockedSubmits: number;
  inlineMessageVisible: boolean;
  /** The inline error's box intersects the viewport (null: not measured). */
  inlineMessageInViewport?: boolean | null;
}): string | null {
  const feedbackShown =
    (params.validationFeedback === "first-field-focused" ||
      params.validationFeedback === "alternative-field-focused") &&
    params.inlineMessageVisible;
  if (params.consecutiveBlockedSubmits >= STUCK_SUBMIT_THRESHOLD) {
    return feedbackShown && params.inlineMessageInViewport === true
      ? null
      : FORM_BLOCK_STUCK_MESSAGE;
  }
  return feedbackShown ? null : FORM_BLOCK_MESSAGE;
}
