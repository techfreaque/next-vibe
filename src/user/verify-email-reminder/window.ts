/**
 * Reminder timing (pure, unit tested).
 */

/** Reminder goes out this long after signup (the copy says "yesterday") */
export const REMINDER_DELAY_HOURS = 24;

/** An older account gets no reminder any more: "yesterday" would be wrong. */
export const REMINDER_MAX_AGE_HOURS = 48;

/** No reminder when the address got any mail this recently (double-run guard) */
export const RECENT_MAIL_GUARD_HOURS = 6;

export const HOUR_MS = 60 * 60 * 1000;

/**
 * Signup range [from, to) that is due at `now`. It spans many hourly runs, so a
 * late, stopped or taken-over run loses nobody. The stored challenge, not the
 * range, keeps it to one reminder per account.
 */
export function reminderDueRange(now: Date): { from: Date; to: Date } {
  return {
    from: new Date(now.getTime() - REMINDER_MAX_AGE_HOURS * HOUR_MS),
    to: new Date(now.getTime() - REMINDER_DELAY_HOURS * HOUR_MS),
  };
}
