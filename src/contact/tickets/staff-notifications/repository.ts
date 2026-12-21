import "server-only";

import { randomUUID } from "node:crypto";

import {
  and,
  eq,
  gte,
  inArray,
  isNotNull,
  isNull,
  lte,
  or,
  sql,
} from "drizzle-orm";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CampaignType } from "@/messenger/accounts/enum";
import { emails } from "@/messenger/messages/db";
import { MessageStatus } from "@/messenger/messages/enum";
import { scopedTranslation as smtpTranslation } from "@/messenger/providers/email/smtp-client/i18n";
import type { SmtpSubmission } from "@/messenger/providers/email/smtp-client/submission";
import { PLATFORM_SENDER } from "@/messenger/system-mailbox/platform-send";

import { contactTicketMessages } from "../db";
import { TicketAuthorType } from "../enum";
import { staffNotificationEvents, staffNotifications } from "./db";

const RETRY_DELAY_MS = 5 * 60_000;
// Expiry makes an abandoned attempt visible. It does not abort SMTP or release
// the recipient for another attempt.
const CLAIM_VISIBILITY_MS = 15 * 60_000;
const BATCH_SIZE = 25;

type Notification = typeof staffNotifications.$inferSelect;
type Claim = Notification & { attemptToken: string };
type Submit = (
  claim: Claim,
  user: JwtPayloadType,
  logger: EndpointLogger,
) => Promise<SmtpSubmission>;

async function submit(
  claim: Claim,
  user: JwtPayloadType,
  logger: EndpointLogger,
): Promise<SmtpSubmission> {
  const { configScopedTranslation } = await import("@/env/i18n");
  const { SmtpRepository } =
    await import("@/messenger/providers/email/smtp-client/repository");
  const { CountriesArr, LanguagesArr } =
    await import("next-vibe/core/i18n/core/config");
  const [languagePart, countryPart] = claim.locale.split("-");
  const country = CountriesArr.find((value) => value === countryPart);
  const language = LanguagesArr.find((value) => value === languagePart);
  if (!country || !language) {
    return { kind: "definite", phase: "pre-submit", retryable: false };
  }
  return SmtpRepository.submitTrackedRecipient(
    {
      to: claim.recipient,
      fromEmail: PLATFORM_SENDER,
      senderName: configScopedTranslation.scopedT(claim.locale).t("appName"),
      subject: claim.subject,
      html: claim.html,
      replyTo: claim.replyTo ?? undefined,
      selectionCriteria: {
        campaignType: CampaignType.SYSTEM,
        emailJourneyVariant: null,
        emailCampaignStage: null,
        country,
        language,
      },
      deliveryReportMessageId: claim.messageId,
      deliveryReportEnvelopeId: claim.attemptToken,
    },
    user,
    smtpTranslation.scopedT(claim.locale).t,
    logger,
  );
}

export async function claimStaffNotification(
  now: Date,
): Promise<Claim | undefined> {
  return db.transaction(async (tx): Promise<Claim | undefined> => {
    const [next] = await tx
      .select()
      .from(staffNotifications)
      .where(
        and(
          inArray(staffNotifications.state, ["queued", "deferred"]),
          lte(staffNotifications.nextAttemptAt, now),
        ),
      )
      .orderBy(staffNotifications.nextAttemptAt, staffNotifications.id)
      .limit(1)
      .for("update", { skipLocked: true });
    if (!next) {
      return undefined;
    }
    const attemptToken = randomUUID();
    await tx
      .update(staffNotifications)
      .set({ state: "claimed", attemptToken, attemptStartedAt: now })
      .where(eq(staffNotifications.id, next.id));
    await tx.insert(staffNotificationEvents).values({
      notificationId: next.id,
      attemptToken,
      phase: "claim",
      state: "claimed",
      recordedAt: now,
    });
    return { ...next, state: "claimed", attemptStartedAt: now, attemptToken };
  });
}

export async function settleStaffNotification(
  claim: Claim,
  outcome: SmtpSubmission,
  now: Date,
  evidence: "attempt" | "ledger" = "attempt",
): Promise<boolean> {
  const state =
    outcome.kind === "definite"
      ? outcome.retryable
        ? "deferred"
        : "failed"
      : outcome.kind;
  return db.transaction(async (tx) => {
    const [updated] = await tx
      .update(staffNotifications)
      .set({
        state,
        ...(outcome.kind === "definite" &&
          outcome.retryable && {
            nextAttemptAt: new Date(
              now.getTime() +
                Math.max(RETRY_DELAY_MS, outcome.retryAfterMs ?? 0),
            ),
          }),
      })
      .where(
        and(
          eq(staffNotifications.id, claim.id),
          eq(staffNotifications.attemptToken, claim.attemptToken),
          // A late reply can settle its own expired claim. Ledger evidence
          // can only advance an unknown attempt, never an active submission.
          outcome.kind === "unknown"
            ? eq(staffNotifications.state, "claimed")
            : evidence === "ledger"
              ? eq(staffNotifications.state, "unknown")
              : inArray(staffNotifications.state, ["claimed", "unknown"]),
        ),
      )
      .returning({ id: staffNotifications.id });
    if (!updated) {
      return false;
    }
    await tx.insert(staffNotificationEvents).values({
      notificationId: claim.id,
      attemptToken: claim.attemptToken,
      phase: evidence === "ledger" ? "ledger" : outcome.phase,
      state,
      recordedAt: now,
      ...("command" in outcome && { command: outcome.command }),
      ...("status" in outcome && { smtpStatus: outcome.status }),
      ...("response" in outcome && { response: outcome.response }),
      ...(outcome.kind === "accepted" && {
        observedMessageId: outcome.messageId,
      }),
    });
    return true;
  });
}

