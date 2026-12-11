/**
 * Ticket notes the app writes itself. Client-safe (no server-only imports):
 * the ticket widget reads these to translate system notes.
 */

/**
 * Internal note body on a feedback ticket without an account. Stored as its
 * translation key and translated when the ticket is shown.
 */
export const TICKET_NOTE_FEEDBACK_NO_ACCOUNT =
  "notes.feedbackNoAccount" as const;

/** Notes the app writes itself (bodies are translation keys). */
export const TICKET_SYSTEM_NOTES = [TICKET_NOTE_FEEDBACK_NO_ACCOUNT] as const;

export function isTicketSystemNote(
  body: string,
): body is (typeof TICKET_SYSTEM_NOTES)[number] {
  return TICKET_SYSTEM_NOTES.some((note) => note === body);
}
