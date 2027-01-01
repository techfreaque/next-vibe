import { randomUUID } from "node:crypto";
import { render } from "@react-email/render";
import { eq, inArray } from "drizzle-orm";
import { chatThreads } from "next-vibe/agent/chat/db";
import { chatFavorites } from "next-vibe/agent/skills/favorites/db";
import { coreEnv } from "next-vibe/core/env";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { success } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { verifyPassword } from "next-vibe/identity/auth/password";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { leads, userLeadLinks } from "next-vibe/identity/lead/db";
import { createAnonymousLead } from "next-vibe/identity/lead/middleware-ops";
import { middleware } from "next-vibe/platforms/web/middleware";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { sessions } from "next-vibe/identity/session/db";
import { users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { deleteTestUser } from "next-vibe/tooling/testing/testing-suite/test-users";
import { NextRequest } from "next-vibe/ui/lib/request";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { getFreeTierCreditRatio } from "next-vibe/agent/models/models";

import { scopedTranslation as creditTranslation } from "@/credits/i18n";
import { scopedTranslation as publicCapTranslation } from "@/credits/public-cap/i18n";
import { PublicCapRepository } from "@/credits/public-cap/repository";
import { CreditRepository } from "@/credits/repository";
import { LEAD_ID_COOKIE_NAME } from "@/env/constants";
import { loadConversionContext } from "@/leads/growth/conversion-mail/context";
import {
  composeConversionSubject,
  ConversionAdminMail,
  ConversionKind,
} from "@/leads/growth/conversion-mail/conversion.email";
import { scopedTranslation as conversionTranslation } from "@/leads/growth/conversion-mail/i18n";
import { growthJourneys, growthVisits } from "@/leads/growth/db";
import { createTrackingContext } from "@/messenger/providers/email/smtp-client/components/tracking_context.email";
import { newsletterSubscriptions } from "@/newsletter/db";
import { referralCodes, userReferrals } from "@/referral/db";

import { LoginRepository } from "../login/repository";
import { scopedTranslation as loginTranslation } from "../login/i18n";
import { SignupBounceReason } from "./bounce-reason";
import { setSignupVerificationDeferredDomainsForTests } from "./verification-deferred";
import { recordSignupDeliveryReport } from "./bounces/repository";
import type { sendSignupChallenge } from "./confirmation-mail";
import { pendingSignups, signupMailAttempts } from "./db";
import type { SignupPatchRequestOutput, SignupPostRequestOutput } from "./definition";
import { signupDomainStatus, setMxResolverForTests } from "./disposable-mx";
import { suggestSignupEmail } from "./email-suggestion";
import { scopedTranslation } from "./i18n";
import { SignupRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const creditsT = creditTranslation.scopedT(defaultLocale).t;
const capT = publicCapTranslation.scopedT(defaultLocale).t;
// Free credits are exempt from the paid price ramp: 3 listed credits cost less.
const guestSpend = 3 * getFreeTierCreditRatio();
const leadIds: string[] = [];
const accountIds: string[] = [];
const refIds: string[] = [];
const addresses: string[] = [];
const password = "SignupPass103";
const address = () => `signup-${randomUUID()}@fixture.invalid`;
async function guest(): Promise<JWTPublicPayloadType> {
  const leadId = await createAnonymousLead({ userAgent: randomUUID() }, defaultLocale, logger);
  leadIds.push(leadId);
  return { isPublic: true, leadId, roles: [UserPermissionRole.PUBLIC] };
}

async function start(extra: Partial<SignupPostRequestOutput> = {}, originalLead?: JWTPublicPayloadType) {
  const user = originalLead ?? await guest();
  const email = address();
  addresses.push(email);
  const inbox: { code: string; token: string; email: string }[] = [];
  const deliver: typeof sendSignupChallenge = async (row, challenge) => {
    inbox.push({ ...challenge, email: row.email });
    return `<${randomUUID()}@fixture.invalid>`;
  };
  const started = await SignupRepository.registerUser(
    {
      email,
      password,
      confirmPassword: password,
      privateName: "Signup test",
      publicName: "Signup test",
      acceptTerms: true,
      subscribeToNewsletter: false,
      ...extra,
    },
    user,
    defaultLocale,
    logger,
    Platform.NEXT_API,
    t,
    undefined,
    deliver,
  );
  if (!started.success) return expect.fail(started.message);
  const pendingId = started.data.pendingId;
  const act = (data: SignupPatchRequestOutput, actor = user) =>
    SignupRepository.confirmation(
      { pendingId, ...data },
      actor,
      defaultLocale,
      logger,
      Platform.NEXT_API,
      t,
      undefined,
      deliver,
    );
  return { user, email, inbox, pendingId, act };
}

beforeAll(() => setMxResolverForTests(async () => ["mail.fixture.invalid"]));
afterAll(async () => {
  setMxResolverForTests(null);
  if (addresses.length)
    await db
      .delete(newsletterSubscriptions)
      .where(inArray(newsletterSubscriptions.email, addresses));
  for (const id of accountIds) await deleteTestUser(id);
  if (refIds.length) await db.delete(referralCodes).where(inArray(referralCodes.id, refIds));
  if (leadIds.length) await db.delete(leads).where(inArray(leads.id, leadIds));
});

describe("public name of a new account", () => {
  const signUp = async (publicName: string | undefined, privateName = "Same Private") => {
    const { inbox, act, email } = await start({ publicName, privateName });
    return {
      email,
      confirm: async () => {
        const confirmed = await act({ code: inbox[0].code });
        expect(confirmed.success, JSON.stringify(confirmed)).toBe(true);
        const [account] = await db
          .select({ id: users.id, publicName: users.publicName, privateName: users.privateName })
          .from(users)
          .where(eq(users.email, email));
        accountIds.push(account.id);
        return account;
      },
    };
  };

  it("keeps a free name, numbers a taken one and never refuses", async () => {
    const wanted = `Näme ${randomUUID().slice(0, 8)}`;
    const first = await (await signUp(wanted)).confirm();
    expect(first.publicName).toBe(wanted);
    const second = await (await signUp(`  ${wanted.toUpperCase().replace(" ", "  ")} `)).confirm();
    expect(second.publicName).toMatch(new RegExp(`^${wanted} \\d{2,}$`, "i"));
    expect(second.privateName).toBe(first.privateName);
  });

  it("makes a neutral name for an empty field, never from the private name", async () => {
    for (const publicName of ["", undefined]) {
      const account = await (await signUp(publicName)).confirm();
      expect(account.publicName).toMatch(/^user_\d{5,}$/);
    }
  });

  it("gives every account its own name when several confirm at the same moment", async () => {
    const wanted = `race${randomUUID().slice(0, 8)}`;
    const people = await Promise.all(Array.from({ length: 5 }, () => signUp(wanted)));
    const names = (await Promise.all(people.map(({ confirm }) => confirm()))).map(({ publicName }) => publicName);
    expect(new Set(names).size).toBe(people.length);
    expect(names).toContain(wanted);
  });
});

describe("pending signup", () => {
  it("keeps the code just sent when the same browser submits again", async () => {
    const { user, email, inbox, pendingId, act } = await start();
    const again = await SignupRepository.registerUser(
      {
        email,
        password: "SignupPass104",
        confirmPassword: "SignupPass104",
        privateName: "Signup retry",
        publicName: "Signup retry",
        acceptTerms: true,
        subscribeToNewsletter: false,
      },
      user,
      defaultLocale,
      logger,
      Platform.NEXT_API,
      t,
      undefined,
      async () => expect.fail("a resubmit within the cooldown must not send"),
    );
    expect(again.success && again.data.pendingId).toBe(pendingId);
    expect(inbox).toHaveLength(1);
    const [row] = await db.select().from(pendingSignups).where(eq(pendingSignups.id, pendingId));
    expect(row.privateName).toBe("Signup retry");
    expect(await verifyPassword("SignupPass104", row.passwordHash)).toBe(true);
    const confirmed = await act({ code: inbox[0].code });
    expect(confirmed.success).toBe(true);
    const [account] = await db.select().from(users).where(eq(users.email, email));
    accountIds.push(account.id);
  });

  it("carries the original lead through correction and cross-browser confirmation", async () => {
    const admin = await resolveTestAdminUser();
    const [ref] = await db
      .insert(referralCodes)
      .values({ ownerUserId: admin.id, code: randomUUID() })
      .returning();
    refIds.push(ref.id);
    const supportedSkillId = randomUUID();
    const landing = new NextRequest(
      new URL(
        `/${defaultLocale}/story?utm_source=outreach&utm_content=x&secret=drop-me`,
        coreEnv.NEXT_PUBLIC_APP_URL,
      ),
      {
        headers: {
          accept: "text/html",
          referer: "https://www.google.com/search?q=drop-me",
          "sec-fetch-dest": "document",
          "user-agent": `Mozilla/5.0 (X11; Linux x86_64) Chrome/133.0.0.0 ${randomUUID()}`,
        },
      },
    );
    const landingResponse = await middleware(landing, {
      defaultLocale,
      allowMixedLocales: true,
      supportedLocales: [defaultLocale],
    });
    const leadCookie = landingResponse.cookies.get(LEAD_ID_COOKIE_NAME);
    if (!leadCookie) {
      return expect.fail("Expected a guest lead cookie on the tagged landing");
    }
    const browserLead: JWTPublicPayloadType = {
      isPublic: true,
      leadId: leadCookie.value,
      roles: [UserPermissionRole.PUBLIC],
    };
    leadIds.push(browserLead.leadId);

    const { user, email, pendingId, inbox, act } = await start(
      {
        referralCode: ref.code,
        subscribeToNewsletter: true,
        supportedSkillId,
        localFavorites: [
          { skillId: "4chan", customVariantName: "My setup" },
          { skillId: "hermes", customVariantName: "My companion" },
        ],
        callbackUrl: "/en-US/threads",
      },
      browserLead,
    );
    const other = await guest();
    expect(await db.select().from(users).where(eq(users.email, email))).toHaveLength(0);
    const [row] = await db.select().from(pendingSignups).where(eq(pendingSignups.id, pendingId));
    expect(await verifyPassword(password, row.passwordHash)).toBe(true);
    expect(row.codeHash).not.toBe(inbox[0].code);
    expect(row.tokenHash).not.toBe(inbox[0].token);
    expect(
      await db
        .select()
        .from(newsletterSubscriptions)
        .where(eq(newsletterSubscriptions.email, email)),
    ).toHaveLength(0);
    const before = await CreditRepository.getBalance(user, logger, creditsT, defaultLocale);
    expect(before.success && before.data.free).toBe(20);
    // Exercise the fixture's wallet carryover independently of today's shared
    // free-tier usage. Only the disposable lead's real wallet is debited.
    const gate = vi.spyOn(PublicCapRepository, "gate").mockResolvedValue(
      success({ remaining: 3, limitMessage: capT("repository.capUnavailable") }),
    );
    const meter = vi.spyOn(PublicCapRepository, "incrementSpend").mockResolvedValue(undefined);
    try {
      const spent = await CreditRepository.deductCreditsForFeature(user, 3, "signup-fixture", logger, creditsT, defaultLocale);
      expect(spent.success).toBe(true);
    } finally {
      gate.mockRestore();
      meter.mockRestore();
    }
    const [thread] = await db
      .insert(chatThreads)
      .values({
        title: "Original thread",
        rootFolderId: DefaultFolderId.PUBLIC,
        leadId: user.leadId,
      })
      .returning();
    expect((await act({ resend: true })).success).toBe(false);
    const corrected = address();
    addresses.push(corrected);
    expect((await act({ newEmail: corrected }, other)).success).toBe(false);
    expect((await act({ newEmail: corrected })).success).toBe(true);
    expect(inbox.map((mail) => mail.email)).toEqual([email, corrected]);
    // The first email's code and link stop working after the correction; the
    // answer points at the newest email instead of "invalid or expired".
    const oldCode = await act({ code: inbox[0].code });
    expect(!oldCode.success && oldCode.message).toBe(t("confirmation.wrongCode"));
    const oldLink = await act({ token: inbox[0].token });
    expect(!oldLink.success && oldLink.message).toBe(t("confirmation.staleLink"));
    expect((await act({ token: inbox[0].token }, other)).success).toBe(false);
    const confirmed = await act({ token: inbox[1].token }, other);
    expect(confirmed.success && confirmed.data.redirectTo).toBe("/en-US/threads");
    const [account] = await db.select().from(users).where(eq(users.email, corrected));
    accountIds.push(account.id);
    const warn = vi.spyOn(logger, "warn");
    try {
      const staleStatus = await act({});
      expect(!staleStatus.success && staleStatus.message).toBe(
        t("confirmation.alreadyConfirmed"),
      );
      const usedLink = await act({ token: inbox[1].token });
      expect(!usedLink.success && usedLink.message).toBe(
        t("confirmation.alreadyConfirmed"),
      );
      expect(warn).toHaveBeenCalledWith(
        "Signup confirmation has no pending signup for this lead",
        expect.objectContaining({
          lastPendingEvent: "events.confirmed",
          pendingEventLookupFailed: false,
          pendingLookup: "missing-pending-row",
        }),
      );
    } finally {
      warn.mockRestore();
    }
    expect(account.emailVerified).toBe(true);
    expect(await db.select({ id: sessions.id }).from(sessions).where(eq(sessions.userId, account.id))).toHaveLength(1);
    expect((await db.select({ skill: leads.skillId }).from(leads).where(eq(leads.id, user.leadId)))[0].skill).toBe(supportedSkillId);
    expect(await verifyPassword(password, account.password)).toBe(true);
    expect(
      (await db.select().from(userLeadLinks).where(eq(userLeadLinks.userId, account.id))).map(
        (link) => link.leadId,
      ),
    ).toEqual([user.leadId]);
    expect(
      (await db.select().from(chatThreads).where(eq(chatThreads.id, thread.id)))[0].userId,
    ).toBe(account.id);
    expect(
      (await db.select().from(userReferrals).where(eq(userReferrals.referredUserId, account.id)))[0]
        .referralCodeId,
    ).toBe(ref.id);
    const conversion = await loadConversionContext(
      { kind: ConversionKind.PACK, userId: account.id },
      logger,
      defaultLocale,
    );
    if (!conversion) {
      return expect.fail("Expected signup mail context");
    }
    expect(conversion.sourceShort).toBe("outreach");
    expect(conversion.landingPath).toBe(`/${defaultLocale}/story`);
    expect(conversion.referrerUrl).toBe("https://google.com/");
    expect(conversion.timeline).toContain("first visit");
    const { t: mailT } = conversionTranslation.scopedT(defaultLocale);
    expect(composeConversionSubject(conversion, mailT)).toContain("outreach");
    const mail = await render(
      ConversionAdminMail({
        props: conversion,
        t: mailT,
        locale: defaultLocale,
        recipientEmail: "ops@fixture.invalid",
        tracking: createTrackingContext(defaultLocale),
      }),
    );
    expect(mail).toContain("google.com");
    expect(mail).not.toContain("drop-me");
    const [journey] = await db
      .select()
      .from(growthJourneys)
      .where(eq(growthJourneys.userId, account.id));
    expect(journey?.leadId).toBe(leadCookie.value);
    expect(journey?.firstSource).toBe("outreach");
    expect(journey?.firstContent).toBe("x");
    expect(journey?.firstReferrerHost).toBe("google.com");
    expect(journey?.firstReferrerUrl).toBeNull();
    const visits = await db
      .select()
      .from(growthVisits)
      .where(eq(growthVisits.leadId, leadCookie.value));
    expect(visits).toHaveLength(1);
    expect(visits[0]).toMatchObject({
      source: "outreach",
      content: "x",
      referrerHost: "google.com",
      landingPath: `/${defaultLocale}/story`,
      visitedAt: journey?.firstTouchAt,
    });
    const favorites = await db
      .select()
      .from(chatFavorites)
      .where(eq(chatFavorites.userId, account.id));
    expect(favorites.some((f) => f.skillId === "4chan" && f.customVariantName === "My setup")).toBe(
      true,
    );
    expect(favorites.some((f) => f.skillId === "hermes" && f.customVariantName === "My companion")).toBe(true);
    const accountUser = {
      isPublic: false as const,
      id: account.id,
      leadId: user.leadId,
      roles: [UserPermissionRole.CUSTOMER],
    };
    // The signup code confirmed the ticked newsletter too
    const after = await CreditRepository.getBalance(accountUser, logger, creditsT, defaultLocale);
    expect(after.success && after.data.free).toBeCloseTo(90 - guestSpend, 5);
    const [subscription] = await db
      .select()
      .from(newsletterSubscriptions)
      .where(eq(newsletterSubscriptions.email, account.email));
    expect(subscription?.confirmedAt).toBeInstanceOf(Date);
    expect((await act({ token: inbox[1].token })).success).toBe(false);
  }, 60000);

  it("offers pending login recovery only for the correct password and reports a bounced address", async () => {
    const { user, email, pendingId, act } = await start();
    const loginT = loginTranslation.scopedT(defaultLocale).t;
    const login = (attempt: string, resendPending = false) =>
      LoginRepository.login(
        { email, password: attempt, rememberMe: false, resendPending },
        user,
        defaultLocale,
        undefined,
        logger,
        Platform.NEXT_API,
        loginT,
      );
    const wrong = await login("WrongPassword032");
    expect(!wrong.success && wrong.message).toBe(loginT("errors.invalid_credentials"));
    const valid = await login(password);
    expect(!valid.success && valid.message).toBe(loginT("errors.pendingEmail"));
    const resend = await login(password, true);
    expect(!resend.success && resend.message).toBe(t("confirmation.cooldown"));
    const [row] = await db.select().from(pendingSignups).where(eq(pendingSignups.id, pendingId));
    expect(row.messageId).toBeTruthy();
    const report = (messageId: string | undefined, recipient: string, sentAt?: Date) =>
      recordSignupDeliveryReport(
        {
          failures: [{ recipient, reason: SignupBounceReason.POLICY }],
          messageId,
          sentAt,
          sender: "hi@unbottled.ai",
          subject: t("confirmation.link"),
        },
        new Date(),
        "hi@unbottled.ai",
      );
    expect(await report("<old@fixture.invalid>", email, row.sentAt)).toBe(0);
    expect(await report(row.messageId ?? undefined, address())).toBe(0);
    expect(await report(undefined, email)).toBe(0);
    expect(await report(undefined, email, new Date(row.sentAt.getTime() - 60_000))).toBe(0);
    const untouched = await act({});
    expect(untouched.success && untouched.data.bounced).toBe(false);
    expect(await report(row.messageId ?? undefined, email)).toBe(1);
    expect(await report(row.messageId ?? undefined, email)).toBe(0);
    const status = await act({});
    expect(status.success && status.data.bounced).toBe(true);
    expect(status.success && status.data.message).toBe(t("confirmation.bouncePolicy"));
    const newEmail = address();
    const corrected = await act({ newEmail });
    expect(corrected.success && corrected.data.bounced).toBe(false);
    expect(await report(row.messageId ?? undefined, email)).toBe(0);
    const [rotated] = await db.select().from(pendingSignups).where(eq(pendingSignups.id, pendingId));
    expect(await report(undefined, newEmail, rotated.sentAt)).toBe(1);
  });

  it("allows one resend after cooldown and limits corrections to five emails per hour", async () => {
    const { act, email, inbox } = await start();
    await db
      .update(signupMailAttempts)
      .set({ sentAt: new Date(Date.now() - 65_000) })
      .where(eq(signupMailAttempts.scope, `email:${email}`));
    const concurrent = await Promise.all([act({ resend: true }), act({ resend: true })]);
    expect(concurrent.filter((result) => result.success)).toHaveLength(1);
    for (let i = 0; i < 3; i++) expect((await act({ newEmail: address() })).success).toBe(true);
    const refused = await act({ newEmail: address() });
    expect(!refused.success && refused.message).toBe(t("confirmation.cooldown"));
    expect(inbox).toHaveLength(5);
  });

  it("retires an abandoned address when the same visitor starts the form again", async () => {
    const first = await start();
    const second = await start({}, first.user);
    expect(second.pendingId).not.toBe(first.pendingId);
    expect((await first.act({ token: first.inbox[0].token })).success).toBe(false);
    expect((await first.act({ code: first.inbox[0].code })).success).toBe(false);
    expect((await second.act({})).success).toBe(true);
  });

  it("expires both proofs and limits wrong code attempts", async () => {
    const { act, pendingId, inbox } = await start();
    const wrong = inbox[0].code === "000000" ? "111111" : "000000";
    for (let i = 0; i < 5; i++) expect((await act({ code: wrong })).success).toBe(false);
    expect((await act({ code: inbox[0].code })).success).toBe(false);
    await db
      .update(pendingSignups)
      .set({ attempts: 0, expiresAt: new Date(Date.now() - 1000) })
      .where(eq(pendingSignups.id, pendingId));
    expect((await act({ code: inbox[0].code })).success).toBe(false);
    expect((await act({ token: inbox[0].token })).success).toBe(false);
  });

  it("confirms a code once and grants the account tier without a newsletter opt-in", async () => {
    const { act, email, user, inbox } = await start();
    const attempts = await Promise.all([
      act({ code: inbox[0].code }),
      act({ code: inbox[0].code }),
    ]);
    expect(attempts.filter((result) => result.success)).toHaveLength(1);
    const [account] = await db.select().from(users).where(eq(users.email, email));
    accountIds.push(account.id);
    const balance = await CreditRepository.getBalance(
      {
        isPublic: false,
        id: account.id,
        leadId: user.leadId,
        roles: [UserPermissionRole.CUSTOMER],
      },
      logger,
      creditsT,
      defaultLocale,
    );
    expect(balance.success && balance.data.free).toBe(40);
  }, 60000);

  // The deferral is an incident switch (SIGNUP_EMAIL_VERIFICATION_DEFERRED_DOMAINS,
  // read once at boot), so the tests set their own list instead of relying on
  // the instance's .env. Since 2026-12-13 a deferred address is created and
  // signed in by the registration call itself (no code, no status poll).
  async function startMicrosoftSignup(): Promise<{
    email: string;
    started: Awaited<ReturnType<typeof SignupRepository.registerUser>>;
    status: Awaited<ReturnType<typeof SignupRepository.confirmation>>;
  }> {
    const user = await guest();
    const email = `signup-${randomUUID()}@outlook.com`;
    addresses.push(email);
    const deliver: typeof sendSignupChallenge = async () => `<${randomUUID()}@fixture.invalid>`;
    const started = await SignupRepository.registerUser(
      { email, password, confirmPassword: password, privateName: "Signup test", publicName: "Signup test", acceptTerms: true, subscribeToNewsletter: false },
      user, defaultLocale, logger, Platform.NEXT_API, t, undefined, deliver,
    );
    if (!started.success) {
      throw new Error(started.message);
    }
    const status = await SignupRepository.confirmation(
      { pendingId: started.data.pendingId, includeConfirmedStatus: true },
      user, defaultLocale, logger, Platform.NEXT_API, t, undefined, deliver,
    );
    return { email, started, status };
  }

  it("creates and signs in a Microsoft address at registration while its domain is deferred", async () => {
    const { act } = await start();
    setSignupVerificationDeferredDomainsForTests(["outlook.com"]);
    try {
      const { email, started, status } = await startMicrosoftSignup();
      expect(started.success && started.data.redirectTo).toBeTruthy();
      const [account] = await db.select().from(users).where(eq(users.email, email));
      expect(account).toBeDefined();
      accountIds.push(account.id);
      expect(status.success && status.data.alreadyConfirmed).toBe(true);
      // A non-Microsoft address still needs its code.
      const other = await act({ includeConfirmedStatus: true });
      expect(other.success && other.data.redirectTo).toBeFalsy();
    } finally {
      setSignupVerificationDeferredDomainsForTests(null);
    }
  }, 60000);

  it("recovers a resent deferred signup for the same lead and password, and refuses wrong password or other lead", async () => {
    setSignupVerificationDeferredDomainsForTests(["outlook.com"]);
    try {
      const user = await guest();
      const otherUser = await guest();
      const email = `resend-${randomUUID()}@outlook.com`;
      addresses.push(email);
      const pw = "SecurePassword123!";
      const base: SignupPostRequestOutput = {
        privateName: "Sam",
        publicName: "Sam",
        email,
        password: pw,
        confirmPassword: pw,
        acceptTerms: true,
        subscribeToNewsletter: false,
      };
      const first = await SignupRepository.registerUser(
        base,
        user,
        defaultLocale,
        logger,
        Platform.NEXT_API,
        t,
        undefined,
        async () => {
          throw new Error("deferred signup must not send confirmation mail");
        },
        async () => "ok",
      );
      expect(first.success && first.data.redirectTo).toBeTruthy();
      const [account] = await db
        .select()
        .from(users)
        .where(eq(users.email, email));
      expect(account).toBeDefined();
      accountIds.push(account.id);

      // Resent by the same lead with the same password (e.g. after hidden-tab
      // transport loss): succeeds and re-issues the session.
      const resent = await SignupRepository.registerUser(
        base,
        user,
        defaultLocale,
        logger,
        Platform.NEXT_API,
        t,
        undefined,
        undefined,
        async () => "ok",
      );
      expect(resent.success && resent.data.redirectTo).toBeTruthy();

      // Wrong password on the same lead is refused.
      const wrongPassword = await SignupRepository.registerUser(
        {
          ...base,
          password: "OtherPassword123!",
          confirmPassword: "OtherPassword123!",
        },
        user,
        defaultLocale,
        logger,
        Platform.NEXT_API,
        t,
        undefined,
        undefined,
        async () => "ok",
      );
      expect(wrongPassword.success).toBe(false);

      // Different lead with the same password is refused.
      const wrongLead = await SignupRepository.registerUser(
        base,
        otherUser,
        defaultLocale,
        logger,
        Platform.NEXT_API,
        t,
        undefined,
        undefined,
        async () => "ok",
      );
      expect(wrongLead.success).toBe(false);
    } finally {
      setSignupVerificationDeferredDomainsForTests(null);
    }
  }, 60000);

  it("keeps the code for a Microsoft address when no domain is deferred", async () => {
    setSignupVerificationDeferredDomainsForTests([]);
    try {
      const { email, started, status } = await startMicrosoftSignup();
      expect(started.success && started.data.redirectTo).toBeFalsy();
      expect(status.success && status.data.redirectTo).toBeFalsy();
      const [account] = await db.select().from(users).where(eq(users.email, email));
      expect(account).toBeUndefined();
    } finally {
      setSignupVerificationDeferredDomainsForTests(null);
    }
  }, 60000);
});

describe("signup email checks", () => {
  it("suggests a correction without modifying the local part", () => {
    expect(suggestSignupEmail("Sam+tag@gmial.com")).toBe("Sam+tag@gmail.com");
    expect(suggestSignupEmail("Sam@gmil.com")).toBe("Sam@gmail.com");
    expect(suggestSignupEmail("Sam@outlook.con")).toBe("Sam@outlook.com");
    expect(suggestSignupEmail("Sam@gmal.cmo")).toBe("Sam@gmail.com");
    expect(suggestSignupEmail("Sam@gmail.co")).toBe("Sam@gmail.com");
    expect(suggestSignupEmail("Sam@hotmail.comm")).toBe("Sam@hotmail.com");
    expect(suggestSignupEmail("Sam@yahoo.co.uk")).toBeNull();
    expect(suggestSignupEmail("Sam@company.co")).toBeNull();
    expect(suggestSignupEmail("Sam@ordinary.com")).toBeNull();
  });
  it("accepts MX, rejects null MX and domains without MX (address-only parked or typo domains), and fails open on DNS timeouts", async () => {
    const report = vi.fn();
    setMxResolverForTests(async () => ["."]);
    expect(await signupDomainStatus("fixture.invalid", undefined, report)).toBe("undeliverable");
    expect(report).toHaveBeenLastCalledWith("null-mx");
    setMxResolverForTests(async () => []);
    expect(await signupDomainStatus("fixture.invalid", async () => true, report)).toBe("undeliverable");
    expect(report).toHaveBeenLastCalledWith("no-mx");
    expect(await signupDomainStatus("fixture.invalid", async () => false, report)).toBe("undeliverable");
    expect(report).toHaveBeenLastCalledWith("no-mx-or-address");
    setMxResolverForTests(async () => new Promise<string[]>(() => undefined));
    expect(await signupDomainStatus("fixture.invalid", undefined, report)).toBe("ok");
    expect(report).toHaveBeenCalledTimes(3);
  });
});
