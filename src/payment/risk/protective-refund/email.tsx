import { Button } from "@react-email/button";
import { Text } from "@react-email/text";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { success } from "next-vibe/core/route/response.schema";
import type { UserRole } from "next-vibe/identity/roles/enum";
import type { ReactElement } from "react";
import { z } from "zod";

import { MailGreeting } from "@/messenger/greeting/mail-greeting.email";
import { EmailTemplate } from "@/messenger/providers/email/smtp-client/components/template.email";
import type { TrackingContext } from "@/messenger/providers/email/smtp-client/components/tracking_context.email";
import type { EmailTemplateDefinition } from "@/messenger/registry/template";

import { scopedTranslation } from "./i18n";

const buttonStyle = {
  backgroundColor: "#2563eb",
  color: "#ffffff",
  borderRadius: "8px",
  padding: "12px 20px",
  fontSize: "15px",
  fontWeight: "700",
} as const;

export interface RefundMailAmount {
  amountMinor: number;
  currency: string;
}

export function formatProtectiveRefundAmount(
  amount: RefundMailAmount,
  locale: CountryLanguage,
): string {
  const formatter = new Intl.NumberFormat(toIntlLocale(locale), {
    style: "currency",
    currency: amount.currency,
  });
  const minorDigits = formatter.resolvedOptions().maximumFractionDigits ?? 2;
  return formatter.format(amount.amountMinor / 10 ** minorDigits);
}

export function ProtectiveRefundEmail({
  locale,
  tracking,
  recipientEmail,
  cryptoUrl,
  appealUrl,
  refunds,
  endedPlan,
  cardOnly,
}: {
  locale: CountryLanguage;
  tracking: TrackingContext;
  recipientEmail: string;
  cryptoUrl: string;
  appealUrl: string;
  refunds: readonly RefundMailAmount[];
  endedPlan: boolean;
  /** False when crypto went back as well: the card fraud text would be wrong. */
  cardOnly: boolean;
}): ReactElement {
  const { t } = scopedTranslation.scopedT(locale);
  const amount = new Intl.ListFormat(toIntlLocale(locale), {
    type: "conjunction",
  }).format(
    refunds.map((refund) => formatProtectiveRefundAmount(refund, locale)),
  );
  if (!cardOnly) {
    return (
      <EmailTemplate
        locale={locale}
        title={t("email.paymentSubject")}
        previewText={t("email.paymentSubject")}
        recipientEmail={recipientEmail}
        tracking={tracking}
      >
        <Text>
          <MailGreeting locale={locale} tone="hi" />
        </Text>
        <Text>
          {t(
            endedPlan
              ? "email.paymentRefundedAndEnded"
              : "email.paymentRefunded",
            { amount },
          )}
        </Text>
      </EmailTemplate>
    );
  }
  return (
    <EmailTemplate
      locale={locale}
      title={t("email.subject")}
      previewText={t("email.subject")}
      recipientEmail={recipientEmail}
      tracking={tracking}
    >
      <Text>
        <MailGreeting locale={locale} tone="hi" />
      </Text>
      <Text>
        {t(endedPlan ? "email.refundedAndEnded" : "email.refunded", { amount })}
      </Text>
      <Text>{t("email.options")}</Text>
      <Text>
        <Button href={appealUrl} style={buttonStyle}>
          {t("email.appeal")}
        </Button>
      </Text>
      <Text>
        <Button href={cryptoUrl} style={buttonStyle}>
          {t("email.crypto")}
        </Button>
      </Text>
    </EmailTemplate>
  );
}

const previewPropsSchema = z.object({
  cryptoUrl: z.url(),
  appealUrl: z.url(),
  refundAmountMinor: z.number().int().positive(),
  refundCurrency: z.string().regex(/^[A-Z]{3}$/u),
});

export const protectiveRefundEmailTemplate: EmailTemplateDefinition<
  z.infer<typeof previewPropsSchema>,
  typeof scopedTranslation,
  never,
  never,
  never,
  readonly [typeof UserRole.ADMIN]
> = {
  scopedTranslation,
  meta: {
    id: "payment-protective-refund",
    version: "1.0.0",
    name: "title",
    description: "description",
    category: "title",
    path: "/payment/risk/protective-refund/email.tsx",
    defaultSubject: "email.subject",
  },
  schema: previewPropsSchema,
  component: ({ props, locale, recipientEmail, tracking }) =>
    ProtectiveRefundEmail({
      cryptoUrl: props.cryptoUrl,
      appealUrl: props.appealUrl,
      refunds: [
        {
          amountMinor: props.refundAmountMinor,
          currency: props.refundCurrency,
        },
      ],
      endedPlan: true,
      cardOnly: true,
      locale,
      recipientEmail,
      tracking,
    }),
  exampleProps: {
    cryptoUrl: "https://example.test/en-GB/subscription/buy",
    appealUrl:
      "https://example.test/en-GB/subscription/history?refundCase=00000000-0000-4000-8000-000000000001#protective-refund-appeals",
    refundAmountMinor: 1250,
    refundCurrency: "GBP",
  },
  render: () =>
    success({
      skip: true as const,
      reason: "Sent by the protective refund case",
    }),
};
