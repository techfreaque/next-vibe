import "server-only";

import {
  and,
  desc,
  eq,
  exists,
  gte,
  inArray,
  isNotNull,
  isNull,
  lt,
  lte,
  or,
  sql,
} from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import {
  type CountryLanguage,
  LanguagesArr,
} from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { Environment } from "next-vibe/env/env-util";
import type { EndpointLogger } from "next-vibe/logger/types";

import { ticketMailSyncEnv } from "@/contact/tickets/mail-sync/env";
import { resolveSupportMailbox } from "@/contact/tickets/mail-sync/mailboxes";
import { configScopedTranslation } from "@/env/i18n";
import { recordLifecycleDeliveryReport } from "@/leads/lifecycle/delivery-reports";
import { messengerAccounts } from "@/messenger/accounts/db";
import {
  CampaignType,
  MessageChannel,
  MessengerAccountStatus,
  MessengerProvider,
} from "@/messenger/accounts/enum";
import { messengerEnv } from "@/messenger/env";
import { emails } from "@/messenger/messages/db";
import { MessageStatus } from "@/messenger/messages/enum";
import {
  normalizeRecipientAddress,
  type RecipientDeliveryEvidence,
  recordRecipientDeliveryFailure,
} from "@/messenger/messages/recipient-delivery";
import { imapClientEnv } from "@/messenger/providers/email/imap-client/env";
import type { SystemMailboxConfig } from "@/messenger/system-mailbox/config";
import { systemMailboxEnv } from "@/messenger/system-mailbox/env";
import {
  describeImapFailure,
  visitDeliveryReports,
} from "@/messenger/system-mailbox/imap-ops";
import { PLATFORM_SENDER } from "@/messenger/system-mailbox/platform-send";
import { recordNewsletterComplaint } from "@/newsletter/complaint";

import { accountEmailChallenges } from "../../verify-email/db";
import { scopedTranslation as verifyTranslation } from "../../verify-email/i18n";
import { SignupBounceReason } from "../bounce-reason";
import { pendingSignups, signupEvents } from "../db";
import { cachedMx } from "../disposable-mx";
import { caseFoldedEmailSql, reportedRecipientSql } from "../email-guard";
import { emailDomain } from "../email-identity";
import { SignupEventType } from "../event-type";
import { bounceDedupeKey, recordExpiredSignups } from "../events";
import { scopedTranslation, type SignupT } from "../i18n";
import type { SignupBounceSyncResponse } from "./definition";
import {
  type DeliveryReport,
  isRecipientDeliveryFailure,
} from "./delivery-report";
import { DeliveryReportParser } from "./delivery-report-parser";
import { signupMailboxConfigs } from "./mailbox";
import { alertOnDeliveryBlock, deliveryPolicy } from "./provider-block";

const MINUTE = 60_000;
const LOOKBACK = 7 * 24 * 60 * MINUTE;

export const isSignupBounceProductionInstance =
  coreEnv.NODE_ENV === Environment.PRODUCTION && !coreEnv.IS_PREVIEW_MODE;

// Once per process: the task runs every minute.
const warnedHostSources = new Set<string>();

interface DeliveryMailbox {
  address: string;
  configs: SystemMailboxConfig["imap"][];
}

