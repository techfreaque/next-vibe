import "server-only";

import { Button } from "@react-email/button";
import { Link } from "@react-email/link";
import { Text } from "@react-email/text";
import { coreEnv } from "next-vibe/core/env";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { publicLink } from "next-vibe/core/i18n/core/public-link";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { ReactElement } from "react";

import { configScopedTranslation } from "@/env/i18n";
import { CampaignType } from "@/messenger/accounts/enum";
import { mailGreeting } from "@/messenger/greeting/greeting";
import { MailGreeting } from "@/messenger/greeting/mail-greeting.email";
import { EmailTemplate } from "@/messenger/providers/email/smtp-client/components/template.email";
import { createTrackingContext } from "@/messenger/providers/email/smtp-client/components/tracking_context.email";
import { EmailSendingRepository } from "@/messenger/providers/email/smtp-client/email-sending/repository";
import { getSubscriptionTiers } from "@/products/repository-client";

import { scopedTranslation } from "./i18n";

/** Subject, plain text and HTML of the "free capacity is back" mail (also used by previews). */
export function buildCapacityBackMail(recipient: {
  leadId: string;
  userId: string;
  email: string;
  privateName: string;
  locale: CountryLanguage;
}): { subject: string; text: string; jsx: ReactElement } {
  const { locale } = recipient;
  const { t } = scopedTranslation.scopedT(locale);
  const appName = configScopedTranslation.scopedT(locale).t("appName");
  // Cheapest active tier, straight from the product catalog (never literals).
  const cheapestTier = getSubscriptionTiers(locale).reduce((best, tier) =>
    tier.price < best.price ? tier : best,
  );
  const url = publicLink("/threads/private/new", {
    origin: coreEnv.NEXT_PUBLIC_APP_URL,
    reader: locale,
  });
  const plansUrl = publicLink("/subscription/buy", {
    origin: coreEnv.NEXT_PUBLIC_APP_URL,
    reader: locale,
  });
  const subject = t("mail.subject", { appName });
  const greeting = mailGreeting(locale, "hi", recipient.privateName);
  const body = t("mail.body", { appName });
  const plan = t("mail.plan", {
    planPrice: cheapestTier.priceLabel,
    planCredits: cheapestTier.creditsLabel,
  });
  const footer = t("mail.footer");
  const text = [
    greeting,
    body,
    `${t("mail.button")}\n${url}`,
    `${plan}\n${t("mail.planLink")}\n${plansUrl}`,
    footer,
  ].join("\n\n");
  const jsx = (
    <EmailTemplate
      locale={locale}
      title={subject}
      previewText={t("mail.preview")}
      tracking={createTrackingContext(
        locale,
        recipient.leadId,
        recipient.userId,
      )}
      recipientEmail={recipient.email}
    >
      <Text>
        <MailGreeting locale={locale} tone="hi" name={recipient.privateName} />
      </Text>
      <Text>{body}</Text>
      <Button
        href={url}
        style={{
          backgroundColor: "#2563eb",
          color: "#ffffff",
          borderRadius: "8px",
          padding: "12px 20px",
        }}
      >
        {t("mail.button")}
      </Button>
      <Text>{plan}</Text>
      <Text>
        <Link href={plansUrl}>{t("mail.planLink")}</Link>
      </Text>
      <Text style={{ color: "#6b7280" }}>{footer}</Text>
    </EmailTemplate>
  );
  return { subject, text, jsx };
}

/** One "free capacity is back" mail in the account's own locale. */
export async function sendCapacityBackMail(
  recipient: {
    leadId: string;
    userId: string;
    email: string;
    privateName: string;
    locale: CountryLanguage;
  },
  slotStart: Date,
  logger: EndpointLogger,
): Promise<boolean> {
  const { locale } = recipient;
  const { subject, text, jsx } = buildCapacityBackMail(recipient);
  const sent = await EmailSendingRepository.sendEmail(
    {
      templateId: "capacity-back",
      toEmail: recipient.email,
      toName: recipient.privateName,
      leadId: recipient.leadId,
      locale,
      subject,
      text,
      jsx,
      campaignType: CampaignType.NOTIFICATION,
      onceKey: `capacity-back:${slotStart.toISOString()}:${recipient.userId}`,
    },
    logger,
    locale,
  );
  if (!sent.success) {
    logger.warn("[FreeTierFunnel] capacity-back mail not delivered", {
      userId: recipient.userId,
      errorKey: sent.errorType.errorKey,
    });
  }
  return sent.success;
}
