import { describe, expect, it } from "bun:test";
import { render } from "@react-email/render";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import {
  BillingInterval,
  SubscriptionPlan,
  SubscriptionStatus,
} from "../../enum";
import { planMoveNoticeCarryKey } from "./email";
import { scopedTranslation } from "./i18n";
import { buildNoticeProps, PlanMoveNoticeRepository } from "./repository";

const LOCALES: CountryLanguage[] = [
  "en-US",
  "de-DE",
  "pl-PL",
  "es-ES",
  "fr-FR",
  "it-IT",
  "sk-SK",
  "hi-IN",
];

describe("plan move notice email", () => {
  for (const locale of LOCALES) {
    it(`renders in ${locale} with the move link, deadline and no dashes`, async () => {
      const props = buildNoticeProps(
        {
          privateName: "Ada",
          locale,
          status: SubscriptionStatus.ACTIVE,
          planId: SubscriptionPlan.PLUS,
          billingInterval: BillingInterval.MONTHLY,
          deadline: new Date("2026-12-15T00:00:00.000Z"),
        },
        "https://unbottled.ai",
      );
      const { subject, jsx } = await PlanMoveNoticeRepository.renderNotice(
        props,
        locale,
        "ada@example.com",
      );
      const html = await render(jsx);
      expect(subject.length).toBeGreaterThan(10);
      expect(subject).not.toMatch(/[–—]/);
      expect(html).not.toMatch(/[–—]/);
      expect(html).toContain(
        `https://unbottled.ai/subscription/overview?lang=${locale}#move-plan`,
      );
      expect(html).not.toContain("/subscription/buy");
      expect(html).toContain(props.deadline);
      expect(props.newEnd).not.toBe("");
      expect(html).toContain(props.newEnd);
      expect(html).toContain("Ada");
    });
  }

  for (const locale of LOCALES) {
    it(`promises new credits, not the expired ones, to a past-due plan in ${locale}`, async () => {
      const props = buildNoticeProps(
        {
          privateName: "Ada",
          locale,
          status: SubscriptionStatus.PAST_DUE,
          planId: SubscriptionPlan.PLUS,
          billingInterval: BillingInterval.MONTHLY,
          deadline: null,
        },
        "https://unbottled.ai",
      );
      const { t } = scopedTranslation.scopedT(locale);
      const { jsx } = await PlanMoveNoticeRepository.renderNotice(
        props,
        locale,
        "ada@example.com",
      );
      const text = (await render(jsx, { plainText: true })).replaceAll(
        /\s+/g,
        " ",
      );
      expect(text).toContain(t("email.reassurancePastDue"));
      expect(text).not.toContain(t("email.reassurance"));
    });
  }

  it("switches the action line for a past-due plan", () => {
    const props = buildNoticeProps(
      {
        privateName: "Ada",
        locale: "en-US",
        status: SubscriptionStatus.PAST_DUE,
        planId: SubscriptionPlan.SUBSCRIPTION,
        billingInterval: BillingInterval.MONTHLY,
        deadline: null,
      },
      "https://unbottled.ai",
    );
    expect(props.pastDue).toBe(true);
    expect(props.deadline).toBe("");
    expect(props.newEnd).toBe("");
    expect(planMoveNoticeCarryKey(props)).toBe("email.carryPastDue");
  });

  it("adds one year after the paid period for a yearly plan", async () => {
    const props = buildNoticeProps(
      {
        privateName: "Ada",
        locale: "en-US",
        status: SubscriptionStatus.ACTIVE,
        planId: SubscriptionPlan.PLUS,
        billingInterval: BillingInterval.YEARLY,
        deadline: new Date("2026-12-15T12:00:00.000Z"),
      },
      "https://unbottled.ai",
    );
    expect(props.yearly).toBe(true);
    expect(props.newEnd).toContain("2027");
    expect(planMoveNoticeCarryKey(props)).toBe("email.carryYear");
    const { subject, jsx } = await PlanMoveNoticeRepository.renderNotice(
      props,
      "en-US",
      "ada@example.com",
    );
    const html = await render(jsx);
    expect(subject).toContain(props.planName);
    expect(html).toContain("one more year of your plan");
    expect(html).toContain(props.newEnd);
  });
});