async function loadMailboxes(
  logger: EndpointLogger,
): Promise<DeliveryMailbox[]> {
  // Signup uses the SMTP sender selected for CampaignType.SYSTEM. The
  // ops mailbox row (isSystem) is a separate sender with separate credentials.
  const accounts = await db
    .select()
    .from(messengerAccounts)
    .where(
      and(
        eq(messengerAccounts.channel, MessageChannel.EMAIL),
        eq(messengerAccounts.provider, MessengerProvider.SMTP),
        eq(messengerAccounts.status, MessengerAccountStatus.ACTIVE),
        eq(messengerAccounts.isSystem, false),
        sql`${messengerAccounts.campaignTypes} @> ${JSON.stringify([CampaignType.SYSTEM])}`,
        isNotNull(messengerAccounts.smtpFromEmail),
      ),
    )
    .orderBy(desc(messengerAccounts.priority));

  const [account] = accounts;
  const lifecycleAccount = accounts.find(
    (candidate) => candidate.smtpFromEmail?.toLowerCase() === PLATFORM_SENDER,
  );
  const address = (
    account?.smtpFromEmail ?? messengerEnv.EMAIL_FROM_EMAIL
  )?.toLowerCase();
  const opsAddress = systemMailboxEnv.THEA_MAIL_ADDRESS?.toLowerCase();
  const support = resolveSupportMailbox(
    ticketMailSyncEnv,
    systemMailboxEnv.THEA_MAIL_HOST,
  );
  const envMatches =
    address !== undefined &&
    (!messengerEnv.EMAIL_FROM_EMAIL ||
      address === messengerEnv.EMAIL_FROM_EMAIL.toLowerCase());
  const legacyMatches = imapClientEnv.IMAP_SEED_EMAIL
    ? address === imapClientEnv.IMAP_SEED_EMAIL.toLowerCase()
    : envMatches;

  const mailboxes = new Map<
    string,
    Parameters<typeof signupMailboxConfigs>[0][number][]
  >();
  const add = (
    mailboxAddress: string | undefined,
    ...candidates: Parameters<typeof signupMailboxConfigs>[0]
  ): void => {
    if (mailboxAddress) {
      mailboxes.set(mailboxAddress, [
        ...(mailboxes.get(mailboxAddress) ?? []),
        ...candidates,
      ]);
    }
  };
  if (support) {
    add(support.address, { source: "support mailbox", ...support.imap });
  }
  add(
    address,
    {
      source: "messenger_accounts.imap_host",
      host: account?.imapHost,
      username: account?.imapUsername,
      password: account?.imapPassword,
      port: account?.imapPort,
      secure: account?.imapSecure,
    },
    {
      source: "IMAP_HOST",
      host: envMatches ? messengerEnv.IMAP_HOST : undefined,
      username: messengerEnv.IMAP_USER,
      password: messengerEnv.IMAP_PASS,
      port: messengerEnv.IMAP_PORT,
      secure: messengerEnv.IMAP_SECURE,
    },
    {
      source: "IMAP_SEED_HOST",
      host: legacyMatches ? imapClientEnv.IMAP_SEED_HOST : undefined,
      username: imapClientEnv.IMAP_SEED_USERNAME,
      password: imapClientEnv.IMAP_SEED_PASSWORD,
      port: imapClientEnv.IMAP_SEED_PORT,
      secure: imapClientEnv.IMAP_SEED_SECURE,
    },
    {
      source: "messenger_accounts.smtp_host",
      host: account?.smtpHost,
      username: account?.smtpUsername,
      password: account?.smtpPassword,
    },
    {
      source: "EMAIL_HOST",
      host: envMatches ? messengerEnv.EMAIL_HOST : undefined,
      username: messengerEnv.EMAIL_USER,
      password: messengerEnv.EMAIL_PASS,
    },
  );
  if (lifecycleAccount && lifecycleAccount.id !== account?.id) {
    add(
      PLATFORM_SENDER,
      {
        source: "lifecycle account IMAP",
        host: lifecycleAccount.imapHost,
        username: lifecycleAccount.imapUsername,
        password: lifecycleAccount.imapPassword,
        port: lifecycleAccount.imapPort,
        secure: lifecycleAccount.imapSecure,
      },
      {
        source: "lifecycle account SMTP login",
        host: lifecycleAccount.smtpHost,
        username: lifecycleAccount.smtpUsername,
        password: lifecycleAccount.smtpPassword,
      },
    );
  }
  add(opsAddress, {
    source: "THEA_MAIL_HOST",
    host: systemMailboxEnv.THEA_MAIL_HOST,
    username: systemMailboxEnv.THEA_MAIL_ADDRESS,
    password: systemMailboxEnv.THEA_MAIL_PASSWORD,
  });
  return [...mailboxes].map(([mailboxAddress, candidates]) => ({
    address: mailboxAddress,
    configs: signupMailboxConfigs(candidates, (source) => {
      if (!warnedHostSources.has(source)) {
        warnedHostSources.add(source);
        logger.warn("Delivery report sync skipped an invalid IMAP hostname", {
          source,
        });
      }
    }),
  }));
}

const BOUNCED_ROW = {
  id: pendingSignups.id,
  email: pendingSignups.email,
  leadId: pendingSignups.leadId,
  sentAt: pendingSignups.sentAt,
};

