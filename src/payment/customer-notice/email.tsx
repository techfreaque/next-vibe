/**
 * Billing notice email: the payment mails we send ourselves instead of the
 * payment provider (Whop's own customer mails are switched off).
 *
 * One template, seven kinds:
 * - receipt: payment received, link to our invoice
 * - refund: refund issued, link to our credit note
 * - paymentFailed: a renewal charge failed, plan active until the grace end
 * - cancelScheduled: plan canceled, active until the period end
 * - planEnded: plan ended now
 * - renewalReminder: the plan renews in a few days (RENEWAL_REMINDER_DAYS)
 * - planEndsSoon: a plan paid once ends in a few days, link to pay again
 *
 * Sent only by CustomerNoticeRepository (payment webhooks / accounting).
 */

import { Button } from "@react-email/button";
import { Link } from "@react-email/link";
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
import { scopedTranslation as answerTranslation } from "@/subscription/cancel/answer/i18n";

import { EmailTemplate } from "../../messenger/providers/email/smtp-client/components/template.email";
import type { TrackingContext } from "../../messenger/providers/email/smtp-client/components/tracking_context.email";
import {
  type CustomerNoticeT,
  scopedTranslation as customerNoticeScopedTranslation,
} from "./i18n";

export const CustomerNoticeKind = {
  RECEIPT: "receipt",
  REFUND: "refund",
  PAYMENT_FAILED: "paymentFailed",
  DELAYED_PAYMENT_FAILED: "delayedPaymentFailed",
  PARTIAL_CRYPTO_CREDIT: "partialCryptoCredit",
  CANCEL_SCHEDULED: "cancelScheduled",
  PLAN_ENDED: "planEnded",
  RENEWAL_REMINDER: "renewalReminder",
  PLAN_ENDS_SOON: "planEndsSoon",
  PLAN_CHANGE_SCHEDULED: "planChangeScheduled",
  PLAN_CHANGE_REMINDER: "planChangeReminder",
} as const;

const customerNoticePropsSchema = z.object({
  kind: z.enum([
    CustomerNoticeKind.RECEIPT,
    CustomerNoticeKind.REFUND,
    CustomerNoticeKind.PAYMENT_FAILED,
    CustomerNoticeKind.DELAYED_PAYMENT_FAILED,
    CustomerNoticeKind.PARTIAL_CRYPTO_CREDIT,
    CustomerNoticeKind.CANCEL_SCHEDULED,
    CustomerNoticeKind.PLAN_ENDED,
    CustomerNoticeKind.RENEWAL_REMINDER,
    CustomerNoticeKind.PLAN_ENDS_SOON,
    CustomerNoticeKind.PLAN_CHANGE_SCHEDULED,
    CustomerNoticeKind.PLAN_CHANGE_REMINDER,
  ]),
  privateName: z.string(),
  /** Plan or pack name in the recipient's locale */
  itemName: z.string(),
  /** Formatted amount (receipt, refund, next charge), empty if unknown */
  amount: z.string(),
  /** Formatted day: payment, refund, grace end, access end or renewal */
  date: z.string(),
  /** Invoice / credit note view link, empty when there is none */
  documentUrl: z.string(),
  /** The customer's subscription page */
  accountUrl: z.string(),
  /** Card processor named on the statement (receipt / refund), or empty */
  processorName: z.string(),
  partialCrypto: z
    .object({
      received: z.string(),
      expected: z.string(),
      shortfall: z.string(),
      currency: z.string(),
      fullCredits: z.string(),
      subscription: z.boolean(),
    })
    .optional(),
  /** Why the plan was canceled: one tap on a line saves it. */
  reasonLinks: z
    .array(z.object({ label: z.string(), href: z.string() }))
    .optional(),
});

export type CustomerNoticeProps = z.infer<typeof customerNoticePropsSchema>;
export type CustomerNoticeKindValue = CustomerNoticeProps["kind"];

const text = {
  fontSize: "16px",
  lineHeight: "1.6",
  color: "#374151",
  margin: "0 0 16px 0",
  display: "block",
} as const;

const muted = {
  ...text,
  fontSize: "14px",
  color: "#6b7280",
} as const;

const buttonStyle = {
  backgroundColor: "#2563eb",
  color: "#ffffff",
  borderRadius: "8px",
  padding: "12px 20px",
  fontSize: "15px",
  fontWeight: "700",
} as const;

/** Subject in the recipient's locale (also used by the sender). */
export function customerNoticeSubject(
  kind: CustomerNoticeKindValue,
  t: CustomerNoticeT,
  appName: string,
  date = "",
): string {
  return t(`email.${kind}.subject`, { appName, date });
}

