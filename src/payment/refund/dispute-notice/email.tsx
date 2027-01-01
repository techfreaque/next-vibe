/**
 * Payment Dispute Notice Email
 * Sent once when a card issuer disputes or flags a payment and the money goes
 * back to the card (Whop auto-refund on an issuer alert, Stripe or Whop
 * dispute): what happened, credits removed, plan ended, then the two cases
 * (not you: nothing to do; you: pick a plan again). Neutral, no accusation.
 * Sent only by PaymentDisputeNoticeRepository from the charge reversal.
 */

import { Button } from "@react-email/button";
import { Section } from "@react-email/section";
import { Text as Span } from "@react-email/text";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { success } from "next-vibe/core/route/response.schema";
import type { UserRole } from "next-vibe/identity/roles/enum";
import type { ReactElement } from "react";
import { z } from "zod";

import { configScopedTranslation } from "@/env/i18n";
import { MailGreeting } from "@/messenger/greeting/mail-greeting.email";
import type { EmailTemplateDefinition } from "@/messenger/registry/template";

import { EmailTemplate } from "../../../messenger/providers/email/smtp-client/components/template.email";
import type { TrackingContext } from "../../../messenger/providers/email/smtp-client/components/tracking_context.email";
import {
  type DisputeNoticeT,
  scopedTranslation as disputeNoticeScopedTranslation,
} from "./i18n";

const disputeNoticePropsSchema = z.object({
  privateName: z.string(),
  /** The disputed payment belonged to a plan that was ended with it. */
  planEnded: z.boolean(),
  plansUrl: z.string(),
});

export type DisputeNoticeProps = z.infer<typeof disputeNoticePropsSchema>;

const text = {
  fontSize: "16px",
  lineHeight: "1.6",
  color: "#374151",
  margin: "0 0 16px 0",
  display: "block",
} as const;

function DisputeNoticeEmail({
  props,
  t,
  locale,
  recipientEmail,
  tracking,
}: {
  props: DisputeNoticeProps;
  t: DisputeNoticeT;
  locale: CountryLanguage;
  recipientEmail: string;
  tracking: TrackingContext;
}): ReactElement {
  const appName = configScopedTranslation.scopedT(locale).t("appName");
  const params = { appName, privateName: props.privateName };

  return (
    <EmailTemplate
      locale={locale}
      title={t("email.headline")}
      previewText={t("email.previewText")}
      recipientEmail={recipientEmail}
      tracking={tracking}
    >
      <Span style={text}>
        <MailGreeting locale={locale} tone="hi" name={props.privateName} />
      </Span>
      <Span style={text}>{t("email.returned", params)}</Span>
      <Span style={text}>
        {t("email.creditsRemoved")}
        {props.planEnded ? ` ${t("email.planEnded")}` : ""}
      </Span>
      <Span style={text}>{t("email.notYou")}</Span>
      <Span style={text}>{t("email.wasYou")}</Span>
      <Section style={{ margin: "4px 0 16px 0" }}>
        <Button
          href={props.plansUrl}
          style={{
            backgroundColor: "#2563eb",
            color: "#ffffff",
            borderRadius: "8px",
            padding: "12px 20px",
            fontSize: "15px",
            fontWeight: "700",
          }}
        >
          {t("email.cta")}
        </Button>
      </Section>
      <Span style={text}>{t("email.help")}</Span>
      <Span style={text}>{t("email.signoff", params)}</Span>
    </EmailTemplate>
  );
}

export const disputeNoticeEmailTemplate: EmailTemplateDefinition<
  DisputeNoticeProps,
  typeof disputeNoticeScopedTranslation,
  never,
  never,
  never,
  readonly [typeof UserRole.ADMIN]
> = {
  scopedTranslation: disputeNoticeScopedTranslation,
  meta: {
    id: "payment-dispute-notice",
    version: "1.0.0",
    name: "emailTemplate.name",
    description: "emailTemplate.description",
    category: "emailTemplate.category",
    path: "/payment/refund/dispute-notice/email.tsx",
    defaultSubject: "email.subject",
    previewFields: {
      privateName: {
        type: "text",
        label: "emailTemplate.preview.privateName.label",
        description: "emailTemplate.preview.privateName.description",
        defaultValue: "Alex",
        required: true,
      },
      planEnded: {
        type: "boolean",
        label: "emailTemplate.preview.planEnded.label",
        description: "emailTemplate.preview.planEnded.description",
        defaultValue: true,
      },
    },
  },
  schema: disputeNoticePropsSchema,
  component: DisputeNoticeEmail,
  exampleProps: {
    privateName: "Alex",
    planEnded: true,
    plansUrl: "https://example.com/en-GLOBAL/subscription",
  },
  // Never sent from an endpoint hook: the charge reversal renders and sends it.
  render: () =>
    success({
      skip: true as const,
      reason: "sent only by the payment dispute notice",
    }),
};