/** One BOUNCED funnel event per dispatch (a refined reason never re-counts). */
async function recordBounces(
  rows: ReadonlyArray<{ id: string; leadId: string; sentAt: Date }>,
  receivedAt: Date,
): Promise<void> {
  if (rows.length === 0) {
    return;
  }
  await db
    .insert(signupEvents)
    .values(
      rows.map((row) => ({
        leadId: row.leadId,
        pendingId: row.id,
        type: SignupEventType.BOUNCED,
        occurredAt: receivedAt,
        dedupeKey: bounceDedupeKey(row.id, row.sentAt),
      })),
    )
    .onConflictDoNothing();
}

/**
 * Whether a returned subject is a signup challenge in this locale. The
 * current subject carries the six-digit code; the plain "confirm" subject is
 * what every challenge used before 2026-11-27 (DSNs can arrive days later).
 */
function isSignupChallengeSubject(
  subject: string,
  locale: CountryLanguage,
): boolean {
  const { t } = scopedTranslation.scopedT(locale);
  const appName = configScopedTranslation.scopedT(locale).t("appName");
  if (
    t("confirmation.link") === subject ||
    t("reminder.subject", { appName }) === subject
  ) {
    return true;
  }
  const marker = "\u0000";
  const [prefix, suffix] = t("confirmation.subject", {
    code: marker,
    appName,
  }).split(marker);
  if (prefix === undefined || suffix === undefined) {
    return false;
  }
  return (
    subject.length === prefix.length + 6 + suffix.length &&
    subject.startsWith(prefix) &&
    subject.endsWith(suffix) &&
    /^\d{6}$/.test(subject.slice(prefix.length, prefix.length + 6))
  );
}

/**
 * The relay's word that a domain does not resolve could also be a fault of the
 * relay's own resolver. Keep it only when this server finds no mail server either.
 */
export async function confirmUnresolvedDomains(
  report: DeliveryReport,
): Promise<DeliveryReport> {
  const failures = await Promise.all(
    report.failures.map(async (failure) => {
      if (!failure.domainUnresolved) {
        return failure;
      }
      const domain = emailDomain(failure.recipient);
      const hosts = domain ? await cachedMx(domain) : null;
      return hosts?.length
        ? { ...failure, domainUnresolved: undefined }
        : failure;
    }),
  );
  return { ...report, failures };
}