const reasonLinkStyle = {
  display: "block",
  border: "1px solid #d1d5db",
  borderRadius: "8px",
  padding: "10px 14px",
  margin: "0 0 8px 0",
  fontSize: "15px",
  lineHeight: "1.4",
  color: "#111827",
  textDecoration: "none",
} as const;

function ReasonQuestion({
  links,
  locale,
}: {
  links: NonNullable<CustomerNoticeProps["reasonLinks"]>;
  locale: CountryLanguage;
}): ReactElement {
  const { t } = answerTranslation.scopedT(locale);
  return (
    <Section style={{ margin: "8px 0 16px 0" }}>
      <Span
        style={{
          ...text,
          color: "#111827",
          fontSize: "18px",
          fontWeight: "700",
          margin: "0 0 4px 0",
        }}
      >
        {t("mail.question")}
      </Span>
      <Span style={{ ...muted, margin: "0 0 12px 0" }}>{t("mail.hint")}</Span>
      {links.map(({ label, href }) => (
        // A section each: without it the links run together in the text part.
        <Section key={href}>
          <Link href={href} style={reasonLinkStyle}>
            {label}
          </Link>
        </Section>
      ))}
    </Section>
  );
}

function CustomerNoticeEmail({
  props,
  t,
  locale,
  recipientEmail,
  tracking,
}: {
  props: CustomerNoticeProps;
  t: CustomerNoticeT;
  locale: CountryLanguage;
  recipientEmail: string;
  tracking: TrackingContext;
}): ReactElement {
  const appName = configScopedTranslation.scopedT(locale).t("appName");
  const params = {
    appName,
    privateName: props.privateName,
    itemName: props.itemName,
    amount: props.amount,
    date: props.date,
    processorName: props.processorName,
  };
  const kind = props.kind;
  const hasDocument =
    (kind === CustomerNoticeKind.RECEIPT ||
      kind === CustomerNoticeKind.REFUND) &&
    props.documentUrl !== "";

  return (
    <EmailTemplate
      locale={locale}
      title={t(`email.${kind}.headline`)}
      previewText={t(`email.${kind}.previewText`, params)}
      recipientEmail={recipientEmail}
      tracking={tracking}
      showFeedback={false}
    >
      <Span style={text}>
        <MailGreeting locale={locale} tone="hi" name={props.privateName} />
      </Span>
      {props.partialCrypto ? (
        <>
          <Span style={text}>
            {t("email.partialCryptoCredit.details", {
              received: props.partialCrypto.received,
              expected: props.partialCrypto.expected,
              shortfall: props.partialCrypto.shortfall,
              currency: props.partialCrypto.currency,
              fullCredits: props.partialCrypto.fullCredits,
              amount: props.amount,
            })}
          </Span>
          {props.partialCrypto.subscription && (
            <Span style={text}>{t("email.partialCryptoCredit.active")}</Span>
          )}
        </>
      ) : (
        <Span style={text}>
          {kind === CustomerNoticeKind.RENEWAL_REMINDER && props.amount !== ""
            ? t("email.renewalReminder.bodyWithAmount", params)
            : t(`email.${kind}.body`, params)}
        </Span>
      )}
      {(kind === CustomerNoticeKind.CANCEL_SCHEDULED ||
        kind === CustomerNoticeKind.PLAN_ENDED ||
        kind === CustomerNoticeKind.PLAN_ENDS_SOON) && (
        <Span style={text}>{t("email.planCreditExpiry")}</Span>
      )}
      {props.partialCrypto ? (
        <Span style={text}>
          {t("email.partialCryptoCredit.reference", params)}
        </Span>
      ) : (
        <Span style={text}>{t(`email.${kind}.next`, params)}</Span>
      )}
      <Section style={{ margin: "4px 0 16px 0" }}>
        <Button
          href={hasDocument ? props.documentUrl : props.accountUrl}
          style={buttonStyle}
        >
          {props.partialCrypto
            ? t("email.partialCryptoCredit.remainderHelp")
            : !hasDocument
              ? t(`email.${kind}.cta`)
              : kind === CustomerNoticeKind.REFUND
                ? t("email.refund.documentCta")
                : t("email.receipt.documentCta")}
        </Button>
      </Section>
      {props.reasonLinks && (
        <ReasonQuestion links={props.reasonLinks} locale={locale} />
      )}
      {props.processorName !== "" &&
      (kind === CustomerNoticeKind.RECEIPT ||
        kind === CustomerNoticeKind.REFUND) ? (
        <Span style={muted}>{t("email.processor", params)}</Span>
      ) : null}
      <Span style={text}>{t("email.help")}</Span>
      <Span style={text}>{t("email.signoff", params)}</Span>
    </EmailTemplate>
  );
}

