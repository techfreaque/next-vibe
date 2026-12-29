/**
 * vibe-frame mount identity (prober 2026-11-29).
 *
 * The exchange token minted here becomes real httpOnly leadId/authToken
 * cookies on redemption. Unauthenticated body input must never reach them
 * unproven: junk authTokens are refused, foreign leadIds are dropped.
 */

import { describe, expect, it } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { VibeFrameConfigRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const caller: JwtPayloadType = {
  isPublic: true,
  leadId: "0b8a4f3e-1c2d-4e5f-8a9b-7c6d5e4f3a21",
  roles: [UserPermissionRole.PUBLIC],
};
const foreignLeadId = "7d3f9a21-4c6b-4e88-90ab-1f2e3d4c5b6a";

describe("vibe-frame mount carries only proven identity", () => {
  it("refuses a junk authToken without minting", async () => {
    const result = await VibeFrameConfigRepository.config({
      data: {
        integrations: [{ id: "contact_POST", theme: "system" }],
        leadId: foreignLeadId,
        authToken: "not-a-jwt-token",
      },
      user: caller,
      locale: defaultLocale,
      logger,
    });
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.UNAUTHORIZED,
    });
  });

  it("refuses a well-formed JWT signed with another key", async () => {
    const { SignJWT } = await import("jose");
    const forged = await new SignJWT({
      id: "6f1d8a52-6b4c-4a35-9a0e-0d6c3c0f7a11",
      leadId: foreignLeadId,
      roles: [UserPermissionRole.ADMIN],
    })
      .setProtectedHeader({ alg: "HS256" })
      .setExpirationTime("1h")
      .sign(new TextEncoder().encode("attacker-chosen-secret-key-0000000"));
    const result = await VibeFrameConfigRepository.resolveFrameIdentity({
      leadId: undefined,
      authToken: forged,
      user: caller,
      locale: defaultLocale,
      logger,
    });
    expect(result.success).toBe(false);
  });

  it("drops a leadId that is not the caller's own", async () => {
    const result = await VibeFrameConfigRepository.resolveFrameIdentity({
      leadId: foreignLeadId,
      authToken: undefined,
      user: caller,
      locale: defaultLocale,
      logger,
    });
    expect(result).toEqual({
      success: true,
      data: { leadId: undefined, authToken: undefined },
    });
  });

  it("keeps the caller's own leadId", async () => {
    const result = await VibeFrameConfigRepository.resolveFrameIdentity({
      leadId: caller.leadId,
      authToken: undefined,
      user: caller,
      locale: defaultLocale,
      logger,
    });
    expect(result).toEqual({
      success: true,
      data: { leadId: caller.leadId, authToken: undefined },
    });
  });
});