export async function exposeExpiredStaffClaims(now: Date): Promise<string[]> {
  return db.transaction(async (tx) => {
    const expired = await tx
      .update(staffNotifications)
      .set({ state: "unknown" })
      .where(
        and(
          eq(staffNotifications.state, "claimed"),
          lte(
            staffNotifications.attemptStartedAt,
            new Date(now.getTime() - CLAIM_VISIBILITY_MS),
          ),
        ),
      )
      .returning({
        id: staffNotifications.id,
        attemptToken: staffNotifications.attemptToken,
      });
    for (const { id, attemptToken } of expired) {
      if (attemptToken) {
        await tx.insert(staffNotificationEvents).values({
          notificationId: id,
          attemptToken,
          phase: "lease",
          state: "unknown",
          recordedAt: now,
        });
      }
    }
    return expired.map(({ id }) => id);
  });
}

const acceptedHistory = and(
  eq(emails.messageId, staffNotifications.messageId),
  eq(emails.recipientEmail, staffNotifications.recipient),
  eq(emails.senderEmail, PLATFORM_SENDER),
  isNull(emails.uid),
  gte(emails.sentAt, staffNotifications.attemptStartedAt),
  sql`${emails.metadata}->>'smtpEnvelopeId' = ${staffNotifications.attemptToken}::text`,
  inArray(emails.status, [
    MessageStatus.SENT,
    MessageStatus.DELIVERED,
    MessageStatus.BOUNCED,
    MessageStatus.FAILED,
    MessageStatus.OPENED,
    MessageStatus.CLICKED,
  ]),
);

async function reconcileAcceptedHistory(now: Date): Promise<void> {
  const confirmed = await db
    .select({ notification: staffNotifications })
    .from(staffNotifications)
    .innerJoin(emails, acceptedHistory)
    .where(eq(staffNotifications.state, "unknown"))
    .limit(BATCH_SIZE);
  for (const { notification } of confirmed) {
    if (notification.attemptToken) {
      await settleStaffNotification(
        { ...notification, attemptToken: notification.attemptToken },
        {
          kind: "accepted",
          phase: "smtp",
          response: "",
          messageId: notification.messageId,
        },
        now,
        "ledger",
      );
    }
  }
}

export async function processStaffNotifications(
  user: JwtPayloadType,
  logger: EndpointLogger,
  signal: AbortSignal,
  send: Submit = submit,
): Promise<void> {
  for (const id of await exposeExpiredStaffClaims(new Date())) {
    logger.error(
      "Staff notification claim expired with unknown SMTP acceptance",
      { notificationId: id },
    );
  }
  await reconcileAcceptedHistory(new Date());
  for (let index = 0; index < BATCH_SIZE && !signal.aborted; index++) {
    const claim = await claimStaffNotification(new Date());
    if (!claim) {
      return;
    }
    const outcome = await send(claim, user, logger).catch(
      (error: Error): SmtpSubmission => {
        logger.error(
          "Staff notification submission interrupted",
          parseError(error),
          { notificationId: claim.id },
        );
        return { kind: "unknown", phase: "smtp" };
      },
    );
    const recorded = await settleStaffNotification(claim, outcome, new Date());
    if (
      recorded &&
      (outcome.kind === "unknown" ||
        (outcome.kind === "definite" && !outcome.retryable))
    ) {
      logger.error("Staff notification requires reconciliation", {
        notificationId: claim.id,
        attemptToken: claim.attemptToken,
        messageId: claim.messageId,
        outcome: outcome.kind,
      });
    }
  }
}

interface StaffNotificationDisposition {
  ticketMessageId: string;
  intake: (typeof contactTicketMessages.$inferSelect)["staffNotificationIntake"];
  recipient: string | null;
  messageId: string | null;
  state: Notification["state"] | null;
  attemptToken: string | null;
  nextAttemptAt: Date | null;
  downstreamFailure: boolean;
  downstreamDelay: boolean;
}

export async function listStaffNotificationDispositions(
  ticketId: string,
): Promise<StaffNotificationDisposition[]> {
  return db
    .select({
      ticketMessageId: contactTicketMessages.id,
      intake: contactTicketMessages.staffNotificationIntake,
      recipient: staffNotifications.recipient,
      messageId: staffNotifications.messageId,
      state: staffNotifications.state,
      attemptToken: staffNotifications.attemptToken,
      nextAttemptAt: staffNotifications.nextAttemptAt,
      downstreamFailure: sql<boolean>`coalesce(${emails.status} in (${MessageStatus.FAILED}, ${MessageStatus.BOUNCED}), false)`,
      downstreamDelay: sql<boolean>`coalesce(${emails.metadata}->>'smtpDeliveryDelayed' = 'true', false)`,
    })
    .from(contactTicketMessages)
    .leftJoin(
      staffNotifications,
      eq(staffNotifications.ticketMessageId, contactTicketMessages.id),
    )
    .leftJoin(emails, acceptedHistory)
    .where(
      and(
        eq(contactTicketMessages.contactId, ticketId),
        eq(contactTicketMessages.authorType, TicketAuthorType.USER),
        or(
          isNotNull(contactTicketMessages.sourceMessageId),
          isNotNull(contactTicketMessages.staffNotificationIntake),
        ),
      ),
    )
    .orderBy(contactTicketMessages.createdAt, staffNotifications.recipient);
}
