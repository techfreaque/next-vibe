import { randomUUID } from "node:crypto";

import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { users } from "next-vibe/identity/user/db";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { beforeAll, describe, expect, it } from "vitest";

import { publicNameTaken } from "../../public/public-name/repository";
import meEndpoints from "./definition";
import { scopedTranslation } from "./i18n";

describe("GET /user/private/me", () => {
  let adminUser: JwtPrivatePayloadType;

  beforeAll(async () => {
    adminUser = await resolveTestAdminUser();
  });

  it("returns full profile for authenticated admin user", async () => {
    const res = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: meEndpoints.GET,
      user: adminUser,
    });

    expect(
      res.success,
      `GET /me failed: ${String(res.success === false && res.message)}`,
    ).toBe(true);
    if (!res.success) {
      return;
    }

    expect(res.data.isPublic).toBe(false);
    expect(res.data.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(res.data.id).toBe(adminUser.id);
    expect(res.data.email).toBeTypeOf("string");
    expect(res.data.email.includes("@")).toBe(true);
    expect(res.data.privateName).toBeTypeOf("string");
    expect(res.data.publicName).toBeTypeOf("string");
    expect(res.data.roles).toBeInstanceOf(Array);
    expect(res.data.roles.length).toBeGreaterThan(0);
    expect(res.data.userRoles).toBeInstanceOf(Array);
    // createdAt is a Date object from the DB
    expect(res.data.createdAt).toBeDefined();
    expect(new Date(res.data.createdAt).getTime()).toBeGreaterThan(0);
  });

  it("tells a guest that there is no profile without signing in", async () => {
    const res = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: meEndpoints.GET,
      user: {
        isPublic: true,
        leadId: "00000000-0000-0000-0000-000000000002",
        roles: [UserPermissionRole.PUBLIC],
      },
    });

    // PUBLIC passes the role gate, then the handler says what a guest lacks
    // (prod s4rJV7XBImSU3kzr: the model only read "Unauthorized").
    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.errorType.errorCode).toBe(
        ErrorResponseTypes.UNAUTHORIZED.errorCode,
      );
      expect(res.message).toContain("guests have no profile");
    }
  });
});

describe("POST /user/private/me — update profile", () => {
  let adminUser: JwtPrivatePayloadType;

  beforeAll(async () => {
    adminUser = await resolveTestAdminUser();
  });

  it("updates publicName and returns updated profile", async () => {
    const newPublicName = `TestAdmin-${Date.now()}`;

    const res = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: meEndpoints.POST,
      data: {
        basicInfo: {
          publicName: newPublicName,
        },
      },
      user: adminUser,
    });

    expect(
      res.success,
      `POST /me failed: ${String(res.success === false && res.message)}`,
    ).toBe(true);
    if (!res.success) {
      return;
    }

    expect(res.data.response.success).toBe(true);
    expect(res.data.response.publicName).toBe(newPublicName);
    expect(res.data.response.id).toBe(adminUser.id);
    expect(
      res.data.response.changesSummary.totalChanges,
    ).toBeGreaterThanOrEqual(1);
    expect(res.data.response.changesSummary.changedFields).toContain(
      "publicName",
    );

    // Restore original name so other tests aren't affected
    await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: meEndpoints.POST,
      data: {
        basicInfo: {
          publicName: "Admin",
        },
      },
      user: adminUser,
    });
  });

  it("refuses a name somebody else has and lets an old duplicate save", async () => {
    const taken = `taken${Date.now()}`;
    const [other, duplicate] = await Promise.all([
      createTestUser(`${randomUUID()}@fixture.invalid`, taken),
      createTestUser(`${randomUUID()}@fixture.invalid`, `${taken}b`),
    ]);
    if (!other.success || !duplicate.success) {
      return expect.fail("test user creation failed");
    }
    const user = duplicate.data.user;
    try {
      const save = (
        publicName: string,
        privateName: string,
      ): ReturnType<typeof sendTestRequest<typeof meEndpoints.POST>> =>
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: meEndpoints.POST,
          data: { basicInfo: { publicName, privateName } },
          user,
        });
      const refused = await save(taken.toUpperCase(), "Same Private");
      expect(refused.success).toBe(false);
      expect(refused.success === false && refused.message).toBe(
        publicNameTaken(defaultLocale).message,
      );

      // As the migration leaves an account that shared its name.
      await db
        .update(users)
        .set({ publicName: taken, publicNameKey: null })
        .where(eq(users.id, user.id));
      const kept = await save(taken, "Same Private");
      expect(kept.success, JSON.stringify(kept)).toBe(true);
      const freed = await save(`${taken} c`, "Same Private");
      expect(freed.success && freed.data.response.publicName).toBe(
        `${taken} c`,
      );
    } finally {
      await deleteTestUser(other.data.user.id);
      await deleteTestUser(user.id);
    }
  });

  it("rejects invalid email format with VALIDATION_ERROR", async () => {
    const res = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: meEndpoints.POST,
      data: {
        basicInfo: {
          email: "not-valid-email",
        },
      },
      user: adminUser,
    });

    expect(res.success).toBe(false);
    if (res.success) {
      return;
    }
    expect(res.errorType?.errorCode).toBe(
      ErrorResponseTypes.VALIDATION_ERROR.errorCode,
    );
  });

  it("rejects privateName shorter than 2 chars with VALIDATION_ERROR", async () => {
    const res = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: meEndpoints.POST,
      data: {
        basicInfo: {
          privateName: "X",
        },
      },
      user: adminUser,
    });

    expect(res.success).toBe(false);
    if (res.success) {
      return;
    }
    expect(res.errorType?.errorCode).toBe(
      ErrorResponseTypes.VALIDATION_ERROR.errorCode,
    );
  });

  it("unauthenticated request is rejected", async () => {
    const res = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: meEndpoints.POST,
      data: {
        basicInfo: {
          publicName: "Hacker",
        },
      },
      user: {
        isPublic: true,
        leadId: "00000000-0000-0000-0000-000000000002",
        roles: [UserPermissionRole.PUBLIC],
      },
    });

    // POST /me allows PUBLIC role — it will fail due to missing/invalid user data
    expect(res.success).toBe(false);
    if (res.success) {
      return;
    }
    const code = res.errorType?.errorCode;
    expect([
      ErrorResponseTypes.AUTH_ERROR.errorCode,
      ErrorResponseTypes.FORBIDDEN.errorCode,
      ErrorResponseTypes.UNAUTHORIZED.errorCode,
      ErrorResponseTypes.NOT_FOUND.errorCode,
      ErrorResponseTypes.VALIDATION_ERROR.errorCode,
    ]).toContain(code);
  });
});

describe("DELETE /user/private/me — account deletion", () => {
  beforeAll(async () => {
    await resolveTestAdminUser();
  });

  it("unauthenticated user cannot delete an account", async () => {
    const res = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: meEndpoints.DELETE,
      user: {
        isPublic: true,
        leadId: "00000000-0000-0000-0000-000000000002",
        roles: [UserPermissionRole.PUBLIC],
      },
    });

    expect(res.success).toBe(false);
    if (res.success) {
      return;
    }
    const code = res.errorType?.errorCode;
    expect([
      ErrorResponseTypes.AUTH_ERROR.errorCode,
      ErrorResponseTypes.FORBIDDEN.errorCode,
    ]).toContain(code);
  });

  // NOTE: We do NOT test actual deletion of the admin user — that would break the test suite.
  // Deletion of normal users is covered by signup + delete integration elsewhere.
});