export async function recordSignupDeliveryReport(
  report: DeliveryReport,
  receivedAt: Date,
  mailboxAddress: string,
  logger?: EndpointLogger,
): Promise<number> {
  let marked = 0;
  const { sentAt, sender, subject } = report;
  if (
    sender &&
    normalizeRecipientAddress(sender) !==
      normalizeRecipientAddress(mailboxAddress)
  ) {
    return 0;
  }
  const messageId = report.messageId ?? report.envelopeMessageId;
  const accountSubjects = LanguagesArr.map((language) =>
    verifyTranslation.scopedT(`${language}-GLOBAL`).t("title"),
  );
  for (const failure of report.failures) {
    const { reason, temporary, delayed } = failure;
    const { recipient } = failure;
    if (delayed) {
      // The page already turns to "not delivered" once the address is
      // suppressed. Say why: only the person can empty a full mailbox.
      if (messageId && reason === SignupBounceReason.MAILBOX_FULL) {
        const explained = await db
          .update(pendingSignups)
          .set({ bounceReason: reason })
          .where(
            and(
              reportedRecipientSql(pendingSignups.email, recipient),
              inArray(pendingSignups.messageId, [
                messageId,
                messageId.slice(1, -1),
              ]),
              isNull(pendingSignups.bounceReason),
            ),
          )
          .returning({ id: pendingSignups.id });
        marked += explained.length;
      }
      continue;
    }
    const suppress = isRecipientDeliveryFailure(failure);
    const evidence: RecipientDeliveryEvidence = {
      source: "signup-report",
      reason,
      temporary: temporary === true,
      delayed: false,
      matchMethod: messageId ? "message-id" : "subject-and-date",
    };
    // The address we mailed, which can differ from the one in the report.
    const suppressMailed = async (
      rows: ReadonlyArray<{ email: string }>,
    ): Promise<void> => {
      if (!suppress) {
        return;
      }
      for (const email of new Set(rows.map((row) => row.email))) {
        await recordRecipientDeliveryFailure(
          email,
          receivedAt,
          undefined,
          logger,
          evidence,
        );
      }
    };
    // A sender block (Microsoft S3150, a listed sending IP) rejected our
    // server, not the address. A bounced challenge never rotates, so it
    // locked the account out of every new code once the block was gone
    // (prod 2026-12-19: a hotmail.com.tr account, challenge bounced on
    // 12-17 by S3150). The challenge records a failed delivery instead,
    // which a resend can replace.
    const challengeSoft =
      temporary ||
      reason === SignupBounceReason.MAILBOX_FULL ||
      failure.policy?.block !== undefined;
    const challengeStatus = challengeSoft
      ? { deliveryFailed: true }
      : { bounced: true };
    const accountAddress = reportedRecipientSql(
      accountEmailChallenges.email,
      recipient,
    );
    const recipientAndTime = and(
      reportedRecipientSql(pendingSignups.email, recipient),
      lte(pendingSignups.sentAt, new Date(receivedAt.getTime() + 999)),
    );
    const needsReason = or(
      isNull(pendingSignups.bounceReason),
      reason === SignupBounceReason.OTHER
        ? undefined
        : eq(pendingSignups.bounceReason, SignupBounceReason.OTHER),
    );
    if (messageId) {
      const ids = [messageId, messageId.slice(1, -1)];
      // A permanent DSN can arrive after a resend has replaced the current ID.
      const previousDispatch = challengeSoft
        ? undefined
        : exists(
            db
              .select({ id: emails.id })
              .from(emails)
              .where(
                and(
                  inArray(emails.messageId, ids),
                  reportedRecipientSql(emails.recipientEmail, recipient),
                  inArray(emails.subject, accountSubjects),
                ),
              ),
          );
      const bounced = await db
        .update(accountEmailChallenges)
        .set(challengeStatus)
        .where(
          and(
            accountAddress,
            eq(accountEmailChallenges.bounced, false),
            challengeSoft
              ? eq(accountEmailChallenges.deliveryFailed, false)
              : undefined,
            or(
              inArray(accountEmailChallenges.messageId, ids),
              previousDispatch,
            ),
          ),
        )
        .returning({ email: accountEmailChallenges.email });
      marked += bounced.length;
      const matched = await db
        .update(pendingSignups)
        .set({ ...challengeStatus, bounceReason: reason })
        .where(
          and(
            recipientAndTime,
            inArray(pendingSignups.messageId, [
              messageId,
              messageId.slice(1, -1),
            ]),
            needsReason,
          ),
        )
        .returning(BOUNCED_ROW);
      await suppressMailed([...matched, ...bounced]);
      await recordBounces(matched, receivedAt);
      marked += matched.length;
      continue;
    }
    if (
      !sentAt ||
      sentAt > receivedAt ||
      sender !== mailboxAddress ||
      !subject
    ) {
      continue;
    }
    if (accountSubjects.some((translated) => translated === subject)) {
      const bounced = await db
        .update(accountEmailChallenges)
        .set(challengeStatus)
        .where(
          and(
            accountAddress,
            eq(accountEmailChallenges.bounced, false),
            challengeSoft
              ? eq(accountEmailChallenges.deliveryFailed, false)
              : undefined,
            isNotNull(accountEmailChallenges.messageId),
            gte(
              accountEmailChallenges.sentAt,
              new Date(sentAt.getTime() - 45_000),
            ),
            lte(
              accountEmailChallenges.sentAt,
              new Date(sentAt.getTime() + 999),
            ),
          ),
        )
        .returning({ email: accountEmailChallenges.email });
      await suppressMailed(bounced);
      marked += bounced.length;
    }
    // A returned original Date can identify a dispatch when the DSN omitted
    // its ID. Keep the window shorter than the per-address resend cooldown.
    const matches = await db
      .select({
        id: pendingSignups.id,
        tokenHash: pendingSignups.tokenHash,
        locale: pendingSignups.locale,
      })
      .from(pendingSignups)
      .where(
        and(
          recipientAndTime,
          isNotNull(pendingSignups.messageId),
          gte(pendingSignups.sentAt, new Date(sentAt.getTime() - 45_000)),
          lte(pendingSignups.sentAt, new Date(sentAt.getTime() + 999)),
        ),
      )
      .limit(2);
    const [match] = matches;
    if (
      matches.length !== 1 ||
      !isSignupChallengeSubject(subject, match.locale)
    ) {
      continue;
    }
    const updated = await db
      .update(pendingSignups)
      .set({ ...challengeStatus, bounceReason: reason })
      .where(
        and(
          eq(pendingSignups.id, match.id),
          eq(pendingSignups.tokenHash, match.tokenHash),
          needsReason,
        ),
      )
      .returning(BOUNCED_ROW);
    await suppressMailed(updated);
    await recordBounces(updated, receivedAt);
    marked += updated.length;
  }
  return marked;
}

