/**
 * Short-lived single-use WebSocket upgrade ticket.
 *
 * Some browsers (iOS Chrome WKWebView, data-saver proxies) open the socket
 * without our Cookie header, and the lead cookie is httpOnly, so the page
 * cannot name its identity itself. The page asks an HTTP endpoint (which does
 * carry the cookies) for a ticket and puts it in the upgrade query. The
 * ticket binds the socket to the identity that asked, lives 60 s and opens
 * one socket per process. Channel access is still decided per subscribe.
 */
import "server-only";

import { SignJWT } from "jose/jwt/sign";
import { jwtVerify } from "jose/jwt/verify";
import { z } from "zod";

import {
  type JwtPayloadType,
  privateJwtPayloadSchema,
} from "../../identity/auth/types";
import { identityEnv } from "../../identity/env";
import { UserPermissionRole } from "../../identity/roles/enum";

export const WS_TICKET_AUDIENCE = "ws-ticket";
export const WS_TICKET_TTL_SECONDS = 60;

const ticketClaimsSchema = z.object({
  leadId: z.uuid(),
  userId: z.uuid().nullable(),
  sessionId: z.uuid().optional(),
  roles: z.array(z.string()),
});

function secretKey(): Uint8Array {
  return new TextEncoder().encode(identityEnv.JWT_SECRET_KEY);
}

export async function signWsTicket(
  user: JwtPayloadType,
  now: number = Date.now(),
  sessionId?: string,
): Promise<{ ticket: string; expiresInSeconds: number }> {
  const ticket = await new SignJWT({
    leadId: user.leadId,
    userId: user.isPublic ? null : user.id,
    sessionId,
    roles: user.roles,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setAudience(WS_TICKET_AUDIENCE)
    .setJti(crypto.randomUUID())
    .setIssuedAt(Math.floor(now / 1000))
    .setExpirationTime(Math.floor(now / 1000) + WS_TICKET_TTL_SECONDS)
    .sign(secretKey());
  return { ticket, expiresInSeconds: WS_TICKET_TTL_SECONDS };
}

/** jti -> expiry (ms). Bounded by the 60 s TTL, pruned on every redeem. */
const redeemed = new Map<string, number>();

export function resetRedeemedWsTicketsForTest(): void {
  redeemed.clear();
}

export type WsTicketRedemption =
  | { ok: true; user: JwtPayloadType; sessionId?: string }
  | { ok: false; reason: "invalid" | "expired" | "replayed" };

export async function redeemWsTicket(
  ticket: string,
  now: number = Date.now(),
): Promise<WsTicketRedemption> {
  let payload: Awaited<ReturnType<typeof jwtVerify>>["payload"];
  try {
    ({ payload } = await jwtVerify(ticket, secretKey(), {
      audience: WS_TICKET_AUDIENCE,
      algorithms: ["HS256"],
      currentDate: new Date(now),
    }));
  } catch (error) {
    const expired =
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "ERR_JWT_EXPIRED";
    return { ok: false, reason: expired ? "expired" : "invalid" };
  }
  const claims = ticketClaimsSchema.safeParse(payload);
  if (!claims.success || typeof payload.jti !== "string") {
    return { ok: false, reason: "invalid" };
  }
  for (const [id, expiresAt] of redeemed) {
    if (expiresAt <= now) {
      redeemed.delete(id);
    }
  }
  if (redeemed.has(payload.jti)) {
    return { ok: false, reason: "replayed" };
  }
  redeemed.set(payload.jti, now + (WS_TICKET_TTL_SECONDS + 5) * 1000);

  if (claims.data.userId === null) {
    return {
      ok: true,
      user: {
        isPublic: true,
        leadId: claims.data.leadId,
        roles: [UserPermissionRole.PUBLIC],
      },
    };
  }
  const user = privateJwtPayloadSchema.safeParse({
    id: claims.data.userId,
    leadId: claims.data.leadId,
    isPublic: false,
    roles: claims.data.roles,
  });
  return user.success
    ? { ok: true, user: user.data, sessionId: claims.data.sessionId }
    : { ok: false, reason: "invalid" };
}
