// First failed live checkout and the confirmed Whop rollout, in UTC.
const FIRST_REFUSAL = "2026-11-27T19:09:00Z";
const CARDS_RESTORED = "2026-11-28T01:19:00Z";
const MILLISECONDS_PER_HOUR = 60 * 60 * 1000;

export const PAYMENT_CENSORSHIP_INCIDENT = {
  hours: Math.round(
    (Date.parse(CARDS_RESTORED) - Date.parse(FIRST_REFUSAL)) /
      MILLISECONDS_PER_HOUR,
  ),
  firstRefusalTime: FIRST_REFUSAL.slice(11, 16),
  restoredTime: CARDS_RESTORED.slice(11, 16),
};
