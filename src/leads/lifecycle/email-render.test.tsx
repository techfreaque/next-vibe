/**
 * Lifecycle journey mails render through the regular branded transactional
 * template (EmailTemplate): logo + wordmark header, the shared footer, the
 * opt-out line per mail type and the sender identification.
 */

import { Buffer } from "node:buffer";

import { expect, test } from "bun:test";
import { ChatModelId } from "next-vibe/agent/ai-stream/models";
import { LanguagesArr } from "next-vibe/core/i18n/core/config";

import { renderLifecycleEmail } from "./emails";
import { LifecycleTemplate } from "./enum";
import { scopedTranslation } from "./i18n";

const BASE_URL = "https://unbottled.ai";
const NOW = new Date("2026-11-27T12:00:00Z");
const TEMPLATES = Object.values(LifecycleTemplate);

test.each(TEMPLATES)("%s renders in the branded template", async (template) => {
  const { t } = scopedTranslation.scopedT("en-US");
  const mail = await renderLifecycleEmail({
    template,
    locale: "en-US",
    email: "jonas@example.invalid",
    leadId: null,
    userId: null,
    name: "Jonas",
    baseUrl: BASE_URL,
    lastActiveAt: new Date(NOW.getTime() - 9 * 86_400_000),
    mayOfferPlan: true,
    graceEndsAt: new Date(NOW.getTime() + 7 * 86_400_000),
    plan: {
      endsAt: new Date(NOW.getTime() - 20 * 86_400_000),
      cancelledEarly: false,
      paidOnce: false,
      monthlyPrice: "$8",
    },
    now: NOW,
  });
  const { html } = mail;

  // Header: logo + wordmark row of EmailTemplate, title = subject.
  expect(html).toMatch(
    /<img[^>]*src="cid:logo@unbottled\.ai"[^>]*\/><\/td><td style="vertical-align:middle;padding-left:6px"><strong[^>]*>unbottled\.ai<\/strong>/,
  );
  expect(html.match(/<img\b/g)).toHaveLength(1); // logo only (no lead: no pixel)
  expect(html).toContain("All rights reserved.");
  expect(html).toContain("Legal notice");
  expect(html).not.toContain("data:image/");
  expect(Buffer.byteLength(html, "utf8")).toBeLessThan(100_000);
  // CTA is an absolute link on the configured base URL (or a mailto).
  expect(
    mail.ctaUrl.startsWith(`${BASE_URL}/`) ||
      mail.ctaUrl.startsWith("mailto:"),
  ).toBe(true);

  if (template === LifecycleTemplate.PAYMENT_FAILED) {
    expect(mail.unsubscribeUrl).toBeNull();
    expect(html).toContain(t("emails.footerBilling"));
    expect(html).not.toContain("unsubscribe");
  } else {
    expect(mail.unsubscribeUrl).toContain("/story/newsletter/unsubscribe/");
    expect(html).toContain("unsubscribe");
  }
});

test.each(LanguagesArr)("signup series renders all three localized emails in %s", async (language) => {
  const locale = `${language}-GLOBAL` as const;
  const { t } = scopedTranslation.scopedT(locale);
  const { t: en } = scopedTranslation.scopedT("en-US");
  for (const [template, key] of [
    [LifecycleTemplate.SIGNUP_FIRST, "signupFirst"],
    [LifecycleTemplate.SIGNUP_SECOND, "signupSecond"],
    [LifecycleTemplate.SIGNUP_LAST, "signupLast"],
  ] as const) {
    const mail = await renderLifecycleEmail({
      template, locale, now: NOW, baseUrl: BASE_URL,
      email: "alex@example.invalid", name: "Alex", userId: null, leadId: null,
      lastActiveAt: null, mayOfferPlan: false,
    });
    expect(mail.subject).toBe(t(`emails.${key}.subject`));
    if (language !== "en") {
      expect(mail.subject).not.toBe(en(`emails.${key}.subject`));
    }
    expect(mail.text).toContain(t(`emails.${key}.cta`));
    expect(mail.text).not.toContain("—");
    expect(mail.unsubscribeUrl).toContain(`?lang=${locale}`);
    expect(mail.ctaUrl).toBe(
      `${BASE_URL}/threads?utm_source=lifecycle&utm_medium=email&utm_campaign=${template === LifecycleTemplate.SIGNUP_FIRST ? "signup-day-1" : template === LifecycleTemplate.SIGNUP_SECOND ? "signup-day-3" : "signup-day-7"}&lang=${locale}`,
    );
  }
});

test("signup series switches to first-chat help for people who never chatted", async () => {
  const base = {
    locale: "en-US" as const, now: NOW, baseUrl: BASE_URL,
    email: "alex@example.invalid", name: "Alex", userId: null, leadId: null,
    lastActiveAt: null, mayOfferPlan: false,
  };
  const { t } = scopedTranslation.scopedT("en-US");
  const day1Fresh = await renderLifecycleEmail({ ...base, template: LifecycleTemplate.SIGNUP_FIRST, hasUsedChat: false });
  expect(day1Fresh.subject).toBe(t("emails.firstQuestions.subject"));
  expect(day1Fresh.ctaUrl).toContain("utm_campaign=signup-day-1-first-chat");
  const day3Fresh = await renderLifecycleEmail({ ...base, template: LifecycleTemplate.SIGNUP_SECOND, hasUsedChat: false });
  expect(day3Fresh.subject).toBe(t("emails.firstMessage.subject"));
  const expectedDay3Fresh = `${BASE_URL}/threads?${new URLSearchParams({
    q: t("emails.firstMessage.prompt"),
    model: ChatModelId.UNCENSORED_LM_V1_2,
    utm_source: "lifecycle",
    utm_medium: "email",
    utm_campaign: "signup-day-3-spicy-prompt",
    lang: "en-US",
  }).toString()}`;
  expect(day3Fresh.ctaUrl).toBe(expectedDay3Fresh);
  expect(day3Fresh.ctaUrl).not.toContain("/skills");
  const day7 = await renderLifecycleEmail({ ...base, template: LifecycleTemplate.SIGNUP_LAST, hasUsedChat: false });
  expect(day7.subject).toBe(t("emails.signupLast.subject"));
});
