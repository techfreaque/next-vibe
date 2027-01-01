import { eq, inArray } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { leads, userLeadLinks } from "next-vibe/identity/lead/db";
import { createAnonymousLead } from "next-vibe/identity/lead/middleware-ops";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { NextRequest } from "next-vibe/ui/lib/request";
import { afterAll, expect, it } from "vitest";

import { scopedTranslation } from "@/user/public/signup/i18n";
import { SignupRepository } from "@/user/public/signup/repository";

import { freePoolClaims } from "./db";
import { personOf } from "./person";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const accountIds: string[] = [];
let visitorLeadId: string | undefined;

afterAll(async () => {
  if (accountIds.length > 0) {
    await db.delete(freePoolClaims).where(
      inArray(
        freePoolClaims.poolKey,
        accountIds.map((id) => `user:${id}`),
      ),
    );
  }
  for (const id of accountIds) {
    await deleteTestUser(id);
  }
  if (visitorLeadId) {
    await db.delete(leads).where(eq(leads.id, visitorLeadId));
  }
});

it("confirms a sign-up on a busy network and shares the allowance only with the same browser on the same IP", async () => {
  const net = `203.0.${String(1 + Math.floor(Math.random() * 200))}`;
  const browser =
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36";
  for (let i = 0; i < 5; i++) {
    const created = await createTestUser(
      `sharing-seed-${crypto.randomUUID()}@example-test.invalid`,
    );
    expect(created.success).toBe(true);
    if (!created.success) {
      return;
    }
    accountIds.push(created.data.user.id);
    const linked = await db
      .select({ id: userLeadLinks.leadId })
      .from(userLeadLinks)
      .where(eq(userLeadLinks.userId, created.data.user.id));
    await db
      .update(leads)
      .set({ ipAddress: `${net}.${String(200 + i)}`, userAgent: browser })
      .where(
        inArray(
          leads.id,
          linked.map(({ id }) => id),
        ),
      );
    await db
      .update(userLeadLinks)
      .set({ linkReason: "signup" })
      .where(eq(userLeadLinks.userId, created.data.user.id));
  }
  visitorLeadId = await createAnonymousLead(
    { ipAddress: `${net}.200`, userAgent: browser },
    defaultLocale,
    logger,
  );
  await db
    .update(leads)
    .set({ metadata: { appSeenAt: new Date().toISOString() } })
    .where(eq(leads.id, visitorLeadId));
  const visitor = {
    isPublic: true,
    leadId: visitorLeadId,
    roles: [UserPermissionRole.PUBLIC],
  } satisfies Parameters<typeof SignupRepository.registerUser>[1];
  const email = `sharing-signup-${crypto.randomUUID()}@example-test.invalid`;
  const request = new NextRequest("http://localhost/api/signup", {
    headers: { "x-forwarded-for": `${net}.200` },
  });
  let code = "";
  const issued = await SignupRepository.registerUser(
    {
      privateName: "Pool Sharing",
      publicName: "PoolSharing",
      email,
      password: "SecurePass123",
      confirmPassword: "SecurePass123",
      acceptTerms: true,
      subscribeToNewsletter: false,
    },
    visitor,
    defaultLocale,
    logger,
    Platform.NEXT_API,
    t,
    request,
    async (recipient, challenge) => {
      code = challenge.code;
      return `test-mailbox-${recipient.leadId}`;
    },
    async () => "ok",
  );
  expect(issued.success).toBe(true);
  if (!issued.success) {
    return;
  }
  const confirmed = await SignupRepository.confirmation(
    { pendingId: issued.data.pendingId, code },
    visitor,
    defaultLocale,
    logger,
    Platform.NEXT_API,
    t,
    request,
  );
  const [registered] = await db
    .select({ id: users.id, verified: users.emailVerified })
    .from(users)
    .where(eq(users.email, email));
  if (registered) {
    accountIds.push(registered.id);
  }
  expect(confirmed.success).toBe(true);
  expect(registered?.verified).toBe(true);
  if (registered) {
    expect(
      (await personOf(`user:${registered.id}`, logger))?.anchor,
    ).toBe(`user:${accountIds[0]}`);
  }
}, 90_000);
