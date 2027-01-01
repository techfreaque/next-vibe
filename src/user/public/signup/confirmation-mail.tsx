import "server-only";

import { Button } from "@react-email/button";
import { Text } from "@react-email/text";
import { coreEnv } from "next-vibe/core/env";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { publicLink } from "next-vibe/core/i18n/core/public-link";
import type { EndpointLogger } from "next-vibe/logger/types";

import { configScopedTranslation } from "@/env/i18n";
import { mailGreeting } from "@/messenger/greeting/greeting";
import { MailGreeting } from "@/messenger/greeting/mail-greeting.email";
import { EmailTemplate } from "@/messenger/providers/email/smtp-client/components/template.email";
import { createTrackingContext } from "@/messenger/providers/email/smtp-client/components/tracking_context.email";
import { EmailSendingRepository } from "@/messenger/providers/email/smtp-client/email-sending/repository";
import { SmtpRepository } from "@/messenger/providers/email/smtp-client/repository";
import { FREE_CREDIT_SIGNED_IN_TOTAL } from "@/products/constants";

import { CODE_TTL_MS } from "../verify-email/account-challenge";
import { scopedTranslation as verifyTranslation } from "../verify-email/i18n";
import type { PendingSignup } from "./db";
import { scopedTranslation } from "./i18n";
import { CONFIRMATION_TTL, REMINDER_CONFIRMATION_TTL } from "./pending";

type ChallengeRecipient = Pick<
  PendingSignup,
  "email" | "privateName" | "leadId" | "subscribeToNewsletter"
>;

/** A new signup code ends the older one, also the one of a reminder. */
const SIGNUP_CODE_MAIL = "signup-code";

type ChallengeDelivery =
  | { messageId: string; bounced: false }
  | { messageId: null; bounced: boolean; errorKey: string };

export async function sendSignupChallenge(
  pending: ChallengeRecipient,
  challenge: { code: string; token: string },
  locale: CountryLanguage,
  logger: EndpointLogger,
): Promise<string | null> {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: globalT } = configScopedTranslation.scopedT(locale);
  // The code leads the subject: after a resend, every earlier code and link
  // stops working, and identical subjects made people open the first email in
  // the thread (prod 2026-11-27: old code typed 33 s after a resend).
  const delivery = await deliverChallenge(
    pending,
    challenge,
    { templateId: SIGNUP_CODE_MAIL, ttlMs: CONFIRMATION_TTL },
    locale,
    logger,
    t("confirmation.subject", {
      code: challenge.code,
      appName: globalT("appName"),
    }),
    t("confirmation.hint"),
    t("confirmation.ignore"),
    t("confirmation.link"),
    undefined,
    t("confirmation.validity", { minutes: CONFIRMATION_TTL / 60_000 }),
  );
  return delivery.messageId;
}

/**
 * One follow-up for a signup that was never confirmed: a fresh code and a link
 * that stays valid for a day (the first one lasts 30 minutes). Transactional:
 * the person asked for this account, and it is sent at most once.
 */
export async function sendSignupReminder(
  pending: ChallengeRecipient,
  challenge: { code: string; token: string },
  locale: CountryLanguage,
  logger: EndpointLogger,
): Promise<ChallengeDelivery> {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: globalT } = configScopedTranslation.scopedT(locale);
  return deliverChallenge(
    pending,
    challenge,
    { templateId: SIGNUP_CODE_MAIL, ttlMs: REMINDER_CONFIRMATION_TTL },
    locale,
    logger,
    t("reminder.subject", { appName: globalT("appName") }),
    t("reminder.hint", {
      appName: globalT("appName"),
      credits: FREE_CREDIT_SIGNED_IN_TOTAL,
    }),
    t("reminder.ignore"),
    t("reminder.button"),
    undefined,
    t("reminder.validity", {
      hours: REMINDER_CONFIRMATION_TTL / (60 * 60_000),
    }),
  );
}

