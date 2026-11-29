/**
 * Guest leads minted by the route handler (unknown lead cookie / no cookie)
 * carry the request's IP and user agent and join the same-IP guest pool.
 * 2026-11-29: a client rotating forged lead cookies got one bare, IP-less
 * lead per request, each with a full free-credit allowance (312 in 40 min).
 */

import { describe, expect, it, mock } from "bun:test";
import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { leads } from "next-vibe/identity/lead/db";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";

import { LEAD_ID_COOKIE_NAME } from "@/env/constants";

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
});
