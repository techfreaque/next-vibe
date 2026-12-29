/**
 * Ticket access tokens: the link in a support reply mail opens that one
 * ticket for reading and answering, in any browser, without the requester's
 * session (guests own tickets only through their lead cookie). Same scheme as
 * the public invoice link (src/payment/invoice/shared/view-token.ts), with its own
 * purpose prefix so a token for one kind of record never opens another.
 */

import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

import { identityEnv } from "next-vibe/identity/env";

/** HMAC purpose prefix; never reuse it for another record type. */
const TOKEN_PURPOSE = "support-ticket-access:";

/** HMAC-SHA256 hex token for the ticket (contact) id. */
export function generateTicketAccessToken(contactId: string): string {
  return createHmac("sha256", identityEnv.JWT_SECRET_KEY)
    .update(`${TOKEN_PURPOSE}${contactId}`)
    .digest("hex");
}

/** True when `token` opens the ticket with this contact id. */
export function verifyTicketAccessToken(
  contactId: string,
  token: string,
): boolean {
  const expected = generateTicketAccessToken(contactId);
  if (expected.length !== token.length) {
    return false;
  }
  return timingSafeEqual(
    Buffer.from(expected, "utf8"),
    Buffer.from(token, "utf8"),
  );
}
