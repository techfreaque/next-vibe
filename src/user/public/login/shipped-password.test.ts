/** An administrator who still has a shipped password sets an own one first. */
import { afterAll, beforeAll, describe, expect, test } from "bun:test";

import { eq } from "drizzle-orm";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { hashPassword } from "next-vibe/identity/auth/password";
import { DEFAULT_ADMIN_PASSWORDS } from "next-vibe/identity/default-admin-password";
import { identityEnv } from "next-vibe/identity/env";
import {
  UserPermissionRole,
  UserRole,
} from "next-vibe/identity/roles/enum";
import { sessions } from "next-vibe/identity/session/db";
import { userRoles, users } from "next-vibe/identity/user/db";
import { clearLoginAttempts } from "next-vibe/tooling/testing/testing-suite/login-attempts";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
  type TestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import loginEndpoints from "./definition";

const email = `shipped-password-${crypto.randomUUID()}@example-test.invalid`;
let user: TestUser["user"];

async function signIn(password: string): Promise<{
  success: boolean;
  errorType?: { errorKey: string };
}> {
  await db
    .update(users)
    .set({ password: await hashPassword(password) })
    .where(eq(users.id, user.id));
  return sendTestRequest({
    toolExecutionContext: undefined,
    endpoint: loginEndpoints.POST,
    data: { email, password, rememberMe: false },
    user: {
      isPublic: true,
      leadId: user.leadId,
      roles: [UserPermissionRole.PUBLIC],
    },
  });
}

describe("sign-in with a shipped password", () => {
  beforeAll(async () => {
    const created = await createTestUser(email);
    if (!created.success) {
      expect.unreachable(created.message);
    }
    user = created.data.user;
    await db
      .insert(userRoles)
      .values({ userId: user.id, role: UserRole.ADMIN });
    await db.delete(sessions).where(eq(sessions.userId, user.id));
  });

  afterAll(async () => {
    await clearLoginAttempts(email);
    await deleteTestUser(user.id);
  });

  test("gives the administrator from the settings no session and leads to the setup", async () => {
    const settings = identityEnv.VIBE_ADMIN_USER_EMAIL;
    identityEnv.VIBE_ADMIN_USER_EMAIL = email;
    for (const password of DEFAULT_ADMIN_PASSWORDS) {
      const result = await signIn(password);
      expect(result.success).toBe(false);
      expect(result.errorType?.errorKey).toBe(
        ErrorResponseTypes.PERMISSION_DENIED.errorKey,
      );
    }
    identityEnv.VIBE_ADMIN_USER_EMAIL = settings;
    // Another administrator owns the installation: the setup stays closed.
    expect((await signIn(DEFAULT_ADMIN_PASSWORDS[0])).errorType?.errorKey).toBe(
      ErrorResponseTypes.FORBIDDEN.errorKey,
    );
    expect(
      await db
        .select({ id: sessions.id })
        .from(sessions)
        .where(eq(sessions.userId, user.id)),
    ).toEqual([]);
  });

  test("an own password signs in as before", async () => {
    expect((await signIn("an-own-password")).success).toBe(true);
  });
});