/** The reason as `emails.error` stores it. */
function storedReason(reason: string): string {
  return reason.split(".").at(-1) ?? reason;
}

/** Between two mails, so that one outage of a mail server counts once. */
const GIVE_UP_GAP_MS = 24 * 60 * 60_000;

/** The mail to this address before `outbound` was given up as well. */
async function lastMailWasGivenUp(outbound: {
  recipient: string;
  sentAt: Date | null;
}): Promise<boolean> {
  if (!outbound.sentAt) {
    return false;
  }
  const [previous] = await db
    .select({
      status: emails.status,
      error: emails.error,
      sentAt: emails.sentAt,
    })
    .from(emails)
    .where(
      and(
        eq(emails.recipientEmail, outbound.recipient),
        eq(emails.channel, MessageChannel.EMAIL),
        isNull(emails.uid),
        lt(emails.sentAt, outbound.sentAt),
      ),
    )
    .orderBy(desc(emails.sentAt))
    .limit(1);
  return (
    previous?.status === MessageStatus.FAILED &&
    previous.error === storedReason(SignupBounceReason.OTHER) &&
    previous.sentAt !== null &&
    outbound.sentAt.getTime() - previous.sentAt.getTime() >= GIVE_UP_GAP_MS
  );
}

export async function recordOutgoingDeliveryFailures(
  report: DeliveryReport,
  receivedAt: Date,
  mailboxAddress: string,
  /** Only the live instance reports a provider that refuses our mail. */
  alerts: boolean,
  logger: EndpointLogger,
): Promise<number> {
  const { messageId, envelopeMessageId, sentAt, subject, sender } = report;
  const mailbox = normalizeRecipientAddress(mailboxAddress);
  if (sender && normalizeRecipientAddress(sender) !== mailbox) {
    return 0;
  }
  const ids = [messageId, envelopeMessageId].flatMap((id) =>
    id ? [id, id.slice(1, -1)] : [],
  );
  let marked = 0;
  for (const failure of report.failures) {
    const { recipient } = failure;
    const policy = deliveryPolicy(failure);
    const recipientFailure = isRecipientDeliveryFailure(failure);
    const match = and(
      eq(emails.channel, MessageChannel.EMAIL),
      isNull(emails.uid),
      eq(caseFoldedEmailSql(emails.senderEmail), mailbox),
      reportedRecipientSql(emails.recipientEmail, recipient),
      or(
        lte(emails.sentAt, new Date(receivedAt.getTime() + 999)),
        ids.length
          ? and(
              isNull(emails.sentAt),
              eq(emails.status, MessageStatus.PENDING),
              sql`${emails.metadata}->>'recoverableKey' is not null`,
              lte(emails.updatedAt, new Date(receivedAt.getTime() + 999)),
            )
          : undefined,
      ),
    );
    const identity = ids.length
      ? inArray(emails.messageId, ids)
      : sentAt && subject && sender
        ? and(
            eq(emails.subject, subject),
            gte(emails.sentAt, new Date(sentAt.getTime() - 45_000)),
            lte(emails.sentAt, new Date(sentAt.getTime() + 999)),
          )
        : undefined;
    if (!identity) {
      continue;
    }
    const outgoing = await db
      .select({
        id: emails.id,
        recipient: emails.recipientEmail,
        sentAt: emails.sentAt,
        templateId: emails.templateId,
        relayQueueId: sql<
          string | null
        >`${emails.metadata}->>'smtpRelayQueueId'`,
      })
      .from(emails)
      .where(and(match, identity))
      .limit(2);
    const [outbound] = outgoing;
    if (outgoing.length > 1) {
      logger.error("Outgoing delivery report matches multiple messages", {
        matchMethod: ids.length ? "message-id" : "subject-and-date",
        reason: failure.reason,
        smtpDelayed: failure.delayed === true,
        smtpPolicyBlock: failure.policy?.block,
      });
      continue;
    }
    if (!outbound) {
      if (!failure.delayed || !ids.length || !recipientFailure) {
        continue;
      }
      // The challenge can retain the SMTP Message-ID even when the outbound
      // ledger row is missing. A delay is an address-level signal only.
      const receivedBy = new Date(receivedAt.getTime() + 999);
      const [signup, accountChallenge] = await Promise.all([
        db
          .select({ email: pendingSignups.email })
          .from(pendingSignups)
          .where(
            and(
              reportedRecipientSql(pendingSignups.email, recipient),
              inArray(pendingSignups.messageId, ids),
              lte(pendingSignups.sentAt, receivedBy),
            ),
          )
          .limit(1),
        db
          .select({ email: accountEmailChallenges.email })
          .from(accountEmailChallenges)
          .where(
            and(
              reportedRecipientSql(accountEmailChallenges.email, recipient),
              inArray(accountEmailChallenges.messageId, ids),
              lte(accountEmailChallenges.sentAt, receivedBy),
            ),
          )
          .limit(1),
      ]);
      const [challenge] = [...signup, ...accountChallenge];
      if (challenge) {
        await recordRecipientDeliveryFailure(
          challenge.email,
          receivedAt,
          undefined,
          logger,
          {
            source: "outbound-report",
            reason: failure.reason,
            temporary: failure.temporary === true,
            delayed: true,
            matchMethod: "challenge-id",
          },
        );
        marked++;
      }
      continue;
    }
    if (!outbound.sentAt) {
      // An exact delivery report proves the relay accepted a submission whose reply was lost.
      await db
        .update(emails)
        .set({ sentAt: emails.updatedAt, status: MessageStatus.SENT })
        .where(
          and(
            eq(emails.id, outbound.id),
            isNull(emails.sentAt),
            eq(emails.status, MessageStatus.PENDING),
            inArray(emails.messageId, ids),
          ),
        );
    }
    // Keep an explicit sender block on the failed message and its provider
    // alert. It does not establish an address-level delivery failure. Neither
    // does one mail given up for a temporary cause, but the second in a row
    // does (prod ny67dytpapJ8Py-K: three in eleven days, mailed on and on).
    const suppress =
      recipientFailure ||
      (!failure.delayed &&
        !policy &&
        failure.temporary === true &&
        (await lastMailWasGivenUp(outbound)));
    if (suppress) {
      await recordRecipientDeliveryFailure(
        outbound.recipient,
        receivedAt,
        undefined,
        logger,
        {
          source: "outbound-report",
          reason: failure.reason,
          temporary: failure.temporary === true,
          delayed: failure.delayed === true,
          matchMethod: ids.length ? "message-id" : "subject-and-date",
        },
      );
    }
    if (failure.delayed) {
      // The relay is still responsible for this accepted message. A delay
      // receipt records queue state without terminating the dispatch.
      await db
        .update(emails)
        .set({
          metadata: sql`(coalesce(${emails.metadata}::jsonb, '{}'::jsonb) || '{"smtpDeliveryDelayed":true}'::jsonb)::json`,
        })
        .where(
          and(
            eq(emails.id, outbound.id),
            eq(emails.status, MessageStatus.SENT),
            isNull(emails.bouncedAt),
            isNull(emails.deliveredAt),
            sql`${emails.metadata}->>'smtpDeliveryDelayed' is distinct from 'true'`,
          ),
        );
      marked++;
      // The queue may retry a refused sender for days: say so at the first
      // delay, not when the mail is given up.
      if (policy?.block && alerts) {
        await alertOnDeliveryBlock(
          policy,
          { receivedAt, templateId: outbound.templateId },
          logger,
        );
      }
      continue;
    }
    // Action: failed is final for this dispatch, even if the underlying
    // cause was temporary (for example 5.4.7 after the relay stopped retrying).
    // A refused sender counts as bounced whatever status carried it: the
    // provider alert counts bounced mails.
    const soft =
      !failure.policy?.block &&
      (failure.temporary === true ||
        failure.reason === SignupBounceReason.MAILBOX_FULL);
    const status = soft ? MessageStatus.FAILED : MessageStatus.BOUNCED;
    const reason = policy
      ? `${policy.prefix}${policy.reason}`
      : storedReason(failure.reason);
    const updated = await db
      .update(emails)
      .set({
        status,
        ...(soft
          ? {}
          : {
              bouncedAt: sql`coalesce(${emails.bouncedAt}, ${receivedAt.toISOString()}::timestamp)`,
            }),
        error: reason,
        metadata: sql`(coalesce(${emails.metadata}::jsonb, '{}'::jsonb) - 'smtpDeliveryDelayed')::json`,
      })
      .where(
        and(
          eq(emails.id, outbound.id),
          isNull(emails.deliveredAt),
          soft ? isNull(emails.bouncedAt) : undefined,
          or(
            soft ? undefined : isNull(emails.bouncedAt),
            sql`${emails.status} is distinct from ${status}`,
            sql`${emails.error} is distinct from ${reason}`,
          ),
        ),
      )
      .returning({ templateId: emails.templateId });
    const [receipt] = updated;
    if (receipt && !suppress) {
      logger.error("SMTP delivery failed after relay acceptance", {
        reason: failure.reason,
        temporaryCause: soft,
        smtpStatus: failure.policy?.status ?? failure.smtpStatus,
        deliveryStatus: failure.deliveryStatus,
        remoteSmtpStatus: failure.remoteSmtpStatus,
        smtpPolicyBlock: failure.policy?.block,
        recipientDomain: failure.recipient.split("@").at(1),
        occurrenceEvidence: {
          dispatchId: outbound.id,
          reportingMta: report.reportingMta ?? null,
          relayQueueId: report.relayQueueId ?? outbound.relayQueueId,
          remoteMta: failure.remoteMta ?? null,
          relayConnectFailure: failure.relayConnectFailure ?? null,
          dispatchAgeMs:
            outbound.sentAt && receivedAt >= outbound.sentAt
              ? receivedAt.getTime() - outbound.sentAt.getTime()
              : null,
          reportMailboxLagMs:
            report.reportedAt && receivedAt >= report.reportedAt
              ? receivedAt.getTime() - report.reportedAt.getTime()
              : null,
          remoteSmtpStatus: failure.remoteSmtpStatus ?? null,
          remoteEnhancedStatus: failure.remoteEnhancedStatus ?? null,
          remoteGreetingRefusal: failure.remoteGreetingRefusal ?? null,
          deliveryStatus: failure.deliveryStatus ?? null,
        },
      });
    }
    if (receipt && policy && alerts) {
      await alertOnDeliveryBlock(
        policy,
        { receivedAt, templateId: receipt.templateId },
        logger,
      );
    }
    marked += updated.length;
  }
  return marked;
}

