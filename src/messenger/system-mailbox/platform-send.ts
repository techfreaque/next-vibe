/**
 * Platform mailer send for prod-originated ops mails (alerts, reports).
 *
 * Automated platform mail uses the address of the site through the SYSTEM account.
 * The admin mailbox endpoints handle correspondence from THEA_MAIL_ADDRESS.
 */

import "server-only";

import { coreEnv } from "next-vibe/core/env";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Environment } from "next-vibe/env/env-util";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { JSX } from "react";

import { SITE } from "@/generated/site/pages";

import { CampaignType } from "../accounts/enum";
import type { ComposeInput } from "./compose";

/** Sender for platform-generated alerts and reports. */
export const PLATFORM_SENDER = SITE.sender ?? SITE.mail;

/** True on any production-mode process (Thea and Hermes prod). */
export function isProductionMailer(): boolean {
  return coreEnv.NODE_ENV === Environment.PRODUCTION;
}

export type PlatformMailInput = {
  /** Names the kind of mail in `emails` and in errors. */
  templateId: string;
  to: string;
  ccEmail?: string;
  subject: string;
  attachments?: ComposeInput["attachments"];
  replyToEmail?: string;
  reply?: ComposeInput["reply"];
  captureSentCopy?: boolean;
  /** A notice nobody wrote: support mailboxes open no ticket for it. */
  automated?: boolean;
} & ({ text: string; jsx?: never } | { text?: string; jsx: JSX.Element });

export interface PlatformMailResult {
  ok: boolean;
  detail: string;
  /** Refused for now: it goes out by itself. Never send it again. */
  waiting?: true;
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
      templateId: input.templateId,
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
      singleAttempt: {
        fromEmail: PLATFORM_SENDER,
        ...(input.captureSentCopy && { captureSentCopy: true }),
        ...(input.automated && { automated: true }),
      },
    },
    logger,
    locale,
  );
  if (!result.success) {
    return { ok: false, detail: result.message };
  }
  const { accountId, messageId, sentCopy, waiting } = result.data.result;
  return {
    ok: true,
    detail: waiting ? "waiting" : "sent",
    messageId,
    ...(waiting && { waiting }),
    ...(sentCopy && { sentCopy: { accountId, raw: sentCopy } }),
  };
}
