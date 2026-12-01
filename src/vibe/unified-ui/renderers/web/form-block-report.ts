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

/** The error-log message for this block, or null when the funnel record is enough. */
export function formBlockErrorLogMessage(params: {
  validationFeedback: ValidationFeedback;
  consecutiveBlockedSubmits: number;
  inlineMessageVisible: boolean;
}): string | null {
  if (params.consecutiveBlockedSubmits >= STUCK_SUBMIT_THRESHOLD) {
    return FORM_BLOCK_STUCK_MESSAGE;
  }
  const feedbackShown =
    params.validationFeedback === "first-field-focused" ||
    params.validationFeedback === "alternative-field-focused";
  return feedbackShown && params.inlineMessageVisible
    ? null
    : FORM_BLOCK_MESSAGE;
}
