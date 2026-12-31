import { afterAll, beforeAll, expect, mock, spyOn, test } from "bun:test";

import { eq } from "drizzle-orm";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { defaultLocale } from "../../../core/i18n/core/config";
import { success } from "../../../core/route/response.schema";
import { db } from "../../../database";
import { AuthRepository } from "../../../identity/auth/repository";
import { leads } from "../../../identity/lead/db";
import { LeadSource } from "../../../identity/lead/enum";
import { UserPermissionRole } from "../../../identity/roles/enum";
import { sessions } from "../../../identity/session/db";
import { issueSetupCode } from "../../../identity/setup-code";
import { users } from "../../../identity/user/db";
import { createEndpointLogger } from "../../../logger/server";
import { Platform } from "../../../platforms/platforms";
import { SystemSettingsRepository } from "../repository";
import { SetupStatusRepository } from "../setup-status";
import { scopedTranslation } from "./i18n";
import { SetupRepository } from "./repository";

const project = process.cwd();
const folder = mkdtempSync(path.join(tmpdir(), "first-admin-session-"));
const userId = crypto.randomUUID();
const leadId = crypto.randomUUID();
const email = `first-admin-${userId}@example.invalid`;

beforeAll(async () => {
  await db.insert(users).values({
    id: userId,
    email,
    password: "not-a-login",
    emailVerified: true,
    privateName: "Fixture",
    publicName: "Fixture",
    locale: defaultLocale,
  });
  await db.insert(leads).values({
    id: leadId,
    businessName: "Fixture",
    country: "GLOBAL",
    language: "en",
    source: LeadSource.WEBSITE,
  });
});

afterAll(async () => {
  mock.restore();
  process.chdir(project);
  rmSync(folder, { recursive: true, force: true });
  await db.delete(sessions).where(eq(sessions.userId, userId));
  await db.delete(users).where(eq(users.id, userId));
  await db.delete(leads).where(eq(leads.id, leadId));
});

test("the new owner is signed in before the settings are written", async () => {
  process.chdir(folder);
  spyOn(SetupStatusRepository, "getStatus").mockResolvedValue({
    firstRun: true,
    alreadySetUp: false,
    pending: true,
    complete: false,
    writable: true,
  });
  spyOn(SystemSettingsRepository, "saveFirstAdmin").mockImplementation(
    async (_login, signIn) => {
      await signIn();
      return "created";
    },
  );
  const cookie = spyOn(
    AuthRepository,
    "storeAuthTokenForPlatform",
  ).mockResolvedValue(success());
  const result = await SetupRepository.createFirstAdmin(
    {
      code: issueSetupCode(),
      email,
      password: "an-own-password",
      confirmPassword: "an-own-password",
    },
    {
      user: { isPublic: true, leadId, roles: [UserPermissionRole.PUBLIC] },
      request: undefined,
      platform: Platform.NEXT_API,
      locale: defaultLocale,
      logger: createEndpointLogger(false, defaultLocale),
      t: scopedTranslation.scopedT(defaultLocale).t,
    },
  );
  expect(result).toMatchObject({ success: true, data: { signedIn: true } });
  const rows = await db
    .select({ token: sessions.token })
    .from(sessions)
    .where(eq(sessions.userId, userId));
  expect(rows.map(({ token }) => token)).toEqual([
    String(cookie.mock.calls[0]?.[0]),
  ]);
});
