/**
 * Notice to the OLD address once an email change is complete: the only inbox
 * its real owner still controls if someone else made the change. Support is
 * the way back; a link that undoes the change would hand the account to
 * whoever reads the old inbox.
 */

import "server-only";

import { Button } from "@react-email/button";
import { Section } from "@react-email/section";
import { Text } from "@react-email/text";
import { eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { userLeadLinks } from "next-vibe/identity/lead/db";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { ReactElement } from "react";

import { contactClientRepository } from "@/contact/repository-client";
import { maskGrantEmail } from "@/credits/admin-add/grant-actor";
import { configScopedTranslation } from "@/env/i18n";
import { MailGreeting } from "@/messenger/greeting/mail-greeting.email";
import { EmailTemplate } from "@/messenger/providers/email/smtp-client/components/template.email";
import { createTrackingContext } from "@/messenger/providers/email/smtp-client/components/tracking_context.email";
import { EmailSendingRepository } from "@/messenger/providers/email/smtp-client/email-sending/repository";

import { scopedTranslation } from "./i18n";

const textStyle = { fontSize: "16px", lineHeight: "1.6", color: "#374151" };

export function EmailChangedNotice({
  name,
  oldEmail,
  newEmail,
  locale,
}: {
  name: string;
  oldEmail: string;
  newEmail: string;
  locale: CountryLanguage;
}): ReactElement {
  const { t } = scopedTranslation.scopedT(locale);
  const appName = configScopedTranslation.scopedT(locale).t("appName");
  return (
    <EmailTemplate
      locale={locale}
      title={t("changedNotice.title")}
      previewText={t("changedNotice.previewText", { appName })}
      recipientEmail={oldEmail}
      tracking={createTrackingContext(locale)}
      showFeedback={false}
    >
      <Text style={textStyle}>
        <MailGreeting locale={locale} tone="hi" name={name} />
      </Text>
      <Text style={{ ...textStyle, marginBottom: "28px" }}>
        {t("changedNotice.body", {
          appName,
          oldEmail,
          // Enough for the owner to recognise it; a stranger reading the old
          // inbox does not get the full new address.
          email: maskGrantEmail(newEmail),
        })}
      </Text>
      <Text
        style={{
          fontSize: "15px",
          fontWeight: "700",
          lineHeight: "1.5",
          color: "#111827",
          borderTop: "1px solid #e5e7eb",
          paddingTop: "20px",
          marginBottom: "4px",
        }}
      >
        {t("changedNotice.notYouTitle")}
      </Text>
      <Text style={{ ...textStyle, marginTop: "0", marginBottom: "20px" }}>
        {t("changedNotice.notYou")}
      </Text>
      <Section style={{ textAlign: "center", marginBottom: "28px" }}>
        <Button
          href={`mailto:${contactClientRepository.getSupportEmail(locale)}`}
          style={{
            backgroundColor: "#2563eb",
            borderRadius: "8px",
            color: "#ffffff",
            fontSize: "16px",
            fontWeight: "600",
            padding: "14px 32px",
            textDecoration: "none",
          }}
        >
          {t("changedNotice.button")}
        </Button>
      </Section>
      <Text style={{ fontSize: "14px", color: "#9ca3af" }}>
        {t("changedNotice.signoff", { appName })}
      </Text>
    </EmailTemplate>
  );
}

/** The change stands either way: a failed notice is logged, never undone. */
export async function sendEmailChangedNotice(
  change: {
    userId: string;
    name: string;
    oldEmail: string;
    newEmail: string;
    /** The account's own language: the click can come from any browser. */
    locale: CountryLanguage;
  },
  logger: EndpointLogger,
): Promise<void> {
  const { userId, name, oldEmail, newEmail, locale } = change;
  try {
    const { t } = scopedTranslation.scopedT(locale);
    const appName = configScopedTranslation.scopedT(locale).t("appName");
    // The stored mail carries the account's lead, so support finds the
    // account when its owner writes from the old address.
    const [link] = await db
      .select({ leadId: userLeadLinks.leadId })
      .from(userLeadLinks)
      .where(eq(userLeadLinks.userId, userId))
      .limit(1);
    const sent = await EmailSendingRepository.sendEmail(
      {
        templateId: "email-changed",
        toEmail: oldEmail,
        toName: name,
        leadId: link?.leadId,
        locale,
        subject: t("changedNotice.subject", { appName }),
        replyToEmail: contactClientRepository.getSupportEmail(locale),
        jsx: EmailChangedNotice({ name, oldEmail, newEmail, locale }),
      },
      logger,
      locale,
    );
    if (!sent.success) {
      logger.error("Email change notice to the old address failed", {
        userId,
        error: sent.message,
      });
    }
  } catch (error) {
    logger.error("Email change notice to the old address failed", {
      userId,
      error: parseError(error).message,
    });
  }
}
