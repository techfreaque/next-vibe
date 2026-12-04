/** Alias of the user-facing unlock page (status + ID check). */
export const API_UNLOCK_ALIAS = "api-unlock" as const;

/** Alias of the user's ID check upload. */
export const API_UNLOCK_SUBMIT_ALIAS = "api-unlock-submit" as const;

/** Alias of the admin list of ID checks waiting for a decision. */
export const API_UNLOCK_REVIEW_ALIAS = "api-unlock-review" as const;

/** Alias of the admin decision (approve / reject an ID check). */
export const API_UNLOCK_DECIDE_ALIAS = "api-unlock-decide" as const;

/**
 * Mailbox that receives ID checks for manual review. Only Thea's mailbox:
 * the images must not spread to shared inboxes, and the review endpoint
 * deletes the mail from this mailbox after the decision.
 */
export const API_UNLOCK_REVIEW_RECIPIENT = "thea@unbottled.ai" as const;

/** Ops alerts (locked account hit its daily cap). */
export const API_UNLOCK_ALERT_RECIPIENTS = ["thea@unbottled.ai"] as const;

/** Largest accepted upload per file, decoded. Phone photos fit easily. */
export const API_UNLOCK_MAX_FILE_BYTES = 8 * 1024 * 1024;

/** The same limit as base64 text (what the file field sends). */
export const API_UNLOCK_MAX_FILE_BASE64_CHARS =
  Math.ceil(API_UNLOCK_MAX_FILE_BYTES / 3) * 4 + 64;

/** Pending checks per account: one open review at a time is enough. */
export const API_UNLOCK_MAX_PENDING = 1;
