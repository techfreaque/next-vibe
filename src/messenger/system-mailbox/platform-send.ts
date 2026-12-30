/**
 * Platform mailer send for prod-originated ops mails (alerts, reports).
 *
 * Automated platform mail uses hi@unbottled.ai through the SYSTEM account.
 * The admin mailbox endpoints handle correspondence from THEA_MAIL_ADDRESS.
 */

import "server-only";

import { coreEnv } from "next-vibe/core/env";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Environment } from "next-vibe/env/env-util";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { JSX } from "react";

import { CampaignType } from "../accounts/enum";
import type { ComposeInput } from "./compose";

/** Sender for platform-generated alerts and reports. */
export const PLATFORM_SENDER = "hi@unbottled.ai";

/** True on any production-mode process (Thea and Hermes prod). */
export function isProductionMailer(): boolean {
  return coreEnv.NODE_ENV === Environment.PRODUCTION;
}

export type PlatformMailInput = {
  to: string;
  ccEmail?: string;
  subject: string;
  attachments?: ComposeInput["attachments"];
  replyToEmail?: string;
  reply?: ComposeInput["reply"];
  skipRateLimitCheck?: boolean;
  captureSentCopy?: boolean;
} & ({ text: string; jsx?: never } | { text?: string; jsx: JSX.Element });

export interface PlatformMailResult {
  ok: boolean;
  detail: string;
  /** Held by the send pace or refused with a 4xx reply: nothing was accepted,
   * so the caller may send the same mail again on a later run. */
  deferred?: true;
  messageId?: string | undefined;
  sentCopy?: { accountId: string; raw: Buffer };
}

export async function sendViaPlatformMailer(
  input: PlatformMailInput,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<PlatformMailResult> {
  const jsx =
    input.jsx ??
    (await import("@/credits/anti-farming/burst-alert-mail")).BurstAlertMail({
      subject: input.subject,
      body: input.text,
      locale,
    });
  // The SMTP stack (nodemailer, React email rendering, html-to-text) loads on
  // the first send: alert-capable repositories reach this module from page
  // renders (credits on the threads page) that never send mail.
  const { EmailSendingRepository } =
    await import("../providers/email/smtp-client/email-sending/repository");
  const result = await EmailSendingRepository.sendEmail(
    {
      jsx,
      subject: input.subject,
      text: input.text,
      writtenText: input.jsx === undefined,
      toEmail: input.to,
      toName: "",
      ccEmail: input.ccEmail,
      locale,
      campaignType: CampaignType.SYSTEM,
      replyToEmail: input.replyToEmail,
      reply: input.reply,
      ...(input.attachments?.length && { attachments: [...input.attachments] }),
      skipRateLimitCheck: input.skipRateLimitCheck ?? true,
      singleAttempt: {
        fromEmail: PLATFORM_SENDER,
        ...(input.captureSentCopy && { captureSentCopy: true }),
      },
    },
    logger,
    locale,
  );
  if (!result.success) {
    const { SmtpRepository } =
      await import("../providers/email/smtp-client/repository");
    return {
      ok: false,
      detail: result.message,
      ...(SmtpRepository.isDeferredFailure(result) && { deferred: true }),
    };
  }
  const { accountId, messageId, sentCopy } = result.data.result;
  return {
    ok: true,
    detail: "sent",
    messageId,
    ...(sentCopy && { sentCopy: { accountId, raw: sentCopy } }),
  };
}
