import { Button } from "@react-email/button";
import { Link } from "@react-email/link";
import { Text } from "@react-email/text";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { success } from "next-vibe/core/route/response.schema";
import type { UserRole } from "next-vibe/identity/roles/enum";
import type { ReactElement } from "react";
import { z } from "zod";

import { EmailTemplate } from "@/messenger/providers/email/smtp-client/components/template.email";
import type { TrackingContext } from "@/messenger/providers/email/smtp-client/components/tracking_context.email";
import type { EmailTemplateDefinition } from "@/messenger/registry/template";

import {
  formatProtectiveRefundAmount,
  type RefundMailAmount,
} from "../protective-refund/email";
import { scopedTranslation as refundTranslation } from "../protective-refund/i18n";
import { scopedTranslation } from "./i18n";

const buttonStyle = {
  backgroundColor: "#2563eb",
  color: "#ffffff",
  borderRadius: "8px",
  padding: "12px 20px",
  fontSize: "15px",
  fontWeight: "700",
} as const;

/** Sent once when we void a held card payment: nothing was charged. */
export function HoldVoidedEmail({
  locale,
  tracking,
  recipientEmail,
  optionsUrl,
  appealUrl,
  amount,
  highRiskOffer = false,
}: {
  locale: CountryLanguage;
  tracking: TrackingContext;
  recipientEmail: string;
  optionsUrl: string;
  /** Starts the ID verification for this payment. */
  appealUrl: string;
  amount: RefundMailAmount;
  highRiskOffer?: boolean;
}): ReactElement {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: buttonT } = refundTranslation.scopedT(locale);
  const subject = highRiskOffer
    ? t("reason.highRiskOffer")
    : t("email.subject");
  return (
    <EmailTemplate
      locale={locale}
      title={subject}
      previewText={subject}
      recipientEmail={recipientEmail}
      tracking={tracking}
    >
      <Text>
        {t(highRiskOffer ? "email.declined" : "email.cancelled", {
          amount: formatProtectiveRefundAmount(amount, locale),
        })}
      </Text>
      <Text>{t("email.free")}</Text>
      {highRiskOffer ? (
        <Text>
          <Link href={optionsUrl}>{t("email.paymentOptions")}</Link>
        </Text>
      ) : (
        <>
          <Text>{t("email.options")}</Text>
          <Text>
            <Button href={optionsUrl} style={buttonStyle}>
              {buttonT("email.crypto")}
            </Button>
          </Text>
          <Text>
            <Button href={appealUrl} style={buttonStyle}>
              {buttonT("email.appeal")}
            </Button>
          </Text>
        </>
      )}
      <Text>{t("email.reply")}</Text>
    </EmailTemplate>
  );
}

const previewPropsSchema = z.object({
  optionsUrl: z.url(),
  appealUrl: z.url(),
  amountMinor: z.number().int().positive(),
  currency: z.string().regex(/^[A-Z]{3}$/u),
});

export const holdVoidedEmailTemplate: EmailTemplateDefinition<
  z.infer<typeof previewPropsSchema>,
  typeof scopedTranslation,
  never,
  never,
  never,
  readonly [typeof UserRole.ADMIN]
> = {
  scopedTranslation,
  meta: {
    id: "payment-hold-voided",
    version: "1.0.0",
    name: "email.subject",
    description: "description",
    category: "title",
    path: "/payment/risk/hold-review/email.tsx",
    defaultSubject: "email.subject",
  },
  schema: previewPropsSchema,
  component: ({ props, locale, recipientEmail, tracking }) =>
    HoldVoidedEmail({
      optionsUrl: props.optionsUrl,
      appealUrl: props.appealUrl,
      amount: { amountMinor: props.amountMinor, currency: props.currency },
      locale,
      recipientEmail,
      tracking,
    }),
  exampleProps: {
    optionsUrl: "https://example.test/en-GB/subscription/buy",
    appealUrl:
      "https://example.test/en-GB/subscription/history?appeal=1#protective-refund-appeals",
    amountMinor: 6000,
    currency: "USD",
  },
  render: () =>
    success({
      skip: true as const,
      reason: "Sent by the payment hold review",
    }),
};
