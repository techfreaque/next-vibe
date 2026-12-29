import { afterAll, beforeAll, describe, expect, it, spyOn } from "bun:test";
import { lstatSync, mkdtempSync, readdirSync } from "node:fs";
import { rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { eq } from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { Environment, VibeMode } from "next-vibe/env/env-util";
import { identityEnv } from "next-vibe/identity/env";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { sessions } from "next-vibe/identity/session/db";
import { SETUP_STATE } from "next-vibe/identity/setup-state";
import { users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  claimInstallerGrant,
  INSTALLER_GRANT_TTL_MS,
  issueInstallerGrant,
} from "next-vibe/platforms/electron/installer/sign-in-grant";
import { Platform } from "next-vibe/platforms/platforms";
import { clearLoginAttempts } from "next-vibe/tooling/testing/testing-suite/login-attempts";
import {
  createTestUser,
  deleteTestUser,
  TEST_USER_PASSWORD,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { NextRequest } from "next-vibe/ui/lib/request";

import {
  encryptSecret,
  generateTotpSecret,
  totpAt,
} from "../../private/me/two-factor/totp";
import { scopedTranslation } from "./i18n";
import { LoginRepository } from "./repository";

const projectRoot = coreEnv.PROJECT_ROOT ?? process.cwd();
const origin = "http://localhost:3417";
const email = `installer-grant-${crypto.randomUUID()}@example-test.invalid`;
const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);

describe("installer grant store", () => {
  const directory = mkdtempSync(path.join(os.tmpdir(), "installer-grant-"));

  afterAll(async () => {
    await rm(directory, { recursive: true, force: true });
  });

  it("binds grants to the origin and account and claims once under parallel IO", async () => {
    const grant = issueInstallerGrant(directory, origin, email);
    expect(grant).not.toBeNull();
    if (!grant) {
      return;
    }
    const names = readdirSync(path.join(directory, ".tmp/installer-sign-in"));
    expect(names).toHaveLength(1);
    expect(names).not.toContain(grant);
    expect(
      await claimInstallerGrant(
        directory,
        "http://localhost:3418",
        email,
        grant,
      ),
    ).toBe(false);
    expect(
      await claimInstallerGrant(directory, origin, "other@example.test", grant),
    ).toBe(false);
    const claims = await Promise.all(
      Array.from({ length: 16 }, () =>
        claimInstallerGrant(directory, origin, email, grant),
      ),
    );
    expect(claims.filter(Boolean)).toHaveLength(1);
    expect(await claimInstallerGrant(directory, origin, email, grant)).toBe(
      false,
    );
  });

  it("refuses a grant at its exact expiry", async () => {
    const grant = issueInstallerGrant(directory, origin, email);
    expect(grant).not.toBeNull();
    if (!grant) {
      return;
    }
    const files = path.join(directory, ".tmp/installer-sign-in");
    const [name] = readdirSync(files);
    const issuedAt = lstatSync(path.join(files, name)).mtimeMs;
    const clock = spyOn(Date, "now").mockReturnValue(
      issuedAt + INSTALLER_GRANT_TTL_MS,
    );
    try {
      expect(await claimInstallerGrant(directory, origin, email, grant)).toBe(
        false,
      );
    } finally {
      clock.mockRestore();
    }
  });
});

describe("installer grant interactive login", () => {
  let userId = "";
  let leadId = "";
  const login = (
    password: string,
    installerGrant = true,
    requestOrigin = origin,
    twoFactorCode?: string,
  ): ReturnType<typeof LoginRepository.login> =>
    LoginRepository.login(
      { email, password, installerGrant, rememberMe: false, twoFactorCode },
      { isPublic: true, leadId, roles: [UserPermissionRole.PUBLIC] },
      defaultLocale,
      new NextRequest(`${origin}/api/${defaultLocale}/user/public/login`, {
        method: "POST",
        headers: {
          origin: requestOrigin,
          "sec-fetch-site": "same-origin",
        },
      }),
      logger,
      Platform.NEXT_API,
      t,
    );

  beforeAll(async () => {
    const created = await createTestUser(email);
    expect(created.success).toBe(true);
    if (created.success) {
      userId = created.data.user.id;
      leadId = created.data.user.leadId;
    }
  }, 60_000);

  afterAll(async () => {
    await clearLoginAttempts(email);
    if (userId) {
      await deleteTestUser(userId);
    }
  }, 60_000);

  it("issues one interactive session and preserves account checks and the second factor", async () => {
    const originalIdentity = {
      VIBE_ADMIN_USER_EMAIL: identityEnv.VIBE_ADMIN_USER_EMAIL,
      VIBE_ADMIN_USER_PASSWORD: identityEnv.VIBE_ADMIN_USER_PASSWORD,
      VIBE_SETUP_STATE: identityEnv.VIBE_SETUP_STATE,
      VIBE_DEV_QUICK_LOGIN: identityEnv.VIBE_DEV_QUICK_LOGIN,
    };
    const originalEnvironment = coreEnv.NODE_ENV;
    const originalMode = coreEnv.NEXT_PUBLIC_VIBE_MODE;
    const grants: string[] = [];
    function issue(): string {
      const grant = issueInstallerGrant(projectRoot, origin, email) ?? "";
      expect(grant).not.toBe("");
      grants.push(grant);
      return grant;
    }
    async function countSessions(): Promise<number> {
      return (
        await db
          .select({ id: sessions.id })
          .from(sessions)
          .where(eq(sessions.userId, userId))
      ).length;
    }

    try {
      coreEnv.NODE_ENV = Environment.DEVELOPMENT;
      coreEnv.NEXT_PUBLIC_VIBE_MODE = VibeMode.DEV;
      identityEnv.VIBE_ADMIN_USER_EMAIL = email;
      identityEnv.VIBE_ADMIN_USER_PASSWORD = TEST_USER_PASSWORD;
      identityEnv.VIBE_SETUP_STATE = SETUP_STATE.COMPLETE;
      identityEnv.VIBE_DEV_QUICK_LOGIN = false;

      const before = await countSessions();
      const grant = issue();
      identityEnv.VIBE_DEV_QUICK_LOGIN = true;
      expect((await login(grant)).success).toBe(false);
      identityEnv.VIBE_DEV_QUICK_LOGIN = false;
      expect((await login(grant, true, "http://localhost:3418")).success).toBe(
        false,
      );
      const results = await Promise.all([login(grant), login(grant)]);
      expect(results.filter((result) => result.success)).toHaveLength(1);
      expect(await countSessions()).toBe(before + 1);
      const signedIn = results.find((result) => result.success);
      expect(signedIn?.data.token).toBeDefined();
      const [session] = await db
        .select({ kind: sessions.kind })
        .from(sessions)
        .where(eq(sessions.token, signedIn?.data.token ?? ""));
      expect(session?.kind).toBe("interactive");

      const expired = issue();
      const clock = spyOn(Date, "now").mockReturnValue(
        Date.now() + INSTALLER_GRANT_TTL_MS + 1,
      );
      try {
        expect((await login(expired)).success).toBe(false);
      } finally {
        clock.mockRestore();
      }

      await db
        .update(users)
        .set({ isBanned: true })
        .where(eq(users.id, userId));
      expect((await login(issue())).success).toBe(false);
      await db
        .update(users)
        .set({
          isBanned: false,
          emailVerified: false,
          emailVerificationDeferredFor: null,
        })
        .where(eq(users.id, userId));
      expect((await login(issue())).success).toBe(false);
      const secret = generateTotpSecret();
      const encrypted = encryptSecret(secret);
      expect(encrypted).not.toBeNull();
      await db
        .update(users)
        .set({
          emailVerified: true,
          twoFactorEnabled: true,
          twoFactorSecret: encrypted,
        })
        .where(eq(users.id, userId));
      const required = await login(issue());
      expect(required.success ? null : required.errorType.errorKey).toBe(
        ErrorResponseTypes.TWO_FACTOR_REQUIRED.errorKey,
      );
      expect(await countSessions()).toBe(before + 1);

      expect(
        (
          await login(
            TEST_USER_PASSWORD,
            false,
            origin,
            totpAt(secret, Date.now()),
          )
        ).success,
      ).toBe(true);
    } finally {
      Object.assign(identityEnv, originalIdentity);
      coreEnv.NODE_ENV = originalEnvironment;
      coreEnv.NEXT_PUBLIC_VIBE_MODE = originalMode;
      await Promise.all(
        grants.map((grant) =>
          claimInstallerGrant(projectRoot, origin, email, grant),
        ),
      );
    }
  }, 60_000);
});
