/**
 * Platform mailer send for prod-originated ops mails (alerts, reports).
 *
 * Rule: production sends ONLY from hi@unbottled.ai through the platform SYSTEM
 * messenger account. The THEA_MAIL_* mailbox is the founder-side ops identity
 * (local scripts, inbox reading); it is never an SMTP sender on production.
 */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { coreEnv } from "next-vibe/core/env";
import { Environment } from "next-vibe/env/env-util";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CampaignType } from "../accounts/enum";
import { EmailSendingRepository } from "../providers/email/smtp-client/email-sending/repository";

/** The only address production mail is sent from. */
export const PLATFORM_SENDER = "hi@unbottled.ai";

/** True on any production-mode process (Thea and Hermes prod). */
export function isProductionMailer(): boolean {
  return coreEnv.NODE_ENV === Environment.PRODUCTION;
}

export interface PlatformMailInput {
  to: string;
  subject: string;
  text: string;
}

export interface PlatformMailResult {
  ok: boolean;
  detail: string;
  messageId?: string | undefined;
}

export async function sendViaPlatformMailer(
  input: PlatformMailInput,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<PlatformMailResult> {
  const { BurstAlertMail } =
    await import("@/credits/anti-farming/burst-alert-mail");
  const result = await EmailSendingRepository.sendEmail(
    {
      jsx: BurstAlertMail({ subject: input.subject, body: input.text }),
      subject: input.subject,
      text: input.text,
      toEmail: input.to,
      toName: "",
      locale,
      campaignType: CampaignType.SYSTEM,
      skipRateLimitCheck: true,
      singleAttempt: { fromEmail: PLATFORM_SENDER },
    },
    logger,
    locale,
  );
  return result.success
    ? { ok: true, detail: "sent", messageId: result.data.result.messageId }
    : { ok: false, detail: result.message };
}
