import { confirmedTestSignup } from "next-vibe/tooling/testing/testing-suite/confirmed-signup";
/**
 * Email change needs the NEW inbox: a profile save only parks the address in
 * users.pendingEmail; the link mailed to it swaps it in (verify-email,
 * purpose "email-change"). The old address stays the login until then.
 */

import { eq, inArray } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes, success } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { leads } from "next-vibe/identity/lead/db";
import { LeadSource, LeadStatus } from "next-vibe/identity/lead/enum";
import { sessions } from "next-vibe/identity/session/db";
import { users } from "next-vibe/identity/user/db";
import { UserDetailLevel } from "next-vibe/identity/user/enum";
import { UserRepository } from "next-vibe/identity/user/repository";
import { createEndpointLogger } from "next-vibe/logger/server";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { contacts } from "@/contact/db";
import { ContactSubject } from "@/contact/enum";
import { ticketCategoryForSubject } from "@/contact/tickets/repository";
import { SmtpSendingRepository } from "@/messenger/providers/email/smtp-client/sending/repository";
import userDeleteDefinitions from "@/users/user/[id]/definition";

import { passwordResets } from "../../public/reset-password/db";
import { signupMailAttempts } from "../../public/signup/db";
import { setMxResolverForTests } from "../../public/signup/disposable-mx";
import verifyEmailDefinition from "../../public/verify-email/definition";
import { scopedTranslation as verifyTranslation } from "../../public/verify-email/i18n";
import {
  createEmailChangeToken,
  createVerificationToken,
  VERIFY_TOKEN_TTL_DAYS,
} from "../../public/verify-email/token";
import meEndpoints from "./definition";
import { emailChangeConfirmEmailTemplate } from "./email";
import { scopedTranslation } from "./i18n";
import passwordEndpoints from "./password/definition";

const logger = createEndpointLogger(false, defaultLocale);
const tag = (): string => `${String(Date.now())}-${String(Math.floor(Math.random() * 100000))}`;
const PASSWORD = "SecurePass123";
const address = (label: string): string =>
  `test-email-change-${label}-${tag()}@example-test.invalid`;

