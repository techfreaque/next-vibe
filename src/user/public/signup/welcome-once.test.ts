/** A sign-up form sent again signs the person in again, without a second welcome mail. */

import { afterAll, beforeAll, expect, it, spyOn } from "bun:test";
import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { hashPassword } from "next-vibe/identity/auth/password";
import { leads, userLeadLinks } from "next-vibe/identity/lead/db";
import { createAnonymousLead } from "next-vibe/identity/lead/middleware-ops";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { userRoles, users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { emails } from "@/messenger/messages/db";
import { EmailSendingRepository } from "@/messenger/providers/email/smtp-client/email-sending/repository";

import signupEndpoints from "./definition";
import { setMxResolverForTests } from "./disposable-mx";

const logger = createEndpointLogger(false, defaultLocale);
const email = `welcome-once-${crypto.randomUUID()}@example-test.invalid`;
const password = "SecurePass123";
let leadId = "";
let userId = "";

beforeAll(async () => {
  setMxResolverForTests(async () => ["mx.fixture.invalid"]);
  leadId = await createAnonymousLead(
    { userAgent: crypto.randomUUID() },
    defaultLocale,
    logger,
  );
  const [user] = await db
    .insert(users)
    .values({
      email,
      password: await hashPassword(password),
      privateName: "Once",
      publicName: "Once",
      locale: defaultLocale,
      emailVerified: true,
    })
    .returning({ id: users.id });
  userId = user?.id ?? "";
  await db
    .insert(userRoles)
    .values({ userId, role: UserPermissionRole.CUSTOMER });
  await db
    .insert(userLeadLinks)
    .values({ userId, leadId, linkReason: "signup" });
});

afterAll(async () => {
  setMxResolverForTests(null);
  await db.delete(emails).where(eq(emails.recipientEmail, email));
  await db.delete(userRoles).where(eq(userRoles.userId, userId));
  await db.delete(users).where(eq(users.id, userId));
  await db.delete(leads).where(eq(leads.id, leadId));
});

it("names the welcome mail after the account each time the form is answered", async () => {
  const send = spyOn(EmailSendingRepository, "sendEmail");
  const submit = (): ReturnType<
    typeof sendTestRequest<typeof signupEndpoints.POST>
  > =>
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: signupEndpoints.POST,
      data: {
        privateName: "Once",
        publicName: "Once",
        email,
        password,
        confirmPassword: password,
        acceptTerms: true,
        subscribeToNewsletter: false,
      },
      user: { isPublic: true, leadId, roles: [UserPermissionRole.PUBLIC] },
    });
  for (const answer of [await submit(), await submit()]) {
    expect(answer).toMatchObject({ success: true, data: { address: email } });
  }
  expect(send.mock.calls.map(([mail]) => mail.onceKey)).toEqual([
    `signup-welcome:${userId}`,
    `signup-welcome:${userId}`,
  ]);
  send.mockRestore();
  const stored = await db
    .select({ id: emails.id })
    .from(emails)
    .where(eq(emails.recipientEmail, email));
  expect(stored).toHaveLength(1);
});
