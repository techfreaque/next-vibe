/**
 * One mail about an automated signup wave, in place of a signup alert for each
 * of its accounts (@/leads/growth/conversion-mail/email.tsx).
 */

import "server-only";

import { coreEnv } from "next-vibe/core/env";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { adminToolUrl } from "next-vibe/help-tool/shell/tool-url";
import type { EndpointLogger } from "next-vibe/logger/types";

import { conversionMailRecipients } from "@/leads/growth/conversion-mail/recipients";
import { CampaignType } from "@/messenger/accounts/enum";
import { getInternalMailLocale } from "@/messenger/internal-mail-locale";

import { renderBurstAlertEmailHtml } from "../burst-alert-mail-html";
import { scopedTranslation } from "./i18n";

export interface FoundWave {
  wave: string;
  label: string;
  accounts: number;
}

/** @returns true when the mail went out */
export async function sendWaveMail(
  { label, accounts }: FoundWave,
  logger: EndpointLogger,
): Promise<boolean> {
  const [to, ccEmail] = conversionMailRecipients();
  if (!to) {
    return false;
  }
  const locale = getInternalMailLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const count = new Intl.NumberFormat(stableIntlLocale(locale)).format(
    accounts,
  );
  const subject = t("mail.subject", { count, wave: label });
  const body = [t("mail.summary", { count }), t("mail.effect")].join("\n\n");
  const button = {
    label: t("title"),
    href: adminToolUrl(coreEnv.NEXT_PUBLIC_APP_URL, locale, "signup-waves"),
  };
  const { EmailSendingRepository } =
    await import("@/messenger/providers/email/smtp-client/email-sending/repository");
  const sent = await EmailSendingRepository.sendEmail(
    {
      html: renderBurstAlertEmailHtml({
        subject,
        body,
        locale,
        action: t("mail.action"),
        buttons: [button],
      }),
      text: [body, t("mail.action"), `${button.label}: ${button.href}`].join(
        "\n\n",
      ),
      subject,
      toEmail: to,
      toName: to,
      ccEmail,
      locale,
      campaignType: CampaignType.SYSTEM,
    },
    logger,
    locale,
  );
  if (!sent.success) {
    logger.error("Signup wave mail failed", { error: sent.message });
  }
  return sent.success;
}