export const customerNoticeEmailTemplate: EmailTemplateDefinition<
  CustomerNoticeProps,
  typeof customerNoticeScopedTranslation,
  never,
  never,
  never,
  readonly [typeof UserRole.ADMIN]
> = {
  scopedTranslation: customerNoticeScopedTranslation,
  meta: {
    id: "payment-customer-notice",
    version: "1.0.0",
    name: "emailTemplate.name",
    description: "emailTemplate.description",
    category: "emailTemplate.category",
    path: "/payment/customer-notice/email.tsx",
    defaultSubject: "email.receipt.subject",
    previewFields: {
      kind: {
        type: "select",
        label: "emailTemplate.preview.kind.label",
        description: "emailTemplate.preview.kind.description",
        defaultValue: CustomerNoticeKind.RECEIPT,
        required: true,
        options: [
          {
            value: CustomerNoticeKind.PLAN_CHANGE_SCHEDULED,
            label: "emailTemplate.preview.kind.planChangeScheduled",
          },
          {
            value: CustomerNoticeKind.PLAN_CHANGE_REMINDER,
            label: "emailTemplate.preview.kind.planChangeReminder",
          },
          {
            value: CustomerNoticeKind.RECEIPT,
            label: "emailTemplate.preview.kind.receipt",
          },
          {
            value: CustomerNoticeKind.REFUND,
            label: "emailTemplate.preview.kind.refund",
          },
          {
            value: CustomerNoticeKind.PAYMENT_FAILED,
            label: "emailTemplate.preview.kind.paymentFailed",
          },
          {
            value: CustomerNoticeKind.DELAYED_PAYMENT_FAILED,
            label: "emailTemplate.preview.kind.delayedPaymentFailed",
          },
          {
            value: CustomerNoticeKind.PARTIAL_CRYPTO_CREDIT,
            label: "emailTemplate.preview.kind.partialCryptoCredit",
          },
          {
            value: CustomerNoticeKind.CANCEL_SCHEDULED,
            label: "emailTemplate.preview.kind.cancelScheduled",
          },
          {
            value: CustomerNoticeKind.PLAN_ENDED,
            label: "emailTemplate.preview.kind.planEnded",
          },
          {
            value: CustomerNoticeKind.RENEWAL_REMINDER,
            label: "emailTemplate.preview.kind.renewalReminder",
          },
          {
            value: CustomerNoticeKind.PLAN_ENDS_SOON,
            label: "emailTemplate.preview.kind.planEndsSoon",
          },
        ],
      },
      privateName: {
        type: "text",
        label: "emailTemplate.preview.privateName.label",
        description: "emailTemplate.preview.privateName.description",
        defaultValue: "Alex",
      },
      itemName: {
        type: "text",
        label: "emailTemplate.preview.itemName.label",
        description: "emailTemplate.preview.itemName.description",
        defaultValue: "Plus",
        required: true,
      },
      amount: {
        type: "text",
        label: "emailTemplate.preview.amount.label",
        description: "emailTemplate.preview.amount.description",
        defaultValue: "€18.40",
      },
      date: {
        type: "text",
        label: "emailTemplate.preview.date.label",
        description: "emailTemplate.preview.date.description",
        defaultValue: "2026-12-11",
        required: true,
      },
      processorName: {
        type: "text",
        label: "emailTemplate.preview.processorName.label",
        description: "emailTemplate.preview.processorName.description",
        defaultValue: "Whop",
      },
      documentUrl: {
        type: "url",
        label: "emailTemplate.preview.documentUrl.label",
        description: "emailTemplate.preview.documentUrl.description",
        defaultValue:
          "https://example.com/invoice/00000000-0000-0000-0000-000000000000",
      },
      accountUrl: {
        type: "url",
        label: "emailTemplate.preview.accountUrl.label",
        description: "emailTemplate.preview.accountUrl.description",
        defaultValue: "https://example.com/en-GLOBAL/subscription",
        required: true,
      },
    },
  },
  schema: customerNoticePropsSchema,
  component: CustomerNoticeEmail,
  exampleProps: {
    kind: CustomerNoticeKind.RECEIPT,
    privateName: "Alex",
    itemName: "Plus",
    amount: "€18.40",
    date: "2026-12-11",
    documentUrl:
      "https://example.com/invoice/00000000-0000-0000-0000-000000000000",
    accountUrl: "https://example.com/en-GLOBAL/subscription",
    processorName: "Whop",
  },
  // Never sent from an endpoint hook: CustomerNoticeRepository sends it.
  render: () =>
    success({
      skip: true as const,
      reason: "sent only by the payment customer notice",
    }),
};
