/**
 * Guest leads minted by the route handler (unknown lead cookie / no cookie)
 * carry the request's IP and user agent and join the same-IP guest pool.
 * 2026-11-29: a client rotating forged lead cookies got one bare, IP-less
 * lead per request, each with a full free-credit allowance (312 in 40 min).
 */

import { describe, expect, it, mock, spyOn } from "bun:test";
import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { leads } from "next-vibe/identity/lead/db";
import { UserRole } from "next-vibe/identity/roles/enum";
import { setHttpSecurityContext } from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { NextRequest } from "next-vibe/ui/lib/request";

import { BEARER_LEAD_ID_SEPARATOR, LEAD_ID_COOKIE_NAME } from "@/env/constants";

const ip = `198.51.100.${String(Math.floor(Math.random() * 200) + 20)}`;
const userAgent = `public-lead-client-info-test/${crypto.randomUUID()}`;
const requestHeaders = new Headers({
  "user-agent": userAgent,
  "x-forwarded-for": ip,
});
const cookieJar = new Map<string, { value: string }>();
mock.module("next-vibe/ui/lib/headers", () => ({
  headers: async () => requestHeaders,
  getPathname: async () => "/en-US/story",
  cookies: async () => cookieJar,
}));

const logger = createEndpointLogger(false, defaultLocale);

describe("handler-minted guest leads", () => {
  it("the replacement guest lead carries the request IP and user agent", async () => {
    const { AuthRepository } = await import("./repository");
    const guest = await AuthRepository.getAuthMinimalUser(
      [UserRole.PUBLIC],
      { platform: Platform.NEXT_API, locale: defaultLocale },
      logger,
    );
    expect(guest).toMatchObject({ isPublic: true });
    const [row] = await db
      .select({ ipAddress: leads.ipAddress, userAgent: leads.userAgent })
      .from(leads)
      .where(eq(leads.id, guest.leadId));
    expect(row).toEqual({
      ipAddress: ip,
      userAgent,
    });
  });

  it("a forged lead cookie gets a pooled lead, not one per request", async () => {
    const { AuthRepository } = await import("./repository");
    cookieJar.set(LEAD_ID_COOKIE_NAME, { value: crypto.randomUUID() });
    const first = await AuthRepository.getAuthMinimalUser(
      [UserRole.PUBLIC],
      { platform: Platform.NEXT_API, locale: defaultLocale },
      logger,
    );
    cookieJar.set(LEAD_ID_COOKIE_NAME, { value: crypto.randomUUID() });
    const second = await AuthRepository.getAuthMinimalUser(
      [UserRole.PUBLIC],
      { platform: Platform.NEXT_API, locale: defaultLocale },
      logger,
    );
    cookieJar.clear();
    expect(second.leadId).toBe(first.leadId);
  });

  it("retains which guest requests reused a missing bearer lead", async () => {
    const { AuthRepository } = await import("./repository");
    const staleLead = crypto.randomUUID();
    const request = new NextRequest("https://example.com/api/en-GLOBAL/vibe", {
      headers: {
        authorization: `Bearer ${BEARER_LEAD_ID_SEPARATOR}${staleLead}`,
        "user-agent": userAgent,
      },
    });
    const requestLogger = createEndpointLogger(false, defaultLocale);
    setHttpSecurityContext(requestLogger, request.headers, undefined, request);
    const warn = spyOn(requestLogger, "warn").mockImplementation(() => {});
    try {
      const readGuest = () =>
        AuthRepository.getAuthMinimalUser(
          [UserRole.PUBLIC],
          { platform: Platform.NEXT_API, locale: defaultLocale, request },
          requestLogger,
        );
      const first = await readGuest();
      const second = await readGuest();
      expect(second.leadId).toBe(first.leadId);
      expect(second.leadId).not.toBe(staleLead);

      const replacements = warn.mock.calls.filter(
        ([message]) =>
          message === "Guest lead reference missing, creating replacement",
      );
      expect(replacements).toHaveLength(2);
      expect(replacements[0]?.[1]).toMatchObject({
        occurrenceEvidence: {
          leadIdSource: "bearer-suffix",
          authorization: true,
          stage: "guest-lead-lookup",
          staleLeadTag: expect.any(String),
        },
      });
      expect(replacements[1]?.[1]).toEqual(replacements[0]?.[1]);
      expect(JSON.stringify(replacements)).not.toContain(staleLead);
    } finally {
      warn.mockRestore();
      cookieJar.clear();
    }
  });
});
