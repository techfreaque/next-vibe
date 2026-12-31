export const APPROVAL_RULES_ALIAS = "always-ask-first";
export const APPROVAL_RULES_SAVE_ALIAS = "always-ask-first-save";

/**
 * Offered first: they send, pay, publish or delete something for good, or run
 * commands. No definition says so, and only those the AI may call here show up.
 */
export const SUGGESTED_TOOLS = [
  "messenger_send_POST",
  "support-ticket-admin-reply",
  "outreach-send-batch",
  "x-post",
  "skill-publish",
  "invoice-refund",
  "payment-batch-approve",
  "user-delete",
  "cortex-delete",
  "cortex-exec",
] as const;

/**
 * Parts of the catalog that send, pay, publish, change or delete nothing by
 * themselves: figures, and the single gestures of a browser or desktop run.
 */
export const NOT_OFFERED: ReadonlySet<string> = new Set([
  "analytics",
  "Browser",
  "Desktop",
]);
