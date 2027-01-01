/**
 * Every mail to a person greets by name. The list comes from the code: the
 * template registry, the campaign journeys, the life cycle templates and every
 * file that lays a mail out. A new mail without `MailGreeting` fails here.
 */

import { render } from "@react-email/render";
import { describe, expect, test } from "bun:test";
import { Glob } from "bun";
import { EmailCampaignStage } from "next-vibe/identity/lead/enum";
import type { JSX } from "react";

import { renderCustomerMail } from "@/_pages/(vibewerk)/cloud/shared/mail";
import { ApiDecisionEmail } from "@/api-keys/unlock/decision-email";
import { LimitWindow } from "@/credits/limits/enum";
import { limitAnswerMail } from "@/credits/limits/mail";
import { buildCapacityBackMail } from "@/credits/public-cap/funnel/notify/mail";
import { getAllTemplateIds, getTemplate } from "@/generated/email";
import { emailRendererService } from "@/leads/campaigns/emails/services/renderer";
import { renderWrittenNewsletter } from "@/leads/campaigns/emails/journeys/written-newsletter.email";
import { renderLifecycleEmail } from "@/leads/lifecycle/emails";
import { LifecycleTemplate } from "@/leads/lifecycle/enum";
import { createTrackingContext } from "@/messenger/providers/email/smtp-client/components/tracking_context.email";
import { renderTemplateComponent } from "@/messenger/registry/template";

import { fillMailGreeting } from "./greeting";

const LOCALE = "de-DE";
const EMAIL = "reader@example.invalid";

/** Read by our own team: their text stays as it is. */
const TO_US = new Set([
  "admin-contact-form-notification",
  "admin-subscription-notification",
  "credits-credit-pack-admin",
  "newsletter-subscribe-admin",
  "newsletter-unsubscribe-admin",
  "referral-payout-admin",
  "support-ticket-user-message",
]);

/** What the recipient reads, with the account name the send layer finds. */
async function sent(jsx: JSX.Element): Promise<string> {
  const html = await render(jsx);
  return fillMailGreeting({ html }, { account: "Max", other: null }).html;
}

const GREETS_MAX = /(Hallo|Hey|Guten Tag) Max,/;

describe("every mail greets by name", () => {
  test.each(getAllTemplateIds().filter((id) => !TO_US.has(id)))(
    "template %s",
    async (id) => {
      const template = await getTemplate(id);
      expect(template).toBeDefined();
      if (!template) {
        return;
      }
      const rawProps = { ...template.exampleProps };
      if ("customerName" in rawProps) {
        rawProps.customerName = "Max";
      }
      expect(
        await sent(
          renderTemplateComponent(template, {
            rawProps,
            locale: LOCALE,
            recipientEmail: EMAIL,
            tracking: createTrackingContext(LOCALE),
          }),
        ),
      ).toMatch(/(Hallo|Hey|Guten Tag) Max\b[^<]*,/);
    },
  );

  const journeys = emailRendererService
    .getAvailableJourneys()
    .flatMap((journey) =>
      emailRendererService
        .getAvailableStages(journey)
        .map((stage) => [journey, stage] as const),
    );

  test.each(journeys)("campaign %s %s", async (journey, stage) => {
    const mail = await emailRendererService.generatePreview(journey, stage, {
      locale: LOCALE,
      companyName: "unbottled.ai",
      companyEmail: "hi@example.invalid",
    });
    expect(mail).not.toBeNull();
    if (mail) {
      expect(await sent(mail.jsx)).toMatch(GREETS_MAX);
    }
  });

  test("written newsletter, whose text opens with its own Hi", async () => {
    const mail = renderWrittenNewsletter({
      version: { subject: "S", preview: "P", text: "Hi,\n\nBody." },
      to: EMAIL,
      locale: "en-US",
      tracking: createTrackingContext("en-US"),
      unsubscribeUrl: "https://example.invalid/u",
    });
    const html = await sent(mail.jsx);
    expect(html).toContain("Hi Max,");
    expect(html).not.toMatch(/>Hi,</);
  });

  test.each(Object.values(LifecycleTemplate))(
    "life cycle %s",
    async (template) => {
      const mail = await renderLifecycleEmail({
        template,
        locale: LOCALE,
        email: EMAIL,
        leadId: null,
        userId: null,
        name: null,
        baseUrl: "https://unbottled.ai",
        lastActiveAt: new Date(),
        mayOfferPlan: true,
        now: new Date(),
      });
      const filled = fillMailGreeting(mail, { account: "Max", other: null });
      expect(filled.html).toContain("Hallo Max,");
      expect(filled.text.startsWith("Hallo Max,\n")).toBe(true);
    },
  );

  test("mails outside the registry", async () => {
    const person = {
      id: "user",
      name: "Max",
      email: EMAIL,
      locale: LOCALE,
    } as const;
    const mails = [
      limitAnswerMail(person, {
        approved: false,
        window: LimitWindow.DAY,
        amount: null,
        note: null,
      }).jsx,
      buildCapacityBackMail({
        leadId: "lead",
        userId: "user",
        email: EMAIL,
        privateName: "Max",
        locale: LOCALE,
      }).jsx,
      ApiDecisionEmail({
        locale: LOCALE,
        tracking: createTrackingContext(LOCALE),
        recipientEmail: EMAIL,
        subject: "S",
        name: "Max",
        lines: ["L"],
        buttons: [],
        notes: [],
      }),
      renderCustomerMail(
        { kind: "requested" },
        { instanceName: "demo", locale: LOCALE },
        "Max",
      ).jsx,
    ];
    for (const jsx of mails) {
      expect(await sent(jsx)).toMatch(GREETS_MAX);
    }
  });

  test("every file that lays out a mail has the greeting", async () => {
    /** Frames and our own mails. */
    const WITHOUT = [
      /smtp-client\/components\//,
      /^messenger\/internal-mail\.email\.tsx$/,
      /^credits\/anti-farming\/burst-alert-mail\.tsx$/,
      // Shows the marker or quotes the frame, sends nothing itself.
      /^_pages\/\(unbottled\)\//,
    ];
    const root = `${import.meta.dir}/../..`;
    const missing: string[] = [];
    for await (const file of new Glob("**/*.tsx").scan(root)) {
      if (file.includes(".test.") || WITHOUT.some((skip) => skip.test(file))) {
        continue;
      }
      const source = await Bun.file(`${root}/${file}`).text();
      if (
        (/<(EmailTemplate|CampaignEmailLayout|CustomerMailView)\b/.test(source) ||
          source.includes("@react-email/html")) &&
        !source.includes("MailGreeting")
      ) {
        missing.push(file);
      }
    }
    expect(missing).toEqual([]);
  });
});