export async function recordOutgoingDeliverySuccess(
  report: DeliveryReport,
  receivedAt: Date,
  mailboxAddress: string,
  logger: EndpointLogger,
): Promise<number> {
  const { delivery, messageId, envelopeMessageId, reportedAt, sender } = report;
  const mailbox = normalizeRecipientAddress(mailboxAddress);
  if (!delivery || (sender && normalizeRecipientAddress(sender) !== mailbox)) {
    return 0;
  }
  const ids = [messageId, envelopeMessageId].flatMap((id) =>
    id ? [id, id.slice(1, -1)] : [],
  );
  const lastPossibleSubmission = new Date(receivedAt.getTime() + 999);
  const deliveredAt =
    reportedAt && reportedAt < receivedAt ? reportedAt : receivedAt;
  let marked = 0;
  for (const recipient of delivery.recipients) {
    const match = and(
      eq(emails.channel, MessageChannel.EMAIL),
      isNull(emails.uid),
      eq(caseFoldedEmailSql(emails.senderEmail), mailbox),
      reportedRecipientSql(emails.recipientEmail, recipient),
      ids.length ? inArray(emails.messageId, ids) : isNotNull(emails.messageId),
      sql`${emails.metadata}->>'smtpEnvelopeId' = ${delivery.envelopeId}`,
    );
    const candidates = await db
      .select({ id: emails.id })
      .from(emails)
      .where(match)
      .limit(2);
    if (candidates.length > 1) {
      logger.error("Outgoing delivery report matches multiple messages", {
        outcome: "delivered",
      });
      continue;
    }
    const [candidate] = candidates;
    if (!candidate) {
      continue;
    }
    const updated = await db
      .update(emails)
      .set({
        status: MessageStatus.DELIVERED,
        deliveredAt,
        sentAt: sql`coalesce(${emails.sentAt}, ${emails.updatedAt})`,
        deliveryTimeMs: sql`greatest(0, extract(epoch from (${deliveredAt.toISOString()}::timestamp - coalesce(${emails.sentAt}, ${emails.updatedAt}))) * 1000)::int`,
        metadata: sql`(coalesce(${emails.metadata}::jsonb, '{}'::jsonb) - 'smtpDeliveryDelayed')::json`,
      })
      .where(
        and(
          eq(emails.id, candidate.id),
          match,
          isNull(emails.deliveredAt),
          isNull(emails.bouncedAt),
          or(
            and(
              eq(emails.status, MessageStatus.SENT),
              lte(emails.sentAt, lastPossibleSubmission),
            ),
            and(
              isNull(emails.sentAt),
              eq(emails.status, MessageStatus.PENDING),
              sql`${emails.metadata}->>'recoverableKey' is not null`,
              lte(emails.updatedAt, lastPossibleSubmission),
            ),
          ),
        ),
      )
      .returning({ id: emails.id });
    marked += updated.length;
  }
  return marked;
}

