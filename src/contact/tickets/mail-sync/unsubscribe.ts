/**
 * Inbound unsubscribe detection and processing for the shared mail-sync layer.
 * Opts senders out of marketing/lifecycle mail when they reply with a short
 * explicit opt-out (or send a mailto:?subject=unsubscribe message) instead of
 * opening a support ticket.
 */

import "server-only";

import { and, eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  newsletterSubscriptions,
  platformNewsletterSubscription,
} from "@/newsletter/db";
import { NewsletterSubscriptionStatus } from "@/newsletter/enum";
import { scopedTranslation as unsubscribeScopedTranslation } from "@/newsletter/unsubscribe/i18n";
import { NewsletterUnsubscribeRepository } from "@/newsletter/unsubscribe/repository";

const MAX_UNSUBSCRIBE_BODY_CHARS = 160;
const MAX_UNSUBSCRIBE_BODY_LINES = 3;

const REPLY_PREFIX_PATTERN = /^(?:(?:re|fw|fwd|aw|sv|odp)\s*:\s*)+/iu;

const UNSUBSCRIBE_SUBJECT_PATTERN =
  /^(?:unsubscribe|opt[\s-]?out|abmelden|abbestellen|d[ée]sabonner|d[ée]sinscription|cancelar\s+suscripci[óo]n|darse\s+de\s+baja|disiscrivimi|annulla\s+iscrizione|wypisz(?:\s+mnie)?|cancelar\s+inscri[çc][ãa]o|descadastrar|odhl[áa]si[ťt](?:\s+odber)?|berhenti\s+berlangganan)[\s.!]*$/iu;

const UNSUBSCRIBE_PHRASE_PATTERN =
  /^(?:please\s+)?(?:unsubscribe(?:\s+me)?|opt[\s-]?out|remove(?:\s+me)?(?:\s+from(?:\s+(?:this|your|the))?\s+(?:mailing\s+)?list)?|stop\s+(?:emailing|mailing|sending(?:\s+me)?\s+(?:emails?|mails?))(?:\s+me)?|no\s+more\s+(?:emails?|mails?)|abmelden|bitte\s+abmelden|abbestellen|d[ée]sabonner|me\s+d[ée]sabonner|d[ée]sinscription|cancelar\s+suscripci[óo]n|darse\s+de\s+baja|darme\s+de\s+baja|disiscrivimi|annulla\s+iscrizione|wypisz(?:\s+mnie)?|cancelar\s+inscri[çc][ãa]o|descadastrar|odhl[áa]si[ťt](?:\s+odber)?|berhenti\s+berlangganan)(?:[\s,!.]+(?:please|thanks|thank\s+you|thx|bitte|danke|merci|gracias|grazie|dzi[ęe]kuj[ęe]|obrigado|obrigada|[ďd]akujem|terima\s+kasih|from\s+(?:this|your|the)\s+(?:mailing\s+)?list|from\s+(?:all\s+)?(?:emails?|mails?|marketing|newsletter)))*[\s.!]*$/iu;

/** Never swallow billing, subscription, account or bug inquiries as newsletter opt-outs. */
const SUPPORT_OR_BILLING_PATTERN =
  /\b(?:plan|billing|invoice|refund|payment|charge[ds]?|card|whop|stripe|cancel(?:lation)?\s+(?:my\s+)?(?:plan|sub|subscription|account)|delete\s+(?:my\s+)?account|bug|error|broken|help\s+me|support|credits?)\b/iu;

export function isInboundUnsubscribeRequest(input: {
  subject: string;
  body: string;
}): boolean {
  const body = input.body.replaceAll("\r\n", "\n").trim();
  const cleanSubject = input.subject
    .normalize("NFC")
    .replaceAll(/\s+/gu, " ")
    .trim()
    .replace(REPLY_PREFIX_PATTERN, "")
    .trim();

  if (body.length > MAX_UNSUBSCRIBE_BODY_CHARS || body.includes("?")) {
    return false;
  }
  const nonEmptyLines = body
    .split("\n")
    .map((line) => line.replaceAll(/\s+/gu, " ").trim())
    .filter((line) => line !== "");

  if (nonEmptyLines.length > MAX_UNSUBSCRIBE_BODY_LINES) {
    return false;
  }
  if (SUPPORT_OR_BILLING_PATTERN.test(body)) {
    return false;
  }

  const firstLine = nonEmptyLines[0] ?? "";
  if (firstLine !== "" && UNSUBSCRIBE_PHRASE_PATTERN.test(firstLine)) {
    return true;
  }
  return UNSUBSCRIBE_SUBJECT_PATTERN.test(cleanSubject);
}

export type InboundUnsubscribeOutcome =
  | { status: "unsubscribed" | "wouldUnsubscribe" | "alreadyUnsubscribed" }
  | { status: "failed"; error: string };

export async function processInboundUnsubscribe(
  input: {
    email: string;
    messageId: string;
    mailbox: string;
    subject: string;
    dryRun: boolean;
  },
  user: JwtPayloadType,
  logger: EndpointLogger,
): Promise<InboundUnsubscribeOutcome> {
  const email = input.email.trim().toLowerCase();
  const [existing] = await db
    .select({ status: newsletterSubscriptions.status })
    .from(newsletterSubscriptions)
    .where(
      and(
        platformNewsletterSubscription,
        eq(newsletterSubscriptions.email, email),
      ),
    )
    .limit(1);

  if (existing?.status === NewsletterSubscriptionStatus.UNSUBSCRIBED) {
    return { status: "alreadyUnsubscribed" };
  }
  if (input.dryRun) {
    return { status: "wouldUnsubscribe" };
  }

  const { t: unsubscribeT } =
    unsubscribeScopedTranslation.scopedT(defaultLocale);
  const result = await NewsletterUnsubscribeRepository.unsubscribe(
    { email },
    user,
    defaultLocale,
    logger,
    unsubscribeT,
  );
  if (!result.success) {
    return { status: "failed", error: result.message };
  }

  logger.info(
    "Support ticket mail sync: unsubscribed sender from inbound reply",
    {
      email,
      messageId: input.messageId,
      mailbox: input.mailbox,
      subject: input.subject,
    },
  );
  return { status: "unsubscribed" };
}
