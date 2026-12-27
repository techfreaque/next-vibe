import { beforeEach, describe, expect, it } from "bun:test";

import { defaultLocale } from "../../core/i18n/core/config";
import type {
  JwtPrivatePayloadType,
  JWTPublicPayloadType,
} from "../../identity/auth/types";
import { UserPermissionRole, UserRole } from "../../identity/roles/enum";
import { createEndpointLogger } from "../../logger/server";
import { authenticateWsRequest } from "./ws-channel-auth";
import {
  redeemWsTicket,
  resetRedeemedWsTicketsForTest,
  signWsTicket,
  WS_TICKET_TTL_SECONDS,
} from "./ws-ticket";

const LEAD = "0b1f6a52-3c1e-4f0e-9b7e-2f6f1c1d0a11";
const USER = "7d2c5e90-1a4b-4c6d-8e3f-5a9b0c1d2e33";

const guest: JWTPublicPayloadType = {
  isPublic: true,
  leadId: LEAD,
  roles: [UserPermissionRole.PUBLIC],
};
const member: JwtPrivatePayloadType = {
  isPublic: false,
  id: USER,
  leadId: LEAD,
  roles: [UserRole.CUSTOMER],
};

describe("ws upgrade ticket", () => {
  beforeEach(() => resetRedeemedWsTicketsForTest());

  it("redeems a guest ticket once and keeps the lead", async () => {
    const { ticket, expiresInSeconds } = await signWsTicket(guest);
    expect(expiresInSeconds).toBe(WS_TICKET_TTL_SECONDS);
    const first = await redeemWsTicket(ticket);
    expect(first).toEqual({ ok: true, user: guest });
    expect(await redeemWsTicket(ticket)).toEqual({
      ok: false,
      reason: "replayed",
    });
  });

  it("carries the signed-in identity and roles", async () => {
    const { ticket } = await signWsTicket(member);
    expect(await redeemWsTicket(ticket)).toEqual({ ok: true, user: member });
  });

  it("carries the session the socket has to end with", async () => {
    const sessionId = crypto.randomUUID();
    const { ticket } = await signWsTicket(member, Date.now(), sessionId);
    expect(await redeemWsTicket(ticket)).toEqual({
      ok: true,
      user: member,
      sessionId,
    });
  });

  it("expires after the TTL", async () => {
    const issuedAt = Date.now();
    const { ticket } = await signWsTicket(guest, issuedAt);
    const late = await redeemWsTicket(
      ticket,
      issuedAt + (WS_TICKET_TTL_SECONDS + 5) * 1000,
    );
    expect(late).toEqual({ ok: false, reason: "expired" });
  });

  it("rejects garbage and tickets signed for another purpose", async () => {
    expect(await redeemWsTicket("not-a-jwt")).toEqual({
      ok: false,
      reason: "invalid",
    });
    const { ticket } = await signWsTicket(guest);
    const tampered = `${ticket.slice(0, -2)}xx`;
    expect(await redeemWsTicket(tampered)).toEqual({
      ok: false,
      reason: "invalid",
    });
  });

  it("opens a cookieless upgrade once, then answers 401 (no auth)", async () => {
    const logger = createEndpointLogger(false, defaultLocale);
    const { ticket } = await signWsTicket(guest);
    const url = `https://example.com/ws?ticket=${encodeURIComponent(ticket)}`;
    const first = await authenticateWsRequest(
      new Request(url, { headers: { origin: "https://example.com" } }),
      logger,
    );
    expect(first?.source).toBe("ticket");
    expect(first?.user.leadId).toBe(LEAD);
    const replay = await authenticateWsRequest(
      new Request(url, { headers: { origin: "https://example.com" } }),
      logger,
    );
    expect(replay).toBeNull();
  });

  it("ignores the ticket when the upgrade carries cross-site cookies headers", async () => {
    const logger = createEndpointLogger(false, defaultLocale);
    const { ticket } = await signWsTicket(guest);
    const result = await authenticateWsRequest(
      new Request(`https://example.com/ws?ticket=${ticket}`, {
        headers: { "sec-fetch-site": "cross-site" },
      }),
      logger,
    );
    expect(result).toBeNull();
  });
});
