/**
 * Plan Move Notice Email
 * One-time mail to card subscribers once the new payment provider is live:
 * what happened and the deadline (no rush until then), what moving costs
 * (one full period now, added after the current one, new end date), then the
 * button (card or crypto at the next step), reassurance, reply for help.
 * Same wording as the switch card on /subscription/overview.
 * Sent only by the subscription-provider-switch-notify run.
 */

import { Button } from "@react-email/button";
import { Section } from "@react-email/section";
import { Text as Span } from "@react-email/text";
import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import { success } from "next-vibe/core/route/response.schema";
import type { UserRole } from "next-vibe/identity/roles/enum";
import type { ReactElement } from "react";
import { z } from "zod";

import { configScopedTranslation } from "@/env/i18n";
import { MailGreeting } from "@/messenger/greeting/mail-greeting.email";
import type { EmailTemplateDefinition } from "@/messenger/registry/template";
import { getPricingParams } from "@/products/repository-client";

import { EmailTemplate } from "../../../messenger/providers/email/smtp-client/components/template.email";
import type { TrackingContext } from "../../../messenger/providers/email/smtp-client/components/tracking_context.email";
import {
  scopedTranslation as notifyScopedTranslation,
  type SubscriptionProviderSwitchNotifyT,
} from "./i18n";

const planMoveNoticePropsSchema = z.object({
  privateName: z.string(),
  planName: z.string(),
  /** Already formatted in the recipient's locale. */
  deadline: z.string(),
  /** Plan end after moving (deadline + one period), recipient's locale. */
  newEnd: z.string(),
  /** Price of one new period, formatted in the recipient's locale. */
  amount: z.string(),
  yearly: z.boolean(),
  pastDue: z.boolean(),
  switchUrl: z.string(),
});

export type PlanMoveNoticeProps = z.infer<typeof planMoveNoticePropsSchema>;

const text = {
  fontSize: "16px",
  lineHeight: "1.6",
  color: "#374151",
  margin: "0 0 16px 0",
  display: "block",
} as const;

/** Past due and undated plans get their own wording (no empty date). */
export function planMoveNoticeIntroKey(
  props: Pick<PlanMoveNoticeProps, "pastDue" | "deadline">,
): "email.intro" | "email.introPastDue" | "email.introNoDate" {
  if (props.pastDue) {
    return "email.introPastDue";
  }
  return props.deadline ? "email.intro" : "email.introNoDate";
}

/** What moving costs: one full period now, added after the current one. */
export function planMoveNoticeCarryKey(
  props: Pick<PlanMoveNoticeProps, "pastDue" | "newEnd" | "yearly">,
):
  | "email.carry"
  | "email.carryYear"
  | "email.carryNoDate"
  | "email.carryNoDateYear"
  | "email.carryPastDue"
  | "email.carryPastDueYear" {
  if (props.pastDue) {
    return props.yearly ? "email.carryPastDueYear" : "email.carryPastDue";
  }
  if (!props.newEnd) {
    return props.yearly ? "email.carryNoDateYear" : "email.carryNoDate";
  }
  return props.yearly ? "email.carryYear" : "email.carry";
}

export function planMoveNoticeSubjectKey(
  props: Pick<PlanMoveNoticeProps, "pastDue" | "deadline">,
): "email.subject" | "email.subjectPastDue" | "email.subjectNoDate" {
  if (props.pastDue) {
    return "email.subjectPastDue";
  }
  return props.deadline ? "email.subject" : "email.subjectNoDate";
}

function PlanMoveNoticeEmail({
  props,
  t,
  locale,
  recipientEmail,
  tracking,
}: {
  props: PlanMoveNoticeProps;
  t: SubscriptionProviderSwitchNotifyT;
  locale: CountryLanguage;
  recipientEmail: string;
  tracking: TrackingContext;
}): ReactElement {
  const appName = configScopedTranslation.scopedT(locale).t("appName");
  const params = {
    appName,
    privateName: props.privateName,
    planName: props.planName,
    deadline: props.deadline,
    newEnd: props.newEnd,
    amount: props.amount,
  };

  return (
    <EmailTemplate
      locale={locale}
      title={t("email.headline")}
      previewText={t(
        props.pastDue ? "email.previewTextPastDue" : "email.previewText",
        params,
      )}
      recipientEmail={recipientEmail}
      tracking={tracking}
      showFeedback={false}
    >
      <Span style={text}>
        <MailGreeting locale={locale} tone="hi" name={props.privateName} />
      </Span>
      <Span style={{ ...text, fontWeight: "700", color: "#111827" }}>
        {t(planMoveNoticeIntroKey(props), params)}
      </Span>

      <Span style={text}>{t(planMoveNoticeCarryKey(props), params)}</Span>

      <Section style={{ margin: "4px 0 8px 0" }}>
        <Button
          href={props.switchUrl}
          style={{
            backgroundColor: "#2563eb",
            color: "#ffffff",
            borderRadius: "8px",
            padding: "14px 24px",
            fontSize: "16px",
            fontWeight: "700",
          }}
        >
          {t("email.cta")}
        </Button>
      </Section>
      <Span style={{ ...text, fontSize: "14px", color: "#6b7280" }}>
        {t("email.methods")}
      </Span>

      <Span style={text}>
        {t(props.pastDue ? "email.reassurancePastDue" : "email.reassurance")}
      </Span>

      <Span style={text}>{t("email.help")}</Span>
      <Span style={{ ...text, whiteSpace: "pre-line" }}>
        {t("email.signoff", params)}
      </Span>
    </EmailTemplate>
  );
}

export const planMoveNoticeEmailTemplate: EmailTemplateDefinition<
  PlanMoveNoticeProps,
  typeof notifyScopedTranslation,
  never,
  never,
  never,
  readonly [typeof UserRole.ADMIN]
> = {
  scopedTranslation: notifyScopedTranslation,
  meta: {
    id: "subscription-plan-move-notice",
    version: "1.0.0",
    name: "emailTemplate.name",
    description: "emailTemplate.description",
    category: "emailTemplate.category",
    path: "/subscription/provider-switch/notify/email.tsx",
    defaultSubject: "email.subject",
    previewFields: {
      privateName: {
        type: "text",
        label: "emailTemplate.preview.privateName.label",
        description: "emailTemplate.preview.privateName.description",
        defaultValue: "Max",
        required: true,
      },
      planName: {
        type: "text",
        label: "emailTemplate.preview.planName.label",
        description: "emailTemplate.preview.planName.description",
        defaultValue: "Plus",
        required: true,
      },
      deadline: {
        type: "text",
        label: "emailTemplate.preview.deadline.label",
        description: "emailTemplate.preview.deadline.description",
        defaultValue: "15.12.2026",
        required: true,
      },
    },
  },
  schema: planMoveNoticePropsSchema,
  component: PlanMoveNoticeEmail,
  exampleProps: {
    privateName: "Max",
    planName: "Plus",
    deadline: "15.12.2026",
    newEnd: "14.01.2027",
    amount: getPricingParams(defaultLocale).plusPrice,
    yearly: false,
    pastDue: false,
    switchUrl: "https://unbottled.ai/en-GLOBAL/subscription/overview#move-plan",
  },
  // Never sent from an endpoint hook: the notify run renders and sends it.
  render: () =>
    success({
      skip: true as const,
      reason: "sent only by subscription-provider-switch-notify",
    }),
};
