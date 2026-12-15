import type { Contact } from "../db";
import type { SupportTicketsT } from "./i18n";

const TITLE_MAX_CHARS = 120;

export function truncate(text: string, max: number): string {
  const flat = text.replaceAll(/\s+/gu, " ").trim();
  return flat.length > max ? `${flat.slice(0, max - 1).trimEnd()}…` : flat;
}

/** First line of the opening message; the subject label when it is empty. */
export function ticketTitle(
  contact: Pick<Contact, "message" | "subject">,
  t: SupportTicketsT,
): string {
  const firstLine = contact.message
    .split("\n")
    .map((line) => line.trim())
    .find((line) => line.length > 0);
  return firstLine ? truncate(firstLine, TITLE_MAX_CHARS) : t(contact.subject);
}
