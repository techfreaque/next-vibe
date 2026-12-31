import { confirmedTestSignup } from "next-vibe/tooling/testing/testing-suite/confirmed-signup";
/** Confirmed signup and subsequent newsletter consent on the same account. */

import { render } from "@react-email/render";
import { eq, inArray } from "drizzle-orm";
import { type CountryLanguage, defaultLocale } from "next-vibe/core/i18n/core/config";
import { getLanguageAndCountryFromLocale } from "next-vibe/core/i18n/core/language-utils";
import { db } from "next-vibe/database";
import type { JwtPayloadType, JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { leads } from "next-vibe/identity/lead/db";
import { LeadSource, LeadStatus } from "next-vibe/identity/lead/enum";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";
import { EmailSendingRepository } from "@/messenger/providers/email/smtp-client/email-sending/repository";
import newsletterConfirmEndpoints from "@/newsletter/confirm/definition";
import { NewsletterConfirmRepository } from "@/newsletter/confirm/repository";
import creditBonusEndpoints from "@/newsletter/credit-bonus/definition";
import { NewsletterCreditOffer } from "@/newsletter/credit-bonus/enum";
import { newsletterSubscriptions } from "@/newsletter/db";
import { NewsletterSubscriptionStatus } from "@/newsletter/enum";
import { FREE_CREDIT_ALLOWANCE } from "@/products/constants";
import userDeleteDefinitions from "@/users/user/[id]/definition";

import verifyEmailEndpoints from "../verify-email/definition";
import { createVerificationToken } from "../verify-email/token";
import { resolveSignupWelcomeEmail } from "./email";
import { scopedTranslation as signupScopedTranslation } from "./i18n";
import { setSignupVerificationDeferredDomainsForTests } from "./verification-deferred";

const logger = createEndpointLogger(false, defaultLocale);
const creditsT = creditsScopedTranslation.scopedT(defaultLocale).t;
const userBase = FREE_CREDIT_ALLOWANCE.guest + FREE_CREDIT_ALLOWANCE.signedIn;
const createdLeadIds: string[] = [];
const createdUserIds: string[] = [];
const createdEmails: string[] = [];
let admin: JwtPrivatePayloadType;

function uniqueEmail(tag: string, domain: string): string {
  return `signup-nl-${tag}-${Date.now()}-${Math.floor(Math.random() * 1e6)}@${domain}`;
}

async function createGuestLead(): Promise<string> {
  const { language, country } = getLanguageAndCountryFromLocale(defaultLocale);
  const [lead] = await db
    .insert(leads)
    .values({
      businessName: "",
      status: LeadStatus.WEBSITE_USER,
      source: LeadSource.WEBSITE,
      country,
      language,
    })
    .returning({ id: leads.id });
  createdLeadIds.push(lead.id);
  return lead.id;
}

/** Sign up through the endpoint; returns the account JWT (signup lead). */
async function signup(
  tag: string,
  subscribeToNewsletter: boolean,
  {
    via,
    callbackUrl,
    domain = "example-test.invalid",
  }: { via?: "code" | "link"; callbackUrl?: string; domain?: string } = {},
): Promise<{ user: JwtPrivatePayloadType; email: string }> {
  const leadId = await createGuestLead();
  const email = uniqueEmail(tag, domain);
  createdEmails.push(email);
  const res = await confirmedTestSignup(
    {
      privateName: "Newsletter Optin",
      publicName: "NewsletterOptin",
      email,
      password: "SecurePass123",
      confirmPassword: "SecurePass123",
      acceptTerms: true,
      subscribeToNewsletter,
      callbackUrl,
    },
    { isPublic: true, leadId, roles: [UserPermissionRole.PUBLIC] },
    via,
  );
  expect(res.success, JSON.stringify(res)).toBe(true);
  const [row] = await db
    .select({ id: users.id, marketingConsent: users.marketingConsent })
    .from(users)
    .where(eq(users.email, email));
  expect(row).toBeDefined();
  createdUserIds.push(row.id);
  expect(row.marketingConsent).toBe(subscribeToNewsletter);
  return {
    email,
    user: {
      id: row.id,
      leadId,
      isPublic: false,
      roles: [UserPermissionRole.CUSTOMER],
    },
  };
}

async function subscriptionsFor(
  email: string,
): Promise<Array<typeof newsletterSubscriptions.$inferSelect>> {
  return db.select().from(newsletterSubscriptions).where(eq(newsletterSubscriptions.email, email));
}

async function getOffer(user: JwtPayloadType): Promise<string | undefined> {
  const res = await sendTestRequest({
    endpoint: creditBonusEndpoints.GET,
    user,
    toolExecutionContext: undefined,
  });
  expect(res.success, JSON.stringify(res)).toBe(true);
  return res.success ? res.data.offer : undefined;
}

async function freeBalance(user: JwtPayloadType): Promise<number> {
  const res = await CreditRepository.getBalance(user, logger, creditsT, defaultLocale);
  return res.success ? res.data.free : -1;
}

async function confirmNewsletter(token: string): Promise<void> {
  const res = await sendTestRequest({
    toolExecutionContext: undefined,
    endpoint: newsletterConfirmEndpoints.POST,
    data: { token },
    user: admin,
  });
  expect(res.success, JSON.stringify(res)).toBe(true);
}

async function verify(token: string, leadId: string): Promise<void> {
  const res = await sendTestRequest({
    toolExecutionContext: undefined,
    endpoint: verifyEmailEndpoints.POST,
    data: { token },
    user: { isPublic: true, leadId, roles: [UserPermissionRole.PUBLIC] },
  });
  expect(res.success, JSON.stringify(res)).toBe(true);
}

beforeAll(async () => {
  admin = await resolveTestAdminUser();
});

afterAll(async () => {
  if (createdEmails.length > 0) {
    await db
      .delete(newsletterSubscriptions)
      .where(inArray(newsletterSubscriptions.email, createdEmails));
  }
  for (const id of createdUserIds) {
    await sendTestRequest({
      endpoint: userDeleteDefinitions.DELETE,
      urlPathParams: { id },
      user: admin,
      toolExecutionContext: undefined,
    });
  }
  if (createdLeadIds.length > 0) {
    await db.delete(leads).where(inArray(leads.id, createdLeadIds));
  }
});

/** Every way into an account ends in finishSignup; there is no other sign-in. */
describe("box and confirmed address give newsletter and bonus, no newsletter mail", () => {
  const lineOf = (locale: CountryLanguage): string =>
    signupScopedTranslation
      .scopedT(locale)
      .t("email.newsletter.joinedWithBonus", {
        newsletterBonus: FREE_CREDIT_ALLOWANCE.newsletterBonus,
      });

  async function expectJoined(
    user: JwtPrivatePayloadType,
    email: string,
    send: { mock: { calls: Parameters<typeof EmailSendingRepository.sendEmail>[] } },
  ): Promise<void> {
    const [sub] = await subscriptionsFor(email);
    expect(sub?.status).toBe(NewsletterSubscriptionStatus.SUBSCRIBED);
    expect(sub?.confirmedAt).toBeInstanceOf(Date);
    expect(await getOffer(user)).toBe(NewsletterCreditOffer.ACTIVE);
    expect(await freeBalance(user)).toBe(
      userBase + FREE_CREDIT_ALLOWANCE.newsletterBonus,
    );
    expect(send.mock.calls.filter(([mail]) => mail.toEmail === email)).toHaveLength(0);
  }

  it.each([
    ["code", "code", undefined],
    ["link in the code mail", "link", undefined],
    ["code, started from a chat", "code", "/threads/private/new?model=uncensored-lm"],
  ] as const)("%s", async (tag, via, callbackUrl) => {
    const send = vi.spyOn(EmailSendingRepository, "sendEmail");
    try {
      const { user, email } = await signup("path", true, { via, callbackUrl });
      await expectJoined(user, email, send);
      const mail = await resolveSignupWelcomeEmail(
        { address: email, redirectTo: "/" },
        defaultLocale,
        logger,
      );
      expect(mail.success && "jsx" in mail.data, tag).toBe(true);
      if (mail.success && "jsx" in mail.data) {
        const html = await render(mail.data.jsx);
        expect(html).toContain(lineOf(defaultLocale));
        expect(html).toContain("/story/newsletter/unsubscribe/");
        expect(html).not.toContain("/newsletter/confirm/");
      }
    } finally {
      send.mockRestore();
    }
  }, 60_000);

  it("deferred delivery: joined once the address is confirmed", async () => {
    const send = vi.spyOn(EmailSendingRepository, "sendEmail");
    setSignupVerificationDeferredDomainsForTests(["outlook.com"]);
    try {
      const { user, email } = await signup("deferred", true, {
        domain: "outlook.com",
      });
      expect((await subscriptionsFor(email))[0]?.confirmedAt).toBeNull();
      setSignupVerificationDeferredDomainsForTests([]);
      await verify(createVerificationToken(user.id, email) ?? "", user.leadId);
      await expectJoined(user, email, send);
    } finally {
      setSignupVerificationDeferredDomainsForTests(null);
      send.mockRestore();
    }
  }, 60_000);

  it("the account mail says nothing about a newsletter nobody ticked", async () => {
    const { email } = await signup("silent", false);
    const mail = await resolveSignupWelcomeEmail(
      { address: email, redirectTo: "/" },
      defaultLocale,
      logger,
    );
    expect(mail.success && "jsx" in mail.data).toBe(true);
    if (mail.success && "jsx" in mail.data) {
      expect(await render(mail.data.jsx)).not.toContain("/newsletter/unsubscribe/");
    }
  }, 60_000);
});

describe("signup newsletter opt-in", () => {
  it("unticked: no subscription, offer stays AVAILABLE", async () => {
    const { user, email } = await signup("off", false);
    expect(await subscriptionsFor(email)).toHaveLength(0);
    expect(await NewsletterConfirmRepository.hasPendingForAccount(user.id, email)).toBe(false);
    expect(await getOffer(user)).toBe(NewsletterCreditOffer.AVAILABLE);
  }, 60_000);

  it("ticked: the signup code confirms the newsletter too and the bonus is there once", async () => {
    const { user, email } = await signup("on", true);
    const [sub] = await subscriptionsFor(email);
    expect(sub?.userId).toBe(user.id);
    expect(sub?.status).toBe(NewsletterSubscriptionStatus.SUBSCRIBED);
    expect(sub?.marketingConsent).toBe(true);
    expect(sub?.confirmedAt).toBeInstanceOf(Date);
    expect(await getOffer(user)).toBe(NewsletterCreditOffer.ACTIVE);
    expect(await freeBalance(user)).toBe(userBase + FREE_CREDIT_ALLOWANCE.newsletterBonus);

    // A click on the subscription's own link changes nothing; the bonus is not stacked
    await confirmNewsletter(sub?.confirmationToken ?? "");
    expect(await freeBalance(user)).toBe(userBase + FREE_CREDIT_ALLOWANCE.newsletterBonus);

    // Unsubscribed after having the bonus: never offered again
    await db
      .update(newsletterSubscriptions)
      .set({ status: NewsletterSubscriptionStatus.UNSUBSCRIBED })
      .where(eq(newsletterSubscriptions.email, email));
    expect(await getOffer(user)).toBe(NewsletterCreditOffer.NOT_ELIGIBLE);
  }, 60_000);

  it("a verification link issued before the subscription never confirms it", async () => {
    const { user, email } = await signup("late", false);
    const oldToken = createVerificationToken(user.id, email, Date.now() - 60_000) ?? "";
    // While the address is unconfirmed the newsletter waits for its own link
    await db.update(users).set({ emailVerified: false }).where(eq(users.id, user.id));
    const claimed = await sendTestRequest({
      endpoint: creditBonusEndpoints.POST,
      user,
      toolExecutionContext: undefined,
    });
    expect(claimed.success, JSON.stringify(claimed)).toBe(true);
    expect(await getOffer(user)).toBe(NewsletterCreditOffer.PENDING_CONFIRMATION);
    await db.update(users).set({ emailVerified: true }).where(eq(users.id, user.id));

    await verify(oldToken, user.leadId);
    const [sub] = await subscriptionsFor(email);
    expect(sub?.confirmedAt).toBeNull();
    // The address is confirmed now, so one tap is enough
    expect(await getOffer(user)).toBe(NewsletterCreditOffer.AVAILABLE);
  }, 60_000);
});
