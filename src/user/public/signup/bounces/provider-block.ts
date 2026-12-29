import { MailListFolder } from "@/messenger/system-mailbox/enum";
import { adminToolUrl } from "next-vibe/help-tool/shell/tool-url";
import "server-only";

import { and, eq, gte, inArray, lt, sql } from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import { db } from "next-vibe/database";
import { databaseFailureDiagnostics } from "next-vibe/database/error-diagnostics";
import { errorLogAlertState } from "next-vibe/logger/error-monitor/alert/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import { renderBurstAlertEmailHtml } from "@/credits/anti-farming/burst-alert-mail-html";
import { MessageChannel } from "@/messenger/accounts/enum";
import { getInternalMailLocale } from "@/messenger/internal-mail-locale";
import { emails } from "@/messenger/messages/db";
import { MessageStatus } from "@/messenger/messages/enum";
import { EmailSendingRepository } from "@/messenger/providers/email/smtp-client/email-sending/repository";

import { scopedTranslation } from "../i18n";
import { isMicrosoftConsumerMail } from "../microsoft-mail";
import type { FailedRecipient } from "./delivery-report";

const GROUP_WINDOW_MS = 60 * 60_000;
const ALERT_INTERVAL_MS = 6 * GROUP_WINDOW_MS;
const EXPLICIT_BLOCK_LOOKBACK_MS = 72 * GROUP_WINDOW_MS;
const RECIPIENT_THRESHOLD = 3;

interface DeliveryPolicy {
  provider: string;
  prefix: string;
  block: NonNullable<FailedRecipient["policy"]>["block"];
  reason: string;
}

export function deliveryPolicy(
  failure: FailedRecipient,
): DeliveryPolicy | null {
  if (!failure.policy) {
    return null;
  }
  const identity = deliveryPolicyIdentity(failure.recipient);
  const { status, block } = failure.policy;
  return identity
    ? { ...identity, block, reason: [status, block].filter(Boolean).join(" ") }
    : null;
}

function deliveryPolicyIdentity(
  recipient: string,
): Pick<DeliveryPolicy, "provider" | "prefix"> | null {
  const domain = recipient.slice(recipient.lastIndexOf("@") + 1);
  if (!/^[a-z0-9][a-z0-9.-]{0,252}$/.test(domain)) {
    return null;
  }
  const provider = isMicrosoftConsumerMail(recipient) ? "outlook.com" : domain;
  return { provider, prefix: `SMTP policy rejection (${provider}): ` };
}

/** Reuse the sanitized DSN stored against the exact outgoing dispatch. */
export async function readDeliveryPolicyReceipt(
  email: string,
  messageId: string,
  pendingId: string,
  logger: EndpointLogger,
): Promise<{
  provider: string;
  smtpStatus: string;
  block: string | null;
} | null> {
  const recipient = email.toLowerCase();
  const identity = deliveryPolicyIdentity(recipient);
  if (!identity) {
    return null;
  }
  const bareId = messageId.replace(/^<(.+)>$/, "$1");
  const rows = await db
    .select({ error: emails.error })
    .from(emails)
    .where(
      and(
        inArray(emails.messageId, [bareId, `<${bareId}>`]),
        eq(sql`lower(${emails.recipientEmail})`, recipient),
        eq(emails.channel, MessageChannel.EMAIL),
        eq(emails.status, MessageStatus.BOUNCED),
      ),
    )
    .limit(2)
    .catch((error: Error) => {
      logger.warn("Could not read the signup delivery policy receipt", {
        pendingId,
        provider: identity.provider,
        ...databaseFailureDiagnostics(error),
      });
      return [];
    });
  const error = rows.length === 1 ? rows[0]?.error : null;
  const match = error?.startsWith(identity.prefix)
    ? /^([45]\.\d{1,3}\.\d{1,3})(?: (S3150|sender-blocklisted))?$/.exec(
        error.slice(identity.prefix.length),
      )
    : null;
  return match?.[1]
    ? {
        provider: identity.provider,
        smtpStatus: match[1],
        block: match[2] ?? null,
      }
    : null;
}

