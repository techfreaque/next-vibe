/**
 * Links in mails that are already in people's inboxes, written out as they
 * were sent (with the visitor id): they still unsubscribe the address and lead
 * to their page, and make nobody that visitor. Each case runs for an id that
 * still exists and for one that was replaced since.
 * Requires the dev DB; *.invalid addresses only, no mail is sent.
 */

import { createHmac } from "node:crypto";

import { afterAll, beforeAll, beforeEach, expect, it, mock } from "bun:test";
import { eq, inArray } from "drizzle-orm";
import { NextRequest } from "next-vibe/ui/lib/request";

import { AUTH_TOKEN_COOKIE_NAME, LEAD_ID_COOKIE_NAME } from "@/env/constants";
import { signRedirectUrl } from "@/leads/tracking/redirect-signature";
import { newsletterSubscriptions } from "@/newsletter/db";
import { NewsletterSubscriptionStatus } from "@/newsletter/enum";
import unsubscribeEndpoints from "@/newsletter/unsubscribe/definition";

import { coreEnv } from "next-vibe/core/env";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { getLanguageAndCountryFromLocale } from "next-vibe/core/i18n/core/language-utils";
import { db } from "next-vibe/database";
import { identityEnv } from "next-vibe/identity/env";
import { leads } from "next-vibe/identity/lead/db";
import { LeadSource, LeadStatus } from "next-vibe/identity/lead/enum";
import { ROTATED_FROM_METADATA_KEY } from "next-vibe/identity/lead/rotated-lead";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import { middleware } from "next-vibe/platforms/web/middleware";

const jar = new Map<string, { value: string }>();
const browser = {
  "accept-language": "en-US,en;q=0.9",
  "user-agent": `Mozilla/5.0 (X11; Linux x86_64) Firefox/140.0 ${crypto.randomUUID()}`,
  "x-forwarded-for": "198.51.100.232",
  "sec-fetch-mode": "navigate",
  "sec-fetch-dest": "document",
};
const redirects: string[] = [];
void mock.module("next-vibe/ui/lib/headers", () => ({
  headers: async (): Promise<Headers> => new Headers(browser),
  cookies: async (): Promise<typeof jar> => jar,
  getPathname: async (): Promise<string> => `/${defaultLocale}`,
}));
void mock.module("next-vibe/ui/lib/redirect", () => ({
  redirect: (url: string): void => {
    redirects.push(url);
  },
}));

const APP = coreEnv.NEXT_PUBLIC_APP_URL;
const L = defaultLocale;
const run = crypto.randomUUID();
const kept = crypto.randomUUID();
const replacedBy = crypto.randomUUID();
const cases = [
  { name: "a visitor id that still exists", id: kept, leadId: kept },
  {
    name: "a visitor id that was replaced",
    id: crypto.randomUUID(),
    leadId: replacedBy,
  },
].map((entry) => ({
  ...entry,
  email: `old-link-${entry.leadId}@example.invalid`,
}));
const created = [kept, replacedBy];

beforeAll(async () => {
  const { language, country } = getLanguageAndCountryFromLocale(L);
  await db.insert(leads).values(
    cases.map(({ id, leadId, email }) => ({
      id: leadId,
      email,
      businessName: "",
      status: LeadStatus.WEBSITE_USER,
      source: LeadSource.WEBSITE,
      country,
      language,
      metadata: { [ROTATED_FROM_METADATA_KEY]: id === leadId ? null : id },
    })),
  );
});

/** Each test starts with addresses that still get mail. */
beforeEach(async () => {
  jar.clear();
  redirects.length = 0;
  const emails = cases.map(({ email }) => email);
  await db
    .delete(newsletterSubscriptions)
    .where(inArray(newsletterSubscriptions.email, emails));
  await db.insert(newsletterSubscriptions).values(
    emails.map((email) => ({
      email,
      status: NewsletterSubscriptionStatus.SUBSCRIBED,
      marketingConsent: true,
      source: run,
    })),
  );
  await db
    .update(leads)
    .set({ status: LeadStatus.WEBSITE_USER })
    .where(inArray(leads.id, [kept, replacedBy]));
});

afterAll(async () => {
  await db.delete(newsletterSubscriptions).where(
    inArray(
      newsletterSubscriptions.email,
      cases.map(({ email }) => email),
    ),
  );
  await db.delete(leads).where(inArray(leads.id, created));
});

function pass(request: NextRequest): ReturnType<typeof middleware> {
  return middleware(request, {
    defaultLocale,
    allowMixedLocales: true,
    supportedLocales: [defaultLocale],
  });
}

/** Opens a mail link in a browser without cookies; returns its new visitor. */
async function openLink(url: string): Promise<string> {
  const response = await pass(new NextRequest(url, { headers: browser }));
  expect(response.status).toBe(200);
  expect(response.headers.has("location")).toBe(false);
  expect(response.cookies.has(AUTH_TOKEN_COOKIE_NAME)).toBe(false);
  const visitor = response.cookies.get(LEAD_ID_COOKIE_NAME)?.value ?? "";
  expect(visitor).not.toBe("");
  created.push(visitor);
  for (const { id, leadId } of cases) {
    expect([id, leadId]).not.toContain(visitor);
    expect(response.headers.getSetCookie().join()).not.toContain(id);
  }
  jar.set(LEAD_ID_COOKIE_NAME, { value: visitor });
  return visitor;
}

