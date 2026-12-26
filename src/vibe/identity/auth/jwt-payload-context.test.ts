/**
 * AuthContext.jwtPayload hardening (prod outage 2026-11-29).
 *
 * `authenticate()` returns a provided `jwtPayload` without verification. It
 * used to read `context.jwtPayload` straight off a `{ platform, locale,
 * request }` object, so a polluted Object.prototype.jwtPayload impersonated
 * any user id with that user's real DB roles. Only an OWN, well-formed
 * payload may take that branch now.
 */

import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  mock,
  spyOn,
} from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";
import { UserPermissionRole, UserRole } from "next-vibe/identity/roles/enum";
import {
  httpValidationEvidence,
  setHttpSecurityContext,
} from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import {
  createTestUser,
  deleteTestUser,
  type TestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { NextRequest } from "next-vibe/ui/lib/request";

import { scopedTranslation as sessionTranslation } from "../session/i18n";
import type { JwtPayloadType } from "./types";

const requestHeaders = new Headers({
  "user-agent": "jwt-payload-context-test/1",
  "x-forwarded-for": "198.51.100.77",
});
mock.module("next-vibe/ui/lib/headers", () => ({
  headers: async () => requestHeaders,
  getPathname: async () => "/en-US/story",
  cookies: async () => new Map<string, { value: string }>(),
}));

const logger = createEndpointLogger(false, defaultLocale);
let victim: TestUser;

beforeAll(async () => {
  const created = await createTestUser(
    `jwt-ctx-${String(Date.now())}@example.com`,
  );
  expect(created.success).toBe(true);
  if (!created.success) {
    return;
  }
  victim = created.data;
});

afterAll(async () => {
  Reflect.deleteProperty(Object.prototype, "jwtPayload");
  if (victim) {
    await deleteTestUser(victim.user.id);
  }
});

describe("getAuthMinimalUser ignores identity it does not own", () => {
  it("a polluted Object.prototype.jwtPayload does not impersonate", async () => {
    const { AuthRepository } = await import("./repository");
    Object.defineProperty(Object.prototype, "jwtPayload", {
      value: { ...victim.user },
      enumerable: false,
      configurable: true,
      writable: true,
    });
    try {
      const result = await AuthRepository.getAuthMinimalUser(
        [UserRole.PUBLIC, UserRole.CUSTOMER, UserRole.ADMIN],
        { platform: Platform.NEXT_API, locale: defaultLocale },
        logger,
      );
      expect(result).toMatchObject({ isPublic: true });
      expect(Object.hasOwn(result, "id")).toBe(false);
    } finally {
      Reflect.deleteProperty(Object.prototype, "jwtPayload");
    }
  });

  it("a malformed own payload (string roles) is refused", async () => {
    const { AuthRepository } = await import("./repository");
    const malformed = JSON.parse(
      JSON.stringify({ ...victim.user, roles: UserPermissionRole.ADMIN }),
    ) as JwtPayloadType;
    const result = await AuthRepository.getAuthMinimalUser(
      [UserRole.PUBLIC, UserRole.CUSTOMER, UserRole.ADMIN],
      {
        platform: Platform.NEXT_API,
        locale: defaultLocale,
        jwtPayload: malformed,
      },
      logger,
    );
    expect(result).toMatchObject({ isPublic: true });
  });

  it("a well-formed own payload still authenticates", async () => {
    const { AuthRepository } = await import("./repository");
    const result = await AuthRepository.getAuthMinimalUser(
      [UserRole.PUBLIC, UserRole.CUSTOMER, UserRole.ADMIN],
      {
        platform: Platform.NEXT_API,
        locale: defaultLocale,
        jwtPayload: { ...victim.user, roles: [...victim.user.roles] },
      },
      logger,
    );
    expect(result).toMatchObject({ isPublic: false, id: victim.user.id });
  });

  it("explains an HTTP guest fallback without logging the rejected credential", async () => {
    const { AuthRepository } = await import("./repository");
    const requestLogger = createEndpointLogger(false, defaultLocale);
    const credential = "invalid-fixture-token";
    const request = new NextRequest("https://example.test/api/en-US/stream", {
      method: "POST",
      headers: { authorization: `Bearer ${credential}` },
    });
    setHttpSecurityContext(requestLogger, request.headers, () => ({ method: "POST" }), request);
    const result = await AuthRepository.getAuthMinimalUser(
      [UserRole.PUBLIC, UserRole.CUSTOMER],
      { platform: Platform.NEXT_API, locale: defaultLocale, request },
      requestLogger,
    );
    expect(result).toMatchObject({ isPublic: true });
    const evidence = httpValidationEvidence(requestLogger);
    expect(evidence.httpGuestAuthReason).toBe("token-verification-failed");
    expect(JSON.stringify(evidence)).not.toContain(credential);
  });

  it("fails an API request instead of serving a guest when the session lookup fails (prod oFvQ2kv69TgWprRK)", async () => {
    const { AuthRepository } = await import("./repository");
    const { SessionRepository } = await import("../session/repository");
    const signed = await AuthRepository.signJwt(
      { ...victim.user, roles: [...victim.user.roles] },
      logger,
      defaultLocale,
    );
    if (!signed.success) {
      expect.unreachable(signed.message);
      return;
    }
    const lookup = spyOn(SessionRepository, "findByToken").mockResolvedValue(
      fail({
        message: sessionTranslation
          .scopedT(defaultLocale)
          .t("errors.session_lookup_failed", { token: "", error: "" }),
        errorType: ErrorResponseTypes.DATABASE_ERROR,
      }),
    );
    try {
      const request = new NextRequest("https://example.test/api/en-US/stream", {
        method: "POST",
        headers: { authorization: `Bearer ${signed.data}` },
      });
      await expect(
        AuthRepository.getAuthMinimalUser(
          [UserRole.PUBLIC, UserRole.CUSTOMER],
          { platform: Platform.NEXT_API, locale: defaultLocale, request },
          logger,
        ),
      ).rejects.toMatchObject({
        errorResponse: {
          success: false,
          errorType: ErrorResponseTypes.DATABASE_ERROR,
        },
      });
      expect(lookup).toHaveBeenCalled();
    } finally {
      lookup.mockRestore();
    }
  });
});