export async function alertOnDeliveryBlock(
  policy: DeliveryPolicy,
  recipients: { platform: string; ops: string | undefined },
  receipt: { receivedAt: Date; templateId: string | null },
  logger: EndpointLogger,
): Promise<void> {
  const now = new Date();
  const floor = new Date(
    now.getTime() -
      (policy.block ? EXPLICIT_BLOCK_LOOKBACK_MS : GROUP_WINDOW_MS),
  );
  if (receipt.receivedAt < floor) {
    return;
  }
  const [matching] = await db
    .select({
      count: sql<number>`count(DISTINCT lower(${emails.recipientEmail}))::int`,
      sameReasonCount: sql<number>`count(DISTINCT lower(${emails.recipientEmail})) filter (
        where ${emails.error} = ${policy.prefix + policy.reason}
      )::int`,
      firstBounceAt: sql<Date | null>`min(${emails.bouncedAt})`.mapWith(
        emails.bouncedAt,
      ),
      lastBounceAt: sql<Date | null>`max(${emails.bouncedAt})`.mapWith(
        emails.bouncedAt,
      ),
    })
    .from(emails)
    .where(
      and(
        eq(emails.status, MessageStatus.BOUNCED),
        gte(emails.bouncedAt, floor),
        sql`starts_with(${emails.error}, ${policy.prefix})`,
      ),
    );
  const affected = matching?.count ?? 0;
  if (!policy.block && affected < RECIPIENT_THRESHOLD) {
    return;
  }
  const id = `mail-delivery-policy:${policy.provider}`;
  const [claim] = await db
    .insert(errorLogAlertState)
    .values({ id, lastAttemptAt: now })
    .onConflictDoUpdate({
      target: errorLogAlertState.id,
      set: { lastAttemptAt: now },
      setWhere: lt(
        errorLogAlertState.lastAttemptAt,
        new Date(now.getTime() - ALERT_INTERVAL_MS),
      ),
    })
    .returning({ id: errorLogAlertState.id });
  if (!claim) {
    return;
  }
  logger.error(`Email delivery blocked by ${policy.provider}`, {
    reason: policy.reason,
    smtpPolicyBlock: policy.block,
    affectedRecipients: affected,
    sameReasonRecipients: matching?.sameReasonCount ?? 0,
    firstBounceAgeMs: matching?.firstBounceAt
      ? now.getTime() - matching.firstBounceAt.getTime()
      : null,
    lastBounceAgeMs: matching?.lastBounceAt
      ? now.getTime() - matching.lastBounceAt.getTime()
      : null,
    affectedWindowMs: now.getTime() - floor.getTime(),
    triggeringTemplateId: receipt.templateId,
    reportAgeMs: Math.max(0, now.getTime() - receipt.receivedAt.getTime()),
  });
  const locale = getInternalMailLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const reason = t(
    policy.block ? "bounceSync.alertBlocklisted" : "bounceSync.alertPolicy",
    {
      code: policy.reason,
    },
  );
  const subject = t("bounceSync.alertSubject", { provider: policy.provider });
  const body = t("bounceSync.alertBody", {
    provider: policy.provider,
    reason,
    count: Math.max(affected, 1),
  });
  const href = adminToolUrl(
    coreEnv.NEXT_PUBLIC_APP_URL,
    locale,
    "system-mail-inbox",
    { folder: MailListFolder.INBOX, search: "mailer-daemon" },
  );
  const action = t("bounceSync.action");
  const label = t("bounceSync.openInbox");
  const sent = await EmailSendingRepository.sendEmail(
    {
      toEmail: recipients.platform,
      ccEmail:
        recipients.ops === recipients.platform ? undefined : recipients.ops,
      toName: "",
      locale,
      subject,
      text: [body, action, `${label}: ${href}`].join("\n\n"),
      html: renderBurstAlertEmailHtml({
        subject,
        body,
        locale,
        action,
        buttons: [{ label, href }],
      }),
      skipRateLimitCheck: true,
      singleAttempt: { fromEmail: recipients.platform },
    },
    logger,
    locale,
  );
  if (!sent.success) {
    logger.error("Could not send grouped email delivery alert", {
      provider: policy.provider,
      errorType: sent.errorType.errorKey,
    });
  }
}