async function expectOnlyUnsubscribed(email: string): Promise<void> {
  const rows = await db
    .select({
      email: newsletterSubscriptions.email,
      status: newsletterSubscriptions.status,
    })
    .from(newsletterSubscriptions)
    .where(eq(newsletterSubscriptions.source, run));
  for (const row of rows) {
    expect(row.status, row.email).toBe(
      row.email === email
        ? NewsletterSubscriptionStatus.UNSUBSCRIBED
        : NewsletterSubscriptionStatus.SUBSCRIBED,
    );
  }
  expect(rows).toHaveLength(cases.length);
  const [lead] = await db
    .select({ status: leads.status })
    .from(leads)
    .where(eq(leads.email, email));
  expect(lead?.status).toBe(LeadStatus.UNSUBSCRIBED);
}

for (const { name, id, email } of cases) {
  const page = `${APP}/${L}/story/newsletter/unsubscribe/${encodeURIComponent(email)}`;
  // Lifecycle mails named the visitor `id`, campaign mails `leadId`.
  for (const link of [`${page}?id=${id}`, `${page}?leadId=${id}`]) {
    it(`${name}: the unsubscribe page opens and unsubscribes (${new URL(link).search.split("=")[0]})`, async () => {
      const visitor = await openLink(link);
      const { tanstackLoader } =
        await import("@/_pages/(newsletter)/story/newsletter/unsubscribe/[email]/page");
      const data = await tanstackLoader({
        params: Promise.resolve({
          locale: L,
          email: encodeURIComponent(email),
        }),
      });
      expect(data.decodedEmail).toBe(email);
      expect(data.authUser).toMatchObject({ isPublic: true, leadId: visitor });

      const answer = await sendTestRequest({
        endpoint: unsubscribeEndpoints.POST,
        data: { email: data.decodedEmail },
        user: data.authUser,
        toolExecutionContext: undefined,
      });
      expect(answer.success, JSON.stringify(answer)).toBe(true);
      await expectOnlyUnsubscribed(email);
    });
  }

  it(`${name}: the mail program's one-click POST unsubscribes`, async () => {
    const signature = createHmac("sha256", identityEnv.JWT_SECRET_KEY)
      .update(`unsubscribe:${email}`)
      .digest("hex");
    const token = `${Buffer.from(email).toString("base64url")}.${signature}`;
    const request = new NextRequest(
      `${APP}/api/en-GLOBAL/newsletter/unsubscribe/oneclick/${token}`,
      {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: "List-Unsubscribe=One-Click",
      },
    );
    const passed = await pass(request);
    expect(passed.status).toBe(200);
    expect(passed.headers.getSetCookie()).toEqual([]);

    const { POST } =
      await import("@/newsletter/unsubscribe/oneclick/[token]/route");
    const response = await POST(request, {
      params: Promise.resolve({ locale: "en-GLOBAL", token }),
    });
    const body = await response.text();
    expect(response.status, body).toBe(200);
    expect(response.headers.getSetCookie()).toEqual([]);
    for (const secret of [id, email]) {
      expect(body).not.toContain(secret);
    }
    await expectOnlyUnsubscribed(email);
  });

  it(`${name}: click links, also to a login page, lead to their target`, async () => {
    const { tanstackLoader } = await import("@/_pages/(tools)/track/page");
    for (const target of [
      `${APP}/${L}/story`,
      `${APP}/${L}/user/reset-password/example-token`,
      `${APP}/${L}/user/login`,
    ]) {
      const url = encodeURIComponent(target);
      const sig = signRedirectUrl(target);
      for (const query of [
        `id=${id}&campaignId=${run}&stage=initial&source=email&url=${url}&sig=${sig}`,
        `url=${url}&sig=${sig}&leadId=${id}&source=email`,
      ]) {
        const link = new URL(`${APP}/${L}/track?${query}`);
        const visitor = await openLink(link.href);
        redirects.length = 0;
        const { user } = await tanstackLoader({
          params: Promise.resolve({ locale: L }),
          searchParams: Promise.resolve(Object.fromEntries(link.searchParams)),
        });
        expect(user).toMatchObject({ isPublic: true, leadId: visitor });
        expect(redirects.map((to) => new URL(to, APP).href)).toEqual([target]);
      }
    }
  });
}

it("a posted referral link still leads to signup with its code", async () => {
  const link = new URL(`${APP}/${L}/track?ref=example-code&url=%2Fstory`);
  const visitor = await openLink(link.href);
  const { tanstackLoader } = await import("@/_pages/(tools)/track/page");
  const { user } = await tanstackLoader({
    params: Promise.resolve({ locale: L }),
    searchParams: Promise.resolve(Object.fromEntries(link.searchParams)),
  });
  expect(user).toMatchObject({ isPublic: true, leadId: visitor });
  expect(redirects).toEqual([
    `/${L}/user/signup?callbackUrl=%2F${L}%2Fstory&ref=example-code`,
  ]);
});