export async function syncSignupBounces(
  logger: EndpointLogger,
  t: SignupT,
): Promise<ResponseType<SignupBounceSyncResponse>> {
  if (!isSignupBounceProductionInstance) {
    return fail({
      message: t("bounceSync.productionOnly"),
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
  }
  await recordExpiredSignups(logger);
  try {
    const mailboxes = await loadMailboxes(logger);
    const ops = systemMailboxEnv.THEA_MAIL_ADDRESS?.toLowerCase();
    const now = Date.now();
    const since = new Date(now - LOOKBACK);
    const outcomes = await Promise.all(
      mailboxes.map(async (mailbox) => {
        let marked = 0;
        const parser = new DeliveryReportParser();
        const connectionFailures: Array<
          ReturnType<typeof describeImapFailure> & {
            attempt: number;
            elapsedMs: number;
            budgetMs: number;
          }
        > = [];
        const scanned = await visitDeliveryReports(
          mailbox.configs,
          (config, error, timing) => {
            connectionFailures.push({
              ...describeImapFailure(config, error),
              ...timing,
            });
          },
          since,
          async ({ uid, raw, receivedAt }) => {
            const parsed = await parser.parse(raw).catch((error: Error) => {
              logger.error("Could not parse a delivery report", {
                uid,
                errorType: parseError(error).name,
              });
              return undefined;
            });
            if (parsed === undefined) {
              return null;
            }
            if (!parsed) {
              return { markSeen: false };
            }
            if (parsed.complaint) {
              logger.error("Amazon SES delivery complaint received", {
                mailboxRole: mailbox.address === ops ? "ops" : "platform",
              });
              if (parsed.complainant) {
                await recordNewsletterComplaint(parsed.complainant);
              }
              return { markSeen: true };
            }
            const report = await confirmUnresolvedDomains(parsed);
            const challenges = await recordSignupDeliveryReport(
              report,
              receivedAt,
              mailbox.address,
              logger,
            );
            const messages = await recordOutgoingDeliveryFailures(
              report,
              receivedAt,
              mailbox.address,
              true,
              logger,
            );
            const lifecycle = await recordLifecycleDeliveryReport(
              report,
              receivedAt,
              mailbox.address,
              logger,
            );
            const delivered = await recordOutgoingDeliverySuccess(
              report,
              receivedAt,
              mailbox.address,
              logger,
            );
            marked += challenges + messages + lifecycle + delivered;
            // SMTP can deliver a DSN before the originating write commits.
            if (
              !challenges &&
              !messages &&
              !lifecycle &&
              !delivered &&
              now - receivedAt.getTime() < 2 * MINUTE
            ) {
              return null;
            }
            return { markSeen: true };
          },
        ).catch((error: Error) => {
          logger.error(
            "Delivery report mailbox scan failed",
            parseError(error),
            {
              mailboxRole: mailbox.address === ops ? "ops" : "platform",
            },
          );
          return false;
        });
        await parser.close();
        if (!scanned) {
          logger.error("Delivery report sync could not scan a mailbox", {
            mailboxRole: mailbox.address === ops ? "ops" : "platform",
            configuredLogins: mailbox.configs.length,
            connectionFailures,
          });
        }
        return { scanned, marked };
      }),
    );
    if (!outcomes.length || outcomes.some((outcome) => !outcome.scanned)) {
      if (!outcomes.length) {
        logger.error("Delivery report sync has no mailbox configuration");
      }
      return fail({
        message: t("bounceSync.mailboxUnavailable"),
        errorType: ErrorResponseTypes.EMAIL_ERROR,
      });
    }
    const marked = outcomes.reduce((total, result) => total + result.marked, 0);
    if (marked) {
      logger.info("Recorded email delivery failures", { marked });
    }
    return success({ marked });
  } catch (error) {
    logger.error("Delivery report sync failed", parseError(error));
    return fail({
      message: t("bounceSync.mailboxUnavailable"),
      errorType: ErrorResponseTypes.EMAIL_ERROR,
    });
  }
}