describe("email change via confirm link", () => {
  let admin: JwtPrivatePayloadType;
  const created: string[] = [];

  const createdLeads: string[] = [];

  const publicUser = (
    leadId: string = admin.leadId,
  ): {
    isPublic: true;
    leadId: string;
    roles: (typeof UserPermissionRole.PUBLIC)[];
  } => ({
    isPublic: true as const,
    leadId,
    roles: [UserPermissionRole.PUBLIC],
  });

  /**
   * Each signup runs as its own visitor: a fresh lead, so the per-lead signup
   * mail budget (lead-hourly) never carries over between tests or reruns.
   */
  async function freshLead(): Promise<string> {
    const leadId = crypto.randomUUID();
    // Cleanup is registered before the row exists.
    createdLeads.push(leadId);
    await db.insert(leads).values({
      id: leadId,
      businessName: "",
      status: LeadStatus.NEW,
      source: LeadSource.WEBSITE,
      country: "DE",
      language: "de",
    });
    return leadId;
  }

  async function signup(email: string): Promise<JwtPrivatePayloadType> {
    const res = await confirmedTestSignup(
      {
        privateName: "Change Test",
        publicName: "ChangeTest",
        email,
        password: PASSWORD,
        confirmPassword: PASSWORD,
        acceptTerms: true,
        subscribeToNewsletter: false,
      },
      publicUser(await freshLead()),
    );
    expect(res.success, JSON.stringify(res)).toBe(true);
    const found = await UserRepository.getUserByEmail(
      email,
      UserDetailLevel.STANDARD,
      defaultLocale,
      logger,
    );
    if (!found.success) {
      throw new Error("user missing");
    }
    created.push(found.data.id);
    // Verified accounts stay verified through a change
    await db.update(users).set({ emailVerified: true }).where(eq(users.id, found.data.id));
    return {
      id: found.data.id,
      leadId: found.data.leadId,
      isPublic: false,
      roles: [UserPermissionRole.CUSTOMER],
    };
  }

  async function row(id: string): Promise<{
    email: string;
    pendingEmail: string | null;
    emailVerified: boolean;
  }> {
    const [r] = await db
      .select({
        email: users.email,
        pendingEmail: users.pendingEmail,
        emailVerified: users.emailVerified,
      })
      .from(users)
      .where(eq(users.id, id));
    if (!r) {
      throw new Error("row missing");
    }
    return r;
  }

  const requestChange = (
    user: JwtPrivatePayloadType,
    email: string,
    currentPassword: string | undefined = PASSWORD,
  ): ReturnType<typeof sendTestRequest<typeof meEndpoints.POST>> =>
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: meEndpoints.POST,
      data: { basicInfo: { email, currentPassword } },
      user,
    });

  const confirm = (
    token: string,
  ): ReturnType<typeof sendTestRequest<typeof verifyEmailDefinition.POST>> =>
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: verifyEmailDefinition.POST,
      data: { token },
      user: publicUser(),
    });

  // Every mail of these tests ends here: nothing reaches an SMTP server.
  let smtp: ReturnType<typeof captureMail>;
  const captureMail = () =>
    vi.spyOn(SmtpSendingRepository, "sendEmail").mockImplementation(async (mail) =>
      success({
        messageId: `<${crypto.randomUUID()}@fixture.invalid>`,
        accountId: "fixture",
        accountName: "Fixture",
        accepted: [mail.to],
        rejected: [],
        response: "Accepted",
      }),
    );
  const mailsTo = (email: string): Parameters<typeof SmtpSendingRepository.sendEmail>[0][] =>
    smtp.mock.calls.map(([mail]) => mail).filter((mail) => mail.to === email);
  /** The token inside the link of the last mail to this address. */
  const mailedToken = (email: string): string => {
    const link = /\/user\/verify-email\/([^"?#\s]+)/.exec(mailsTo(email).at(-1)?.html ?? "")?.[1];
    expect(link, `no link mailed to ${email}`).toBeTruthy();
    return decodeURIComponent(link ?? "");
  };
  beforeEach(() => {
    smtp = captureMail();
  });
  afterEach(() => {
    smtp.mockRestore();
  });

  beforeAll(async () => {
    admin = await resolveTestAdminUser();
    // The test addresses use the reserved .invalid TLD: give them an MX so
    // the shared address screen lets them through (no real DNS in tests).
    setMxResolverForTests(async () => ["mx.fixture.invalid"]);
  });

  afterAll(async () => {
    setMxResolverForTests(null);
    for (const id of created) {
      await sendTestRequest({
        endpoint: userDeleteDefinitions.DELETE,
        urlPathParams: { id },
        user: admin,
        toolExecutionContext: undefined,
      });
    }
    if (createdLeads.length) {
      await db
        .delete(signupMailAttempts)
        .where(
          inArray(
            signupMailAttempts.scope,
            createdLeads.map((id) => `lead:${id}`),
          ),
        );
      await db.delete(leads).where(inArray(leads.id, createdLeads));
    }
  });

  it("parks the new address, mails it, and swaps only after the link", async () => {
    const oldEmail = address("old");
    const newEmail = address("new");
    const user = await signup(oldEmail);

    const res = await requestChange(user, newEmail);
    expect(res.success, JSON.stringify(res)).toBe(true);
    if (!res.success) {
      return;
    }
    expect(res.data.response.email).toBe(oldEmail);
    expect(res.data.response.pendingEmail).toBe(newEmail);
    expect(res.data.response.changesSummary.verificationRequired).toBe(true);
    expect(await row(user.id)).toEqual({
      email: oldEmail,
      pendingEmail: newEmail,
      emailVerified: true,
    });

    // GET shows the pending change too
    const me = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: meEndpoints.GET,
      user,
    });
    expect(me.success && me.data.pendingEmail).toBe(newEmail);

    // The confirm mail goes to the NEW address
    const rendered = await emailChangeConfirmEmailTemplate.render({
      requestData: { basicInfo: { email: newEmail } },
      urlPathParams: undefined as never,
      responseData: res.data,
      user,
      t: emailChangeConfirmEmailTemplate.scopedTranslation.scopedT(defaultLocale).t,
      locale: defaultLocale,
      logger,
      tracking: {
        leadId: undefined,
        userId: undefined,
        campaignId: undefined,
        locale: defaultLocale,
        baseUrl: "http://x",
      },
    });
    if (!rendered.success || !("toEmail" in rendered.data)) {
      throw new Error("expected a mail, got skip/error");
    }
    expect(rendered.data.toEmail).toBe(newEmail);

    // A plain verification token for the new address does not swap it
    const plain = createVerificationToken(user.id, newEmail) ?? "";
    expect((await confirm(plain)).success).toBe(false);
    expect((await row(user.id)).email).toBe(oldEmail);

    const token = mailedToken(newEmail);
    const done = await confirm(token);
    expect(done.success, JSON.stringify(done)).toBe(true);
    if (done.success) {
      expect(done.data.emailChanged).toBe(true);
      expect(done.data.email).toBe(newEmail);
    }
    expect(await row(user.id)).toEqual({
      email: newEmail,
      pendingEmail: null,
      emailVerified: true,
    });

    // Single use: the same link does nothing now
    expect((await confirm(token)).success).toBe(false);
  }, 90_000);

  it("saving the current address cancels; a newer request voids the old link", async () => {
    const current = address("cur");
    const user = await signup(current);
    const first = address("first");
    const second = address("second");

    expect((await requestChange(user, first)).success).toBe(true);
    const firstToken = mailedToken(first);
    expect((await requestChange(user, second)).success).toBe(true);
    expect((await row(user.id)).pendingEmail).toBe(second);
    expect((await confirm(firstToken)).success).toBe(false);

    expect((await requestChange(user, current)).success).toBe(true);
    expect(await row(user.id)).toEqual({
      email: current,
      pendingEmail: null,
      emailVerified: true,
    });
  }, 90_000);

  it("refuses the swap when another account took the address meanwhile", async () => {
    const user = await signup(address("a"));
    const other = await signup(address("b"));
    const wanted = address("wanted");

    expect((await requestChange(user, wanted)).success).toBe(true);
    const otherEmail = (await row(other.id)).email;
    await db.update(users).set({ email: wanted }).where(eq(users.id, other.id));
    try {
      const token = mailedToken(wanted);
      const res = await confirm(token);
      expect(res.success).toBe(false);
      if (!res.success) {
        expect(res.errorType?.errorCode).toBe(ErrorResponseTypes.CONFLICT.errorCode);
      }
      const after = await row(user.id);
      expect(after.email).not.toBe(wanted);
      expect(after.pendingEmail).toBeNull();
    } finally {
      await db.update(users).set({ email: otherEmail }).where(eq(users.id, other.id));
    }
  }, 90_000);

  it("moves the account to a throwaway inbox like to any other", async () => {
    const user = await signup(address("throwaway-old"));
    const wanted = `test-${tag()}@mailinator.com`;
    const asked = await requestChange(user, wanted);
    expect(asked.success, asked.message).toBe(true);
    expect((await confirm(mailedToken(wanted))).success).toBe(true);
    expect((await row(user.id)).email).toBe(wanted);
  }, 90_000);

  it("needs the current password, and changes nothing without it", async () => {
    const { t } = scopedTranslation.scopedT(defaultLocale);
    const current = address("pw");
    const user = await signup(current);
    const wanted = address("pw-new");
    const missing = await requestChange(user, wanted, "");
    expect(missing.success).toBe(false);
    expect(missing.message).toBe(t("update.errors.validation.currentPasswordRequired"));
    const wrong = await requestChange(user, wanted, "NotThePassword1");
    expect(wrong.success).toBe(false);
    expect(wrong.message).toBe(t("update.errors.validation.currentPasswordIncorrect"));
    expect((await row(user.id)).pendingEmail).toBeNull();
    expect(mailsTo(wanted)).toHaveLength(0);
    // Everything else on the profile still saves without it
    const other = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: meEndpoints.POST,
      data: { basicInfo: { email: current, publicName: "Renamed" } },
      user,
    });
    expect(other.success, JSON.stringify(other)).toBe(true);
  }, 90_000);

  it("two simultaneous clicks change the address once and send one notice", async () => {
    const oldEmail = address("race-old");
    const newEmail = address("race-new");
    const user = await signup(oldEmail);
    expect((await requestChange(user, newEmail)).success).toBe(true);
    const token = mailedToken(newEmail);
    smtp.mockClear();
    const results = await Promise.all([confirm(token), confirm(token)]);
    expect(results.filter((r) => r.success)).toHaveLength(1);
    expect((await row(user.id)).email).toBe(newEmail);
    expect(mailsTo(oldEmail)).toHaveLength(1);
    expect(mailsTo(newEmail)).toHaveLength(0);

    // Used up for good, also after the account moved on and wants it again
    const third = address("race-third");
    expect((await requestChange(user, third)).success).toBe(true);
    expect((await confirm(mailedToken(third))).success).toBe(true);
    expect((await requestChange(user, newEmail)).success).toBe(true);
    expect((await confirm(token)).success).toBe(false);
    expect((await row(user.id)).email).toBe(third);
  }, 90_000);

  it("refuses an expired link", async () => {
    const oldEmail = address("exp-old");
    const newEmail = address("exp-new");
    const user = await signup(oldEmail);
    expect((await requestChange(user, newEmail)).success).toBe(true);
    const issued = Date.now() - (VERIFY_TOKEN_TTL_DAYS * 24 * 60 + 1) * 60_000;
    const expired = createEmailChangeToken(user.id, oldEmail, newEmail, issued) ?? "";
    expect((await confirm(expired)).success).toBe(false);
    expect((await row(user.id)).email).toBe(oldEmail);
  }, 90_000);

  it("answers the same for an address another account uses", async () => {
    const user = await signup(address("enum"));
    const other = address("enum-other");
    const otherUser = await signup(other);
    const free = address("enum-free");
    const taken = await requestChange(user, other.toUpperCase().replace("@EXAMPLE-TEST.INVALID", "@example-test.invalid"));
    const takenEmail = (await row(user.id)).pendingEmail ?? "";
    expect(taken.success, JSON.stringify(taken)).toBe(true);
    const takenMail = mailsTo(takenEmail).at(-1);
    const token = mailedToken(takenEmail);
    const refused = await confirm(token);
    expect(refused.success).toBe(false);
    const unused = await requestChange(user, free);
    expect(unused.success).toBe(true);
    if (!taken.success || !unused.success) {
      return;
    }
    expect(taken.data.response.message.replace(takenEmail, "")).toBe(
      unused.data.response.message.replace(free, ""),
    );
    expect(taken.data.response.changesSummary.changedFields).toEqual(
      unused.data.response.changesSummary.changedFields,
    );
    expect(takenMail?.subject).toBe(mailsTo(free).at(-1)?.subject);
    expect((await row(otherUser.id)).email).toBe(other);
  }, 90_000);

  it("tells the old address in the account's language, without the full new one", async () => {
    const oldEmail = address("notice-old");
    const newEmail = address("notice-new");
    const user = await signup(oldEmail);
    expect((await requestChange(user, newEmail)).success).toBe(true);
    const token = mailedToken(newEmail);
    await db.update(users).set({ locale: "de-DE" }).where(eq(users.id, user.id));
    smtp.mockClear();
    expect((await confirm(token)).success).toBe(true);
    const [notice] = mailsTo(oldEmail);
    const { t } = verifyTranslation.scopedT("de-DE");
    expect(notice?.html).toContain(t("changedNotice.notYouTitle"));
    expect(notice?.html).toContain("mailto:");
    expect(notice?.html).toContain("te***@example-test.invalid");
    expect(notice?.html).not.toContain(newEmail);
    expect(notice?.replyTo).toBeTruthy();
    expect(notice?.leadId).toBeTruthy();
  }, 90_000);

  it("keeps sessions, billing links and tickets; voids a reset link of the old inbox", async () => {
    const oldEmail = address("keep-old");
    const newEmail = address("keep-new");
    const user = await signup(oldEmail);
    const stripeCustomerId = `cus_test_${crypto.randomUUID()}`;
    await db.update(users).set({ stripeCustomerId }).where(eq(users.id, user.id));
    const sessionToken = `test-${crypto.randomUUID()}`;
    await db.insert(sessions).values({
      userId: user.id,
      token: sessionToken,
      expiresAt: new Date(Date.now() + 3_600_000),
    });
    await db.insert(passwordResets).values({
      userId: user.id,
      token: `test-${crypto.randomUUID()}`,
      expiresAt: new Date(Date.now() + 3_600_000),
    });
    const [ticket] = await db
      .insert(contacts)
      .values({
        name: "Change Test",
        email: oldEmail,
        subject: ContactSubject.HELP_SUPPORT,
        category: ticketCategoryForSubject(ContactSubject.HELP_SUPPORT),
        message: "Ticket before the change",
        userId: user.id,
      })
      .returning({ id: contacts.id });
    if (!ticket) {
      return expect.fail("ticket missing");
    }
    try {
      expect((await requestChange(user, newEmail)).success).toBe(true);
      expect((await confirm(mailedToken(newEmail))).success).toBe(true);
      const kept = await db
        .select({ id: sessions.id })
        .from(sessions)
        .where(eq(sessions.token, sessionToken));
      expect(kept).toHaveLength(1);
      const [account] = await db
        .select({ stripeCustomerId: users.stripeCustomerId })
        .from(users)
        .where(eq(users.id, user.id));
      expect(account?.stripeCustomerId).toBe(stripeCustomerId);
      const [moved] = await db
        .select({ email: contacts.email })
        .from(contacts)
        .where(eq(contacts.id, ticket.id));
      expect(moved?.email).toBe(newEmail);
      expect(
        await db
          .select({ id: passwordResets.id })
          .from(passwordResets)
          .where(eq(passwordResets.userId, user.id)),
      ).toHaveLength(0);
    } finally {
      await db.delete(contacts).where(eq(contacts.id, ticket.id));
    }
  }, 90_000);

  it("a password change voids a pending address change", async () => {
    const oldEmail = address("void-old");
    const newEmail = address("void-new");
    const user = await signup(oldEmail);
    expect((await requestChange(user, newEmail)).success).toBe(true);
    const token = mailedToken(newEmail);
    const changed = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: passwordEndpoints.POST,
      data: {
        currentCredentials: { currentPassword: PASSWORD },
        newCredentials: { newPassword: "AnotherPass456", confirmPassword: "AnotherPass456" },
      },
      user,
    });
    expect(changed.success, JSON.stringify(changed)).toBe(true);
    expect((await confirm(token)).success).toBe(false);
    expect((await row(user.id)).email).toBe(oldEmail);
  }, 90_000);
});
