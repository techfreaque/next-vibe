/**
 * Renewal reminder: how many days before a renewal charge we mail the
 * customer. Client-safe: the post-purchase view states the same number.
 */
export const RENEWAL_REMINDER_DAYS = 3;

/** Reminders still go out when a run was missed, down to this many days. */
export const RENEWAL_REMINDER_MIN_DAYS = 1;