export async function sendAccountChallenge(
  recipient: Omit<ChallengeRecipient, "subscribeToNewsletter"> & { id: string },
  challenge: { code: string; token: string },
  locale: CountryLanguage,
  logger: EndpointLogger,
): Promise<ChallengeDelivery> {
  const { t } = verifyTranslation.scopedT(locale);
  const { NewsletterConfirmRepository } =
    await import("@/newsletter/confirm/repository");
  const subscribeToNewsletter =
    await NewsletterConfirmRepository.hasPendingForAccount(
      recipient.id,
      recipient.email,
    );
  return deliverChallenge(
    { ...recipient, subscribeToNewsletter },
    challenge,
    { templateId: "account-code", ttlMs: CODE_TTL_MS },
    locale,
    logger,
    t("title"),
    t("accountChallenge.mail"),
    null,
    t("widget.confirmButton"),
    publicLink(`/user/verify-email/${encodeURIComponent(challenge.token)}`, {
      origin: coreEnv.NEXT_PUBLIC_APP_URL,
      reader: locale,
    }),
  );
}

async function deliverChallenge(
  pending: ChallengeRecipient,
  challenge: { code: string; token: string },
  { templateId, ttlMs }: { templateId: string; ttlMs: number },
  locale: CountryLanguage,
  logger: EndpointLogger,
  subject: string,
  hint: string,
  footer: string | null = null,
  buttonText: string = subject,
  url = publicLink(`/user/signup?confirm=1#${challenge.token}`, {
    origin: coreEnv.NEXT_PUBLIC_APP_URL,
    reader: locale,
  }),
  validity: string | null = null,
): Promise<ChallengeDelivery> {
  const { t } = scopedTranslation.scopedT(locale);
  const newsletterNotice = pending.subscribeToNewsletter
    ? t("confirmation.newsletter")
    : null;
  const greeting = mailGreeting(locale, "hi", pending.privateName);
  const codeLabel = t("confirmation.codeLabel");
  const text = [
    greeting,
    hint,
    `${codeLabel}\n${challenge.code}`,
    newsletterNotice,
    `${buttonText}\n${url}`,
    validity,
    footer,
  ]
    .filter(Boolean)
    .join("\n\n");
  const jsx = (
    <EmailTemplate
      locale={locale}
      title={subject}
      previewText={subject}
      tracking={createTrackingContext(locale)}
      recipientEmail={pending.email}
      showFeedback={false}
    >
      <Text>
        <MailGreeting locale={locale} tone="hi" name={pending.privateName} />
      </Text>
      <Text>{hint}</Text>
      <Text style={{ fontWeight: 700, marginBottom: "0" }}>{codeLabel}</Text>
      <Text
        style={{
          fontSize: "28px",
          fontWeight: 700,
          letterSpacing: "5px",
          marginTop: "4px",
        }}
      >
        {challenge.code}
      </Text>
      {newsletterNotice && <Text>{newsletterNotice}</Text>}
      <Button
        href={url}
        style={{
          backgroundColor: "#2563eb",
          color: "#ffffff",
          borderRadius: "8px",
          padding: "12px 20px",
        }}
      >
        {buttonText}
      </Button>
      {validity && <Text style={{ color: "#6b7280" }}>{validity}</Text>}
      {footer && <Text style={{ color: "#6b7280" }}>{footer}</Text>}
    </EmailTemplate>
  );
  const sent = await EmailSendingRepository.sendEmail(
    {
      templateId,
      validUntil: new Date(Date.now() + ttlMs),
      toEmail: pending.email,
      toName: pending.privateName,
      leadId: pending.leadId,
      locale,
      subject,
      text,
      jsx,
    },
    logger,
    locale,
  );
  return sent.success
    ? { messageId: sent.data.result.messageId, bounced: false }
    : {
        messageId: null,
        bounced: SmtpRepository.isBadRecipientError(sent.message),
        errorKey: sent.errorType.errorKey,
      };
}
