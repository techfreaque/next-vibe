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
import type { LifecycleTemplateValue } from "./enum";
import { LifecycleTemplate } from "./enum";
import { scopedTranslation } from "./i18n";

const BASE_URL = "https://unbottled.ai";
const NOW = new Date("2026-11-27T12:00:00Z");
const TEMPLATES: (typeof LifecycleTemplateValue)[] = [
  LifecycleTemplate.SIGNUP_DAY_1,
  LifecycleTemplate.SIGNUP_DAY_3,
  LifecycleTemplate.SIGNUP_DAY_7,
  LifecycleTemplate.FIRST_CHAT_PROMPTS,
  LifecycleTemplate.FIRST_CHAT_SKILLS,
  LifecycleTemplate.OUT_OF_CREDITS,
  LifecycleTemplate.PAYMENT_FAILED,
  LifecycleTemplate.CUSTOMER_LIKES,
  LifecycleTemplate.CUSTOMER_BUILD_NEXT,
  LifecycleTemplate.LAPSED_WINBACK,
  LifecycleTemplate.WHATS_NEW,
  LifecycleTemplate.WIN_BACK,
  LifecycleTemplate.INVITE_SIGNUP,
  LifecycleTemplate.INVITE_REMINDER,
];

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
    marketingOk: true,
    graceEndsAt: new Date(NOW.getTime() + 7 * 86_400_000),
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
    mail.ctaUrl.startsWith(`${BASE_URL}/en-US/`) ||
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
    [LifecycleTemplate.SIGNUP_DAY_1, "signupDay1"],
    [LifecycleTemplate.SIGNUP_DAY_3, "signupDay3"],
    [LifecycleTemplate.SIGNUP_DAY_7, "signupDay7"],
  ] as const) {
    const mail = await renderLifecycleEmail({
      template, locale, now: NOW, baseUrl: BASE_URL,
      email: "alex@example.invalid", name: "Alex", userId: null, leadId: null,
      lastActiveAt: null, marketingOk: false,
    });
    expect(mail.subject).toBe(t(`emails.${key}.subject`));
    if (language !== "en") {
      expect(mail.subject).not.toBe(en(`emails.${key}.subject`));
    }
    expect(mail.text).toContain(t(`emails.${key}.cta`));
    expect(mail.text).not.toContain("—");
    expect(mail.unsubscribeUrl).toContain(`/${locale}/story/newsletter/unsubscribe/`);
    expect(mail.ctaUrl).toBe(
      `${BASE_URL}/${locale}/threads?utm_source=lifecycle&utm_medium=email&utm_campaign=${template === LifecycleTemplate.SIGNUP_DAY_1 ? "signup-day-1" : template === LifecycleTemplate.SIGNUP_DAY_3 ? "signup-day-3" : "signup-day-7"}`,
    );
  }
});

test("signup series switches to first-chat help and the credits notice by account state", async () => {
  const base = {
    locale: "en-US" as const, now: NOW, baseUrl: BASE_URL,
    email: "alex@example.invalid", name: "Alex", userId: null, leadId: null,
    lastActiveAt: null, marketingOk: false,
  };
  const { t } = scopedTranslation.scopedT("en-US");
  const day1Fresh = await renderLifecycleEmail({ ...base, template: LifecycleTemplate.SIGNUP_DAY_1, hasUsedChat: false });
  expect(day1Fresh.subject).toBe(t("emails.firstChatPrompts.subject"));
  expect(day1Fresh.ctaUrl).toContain("utm_campaign=signup-day-1-first-chat");
  const day3Fresh = await renderLifecycleEmail({ ...base, template: LifecycleTemplate.SIGNUP_DAY_3, hasUsedChat: false });
  expect(day3Fresh.subject).toBe(t("emails.firstChatSkills.subject"));
  const expectedDay3Fresh = `${BASE_URL}/en-US/threads?${new URLSearchParams({
    q: t("emails.firstChatSkills.prompt"),
    model: ChatModelId.UNCENSORED_LM_V1_2,
    utm_source: "lifecycle",
    utm_medium: "email",
    utm_campaign: "signup-day-3-spicy-prompt",
  }).toString()}`;
  expect(day3Fresh.ctaUrl).toBe(expectedDay3Fresh);
  expect(day3Fresh.ctaUrl).not.toContain("/skills");
  const day3Drained = await renderLifecycleEmail({ ...base, template: LifecycleTemplate.SIGNUP_DAY_3, hasUsedChat: true, outOfCredits: true });
  expect(day3Drained.ctaUrl).toContain("/subscription/overview?");
  expect(day3Drained.ctaUrl).toContain("utm_campaign=signup-day-3-out-of-credits");
  // No plans link without marketing consent.
  expect(day3Drained.text).not.toContain("/subscription/buy");
  const day7 = await renderLifecycleEmail({ ...base, template: LifecycleTemplate.SIGNUP_DAY_7, hasUsedChat: false });
  expect(day7.subject).toBe(t("emails.signupDay7.subject"));
});
