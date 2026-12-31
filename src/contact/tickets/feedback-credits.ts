/** Settles a ticket's feedback reward after all of its Projects work ships. */

import "server-only";

import { and, desc, eq, gt, inArray, ne, or, type SQL, sql } from "drizzle-orm";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";
import type { NextRequest } from "next-vibe/ui/lib/request";

import {
  buildCreditGrantActor,
  sendCreditGrantAlert,
} from "@/credits/admin-add/grant-audit";
import { creditTransactions, creditWallets } from "@/credits/db";
import { CreditGrantReason, CreditTransactionType } from "@/credits/enum";
import { scopedTranslation as creditsTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";
import { projectTasks } from "@/projects/db";
import { ProjectTaskStatus } from "@/projects/enum";

import { type Contact, contacts } from "../db";
import { generateTicketAccessToken } from "./access-token";
import { formatTicketRef } from "./constants";
import { contactTicketMessages } from "./db";
import type { BookedTicketReward } from "./email";
import {
  TicketAuthorType,
  TicketFeedbackState,
  TicketImpact,
  ticketImpactCredits,
} from "./enum";
import { scopedTranslation } from "./i18n";
import { linkedTicketWorkDone } from "./linked-work";
import { publishSupportTicketChanges } from "./list-invalidation";
import { isInAnotherLanguage } from "./message-language";
import { sendTicketReplyMail, type TicketMailOutcome } from "./notifications";
import { statusAfterSupportReply } from "./reply-status";
import { ticketRequesterLocale } from "./requester-locale";

const LEGACY_PREFIX = "support-ticket-feedback:";
const IMPACT_PREFIX = "support-ticket-impact:";

export function ticketFeedbackGrantKey(contactId: string): string {
  return `${LEGACY_PREFIX}${contactId}`;
}

export function ticketImpactGrantKey(contactId: string): string {
  return `${IMPACT_PREFIX}${contactId}`;
}

export interface TicketAnswerCall {
  user: JwtPrivatePayloadType;
  platform: Platform;
  request: NextRequest | undefined;
  toolExecutionContext: ToolExecutionContext;
}

type TicketDb = Pick<typeof db, "select">;
type FeedbackTask = Pick<
  typeof projectTasks.$inferSelect,
  "id" | "title" | "status"
>;
type FeedbackTicket = Pick<
  Contact,
  | "id"
  | "userId"
  | "feedbackImpact"
  | "feedbackTaskIds"
  | "feedbackSummary"
  | "feedbackTopUpPromised"
  | "feedbackLegacyGrantId"
>;

interface FeedbackGrant {
  id: string;
  sessionId: string | null;
  grantKey: string | null;
  userId: string | null;
  amount: number;
  createdAt: Date;
}

type FeedbackState =
  (typeof TicketFeedbackState)[keyof typeof TicketFeedbackState];

interface FeedbackDetails {
  feedbackImpact: FeedbackTicket["feedbackImpact"];
  feedbackTaskTitles: string;
  linkedTasks: {
    id: string;
    title: string | null;
    status: FeedbackTask["status"] | null;
  }[];
  feedbackState: FeedbackState;
  feedbackGrantedCredits: number;
}

const sessionId = sql<
  string | null
>`${creditTransactions.metadata}->>'sessionId'`;
const grantKey = sql<
  string | null
>`${creditTransactions.metadata}->>'grantKey'`;

const feedbackGrant = and(
  eq(creditTransactions.type, CreditTransactionType.PURCHASE),
  eq(creditTransactions.grantReason, CreditGrantReason.FEEDBACK),
  gt(creditTransactions.amount, 0),
);

function legacyGrantForUser(userId: string): SQL | undefined {
  return and(
    feedbackGrant,
    eq(creditWallets.userId, userId),
    sql`${grantKey} IS NULL`,
    sql`coalesce(${sessionId}, '') NOT LIKE ${`${LEGACY_PREFIX}%`}`,
  );
}

export async function listLegacyFeedbackGrants(
  userId: string | null,
  selectedId: string | null,
): Promise<{ id: string; amount: number; createdAt: Date }[]> {
  if (!userId) {
    return [];
  }
  return db
    .select({
      id: creditTransactions.id,
      amount: creditTransactions.amount,
      createdAt: creditTransactions.createdAt,
    })
    .from(creditTransactions)
    .innerJoin(creditWallets, eq(creditWallets.id, creditTransactions.walletId))
    .where(legacyGrantForUser(userId))
    .orderBy(
      ...(selectedId ? [desc(eq(creditTransactions.id, selectedId))] : []),
      desc(creditTransactions.createdAt),
      desc(creditTransactions.id),
    )
    .limit(25);
}

/** Only an actual ledger credit issued to the reporter can be linked as a legacy payment. */
export async function validLegacyFeedbackGrant(
  userId: string | null,
  transactionId: string,
): Promise<boolean> {
  if (!userId) {
    return false;
  }
  const [grant] = await db
    .select({ id: creditTransactions.id })
    .from(creditTransactions)
    .innerJoin(creditWallets, eq(creditWallets.id, creditTransactions.walletId))
    .where(
      and(legacyGrantForUser(userId), eq(creditTransactions.id, transactionId)),
    );
  return grant !== undefined;
}

async function loadFeedbackGrants(
  reader: TicketDb,
  tickets: FeedbackTicket[],
): Promise<FeedbackGrant[]> {
  return await reader
    .select({
      id: creditTransactions.id,
      sessionId,
      grantKey,
      userId: creditWallets.userId,
      amount: creditTransactions.amount,
      createdAt: creditTransactions.createdAt,
    })
    .from(creditTransactions)
    .innerJoin(creditWallets, eq(creditWallets.id, creditTransactions.walletId))
    .where(
      and(
        feedbackGrant,
        or(
          inArray(
            grantKey,
            tickets.map((ticket) => ticketImpactGrantKey(ticket.id)),
          ),
          and(
            inArray(
              sessionId,
              tickets.map((ticket) => ticketFeedbackGrantKey(ticket.id)),
            ),
            sql`${grantKey} IS NULL`,
          ),
          inArray(
            creditTransactions.id,
            tickets.flatMap((ticket) =>
              ticket.feedbackLegacyGrantId
                ? [ticket.feedbackLegacyGrantId]
                : [],
            ),
          ),
        ),
      ),
    );
}

interface PaidFeedback {
  reward: FeedbackGrant | undefined;
  legacy: FeedbackGrant | undefined;
}

function paidFeedback(
  ticket: FeedbackTicket,
  grants: FeedbackGrant[],
): PaidFeedback {
  const reward = grants.find(
    (row) => row.grantKey === ticketImpactGrantKey(ticket.id),
  );
  const legacy = grants.find(
    (row) =>
      row.grantKey === null &&
      (row.sessionId === ticketFeedbackGrantKey(ticket.id) ||
        (row.id === ticket.feedbackLegacyGrantId &&
          row.userId === ticket.userId)),
  );
  return { reward, legacy };
}

function feedbackDue(
  ticket: FeedbackTicket,
  legacy: FeedbackGrant | undefined,
): number {
  const amount = ticket.feedbackImpact
    ? ticketImpactCredits[ticket.feedbackImpact]
    : 0;
  if (!legacy) {
    return amount;
  }
  // An old batch grant may cover several tickets. Each reviewed link accounts for up to 800.
  return ticket.feedbackTopUpPromised && legacy.amount >= 800
    ? Math.max(0, amount - 800)
    : 0;
}

async function loadFeedbackTasks(
  taskIds: string[],
): Promise<Map<string, FeedbackTask>> {
  if (taskIds.length === 0) {
    return new Map();
  }
  const tasks = await db
    .select({
      id: projectTasks.id,
      title: projectTasks.title,
      status: projectTasks.status,
    })
    .from(projectTasks)
    .where(inArray(projectTasks.id, taskIds));
  return new Map(tasks.map((task) => [task.id, task]));
}

export async function feedbackDetails(
  tickets: FeedbackTicket[],
): Promise<(ticket: FeedbackTicket) => FeedbackDetails> {
  if (tickets.length === 0) {
    return (ticket: FeedbackTicket): FeedbackDetails =>
      feedbackDetail(ticket, new Map(), []);
  }
  const [grants, tasks] = await Promise.all([
    loadFeedbackGrants(db, tickets),
    loadFeedbackTasks([
      ...new Set(tickets.flatMap((ticket) => ticket.feedbackTaskIds)),
    ]),
  ]);
  return (ticket: FeedbackTicket): FeedbackDetails =>
    feedbackDetail(ticket, tasks, grants);
}

function feedbackDetail(
  ticket: FeedbackTicket,
  tasks: Map<string, FeedbackTask>,
  grants: FeedbackGrant[],
): FeedbackDetails {
  const { reward, legacy } = paidFeedback(ticket, grants);
  const due = feedbackDue(ticket, legacy);
  const linkedTasks = ticket.feedbackTaskIds.map((id) => {
    const task = tasks.get(id);
    return { id, title: task?.title ?? null, status: task?.status ?? null };
  });
  let state: FeedbackState;
  if (reward) {
    state = TicketFeedbackState.GRANTED;
  } else if (legacy && due === 0) {
    state = TicketFeedbackState.LEGACY_PAID;
  } else if (ticket.feedbackImpact === null) {
    state = TicketFeedbackState.UNCLASSIFIED;
  } else if (due === 0) {
    state = TicketFeedbackState.NO_REWARD;
  } else if (!ticket.userId) {
    state = TicketFeedbackState.NEEDS_ACCOUNT;
  } else if (linkedTasks.length === 0) {
    state = TicketFeedbackState.NEEDS_TASKS;
  } else if (!ticket.feedbackSummary) {
    state = TicketFeedbackState.NEEDS_SUMMARY;
  } else {
    state = TicketFeedbackState.WAITING;
  }
  return {
    feedbackImpact: ticket.feedbackImpact,
    // Collection cells render scalar values. Detail also returns the typed task records.
    feedbackTaskTitles: linkedTasks
      .map((task) => task.title ?? task.id)
      .join(" · "),
    linkedTasks,
    feedbackState: state,
    feedbackGrantedCredits: grantedCredits({ reward, legacy }),
  };
}

function grantedCredits({ reward, legacy }: PaidFeedback): number {
  return (reward?.amount ?? 0) + Math.min(800, legacy?.amount ?? 0);
}

/** What the ticket's reward booked so far and when its last part was booked. */
export async function bookedTicketReward(
  ticket: FeedbackTicket,
): Promise<BookedTicketReward | undefined> {
  const paid = paidFeedback(ticket, await loadFeedbackGrants(db, [ticket]));
  const bookedAt = (paid.reward ?? paid.legacy)?.createdAt;
  return bookedAt && { credits: grantedCredits(paid), bookedAt };
}

export async function settleTicketFeedback(
  ticketId: string,
  call: TicketAnswerCall,
  logger: EndpointLogger,
): Promise<void> {
  try {
    const actor = await buildCreditGrantActor({ ...call, logger });
    const grant = await db.transaction(async (tx) => {
      // Serialize against triage changes and other task completions for this ticket.
      const [ticket] = await tx
        .select()
        .from(contacts)
        .where(eq(contacts.id, ticketId))
        .for("update");
      if (
        !ticket?.userId ||
        !ticket.feedbackImpact ||
        ticket.feedbackTaskIds.length === 0 ||
        !ticket.feedbackSummary ||
        ticketImpactCredits[ticket.feedbackImpact] === 0
      ) {
        return null;
      }
      const tasks = await tx
        .select({ status: projectTasks.status })
        .from(projectTasks)
        .where(inArray(projectTasks.id, ticket.feedbackTaskIds))
        .orderBy(projectTasks.id)
        .for("share");
      if (
        tasks.length !== ticket.feedbackTaskIds.length ||
        tasks.some((task) => task.status !== ProjectTaskStatus.DONE)
      ) {
        return null;
      }
      const { reward, legacy } = paidFeedback(
        ticket,
        await loadFeedbackGrants(tx, [ticket]),
      );
      const amount = feedbackDue(ticket, legacy);
      if (reward || amount === 0) {
        return null;
      }
      const [recipient] = await tx
        .select({ email: users.email })
        .from(users)
        .where(eq(users.id, ticket.userId))
        .for("key share");
      // A deleted account cannot receive credits.
      if (!recipient) {
        return null;
      }
      const locale = await ticketRequesterLocale(ticket, tx);
      const { t: creditT } = creditsTranslation.scopedT(locale);
      const key = ticketImpactGrantKey(ticket.id);
      const granted = await CreditRepository.addUserCredits(
        ticket.userId,
        amount,
        "bonus",
        logger,
        creditT,
        undefined,
        legacy ? key : ticketFeedbackGrantKey(ticket.id),
        undefined,
        {
          reason: CreditGrantReason.FEEDBACK,
          actor,
          supportTicket: { id: ticket.id, grantKey: key },
        },
        undefined,
        tx,
      );
      if (!granted.success) {
        logger.error("Support ticket: feedback grant failed", {
          ticketRef: formatTicketRef(ticket.ticketNumber),
          error: granted.message,
        });
        return null;
      }
      if (!granted.data.granted) {
        return null;
      }
      const { t } = scopedTranslation.scopedT(locale);
      const title = t(ticket.subject);
      const body = [
        isInAnotherLanguage(ticket.feedbackSummary, locale)
          ? t("feedback.shipped", { title })
          : ticket.feedbackSummary,
        t("feedback.credited", {
          amount: new Intl.NumberFormat(stableIntlLocale(locale)).format(
            amount,
          ),
        }),
      ].join("\n\n");
      const now = new Date();
      const [message] = await tx
        .insert(contactTicketMessages)
        .values({
          contactId: ticket.id,
          authorType: TicketAuthorType.SUPPORT,
          authorUserId: call.user.id,
          body,
          createdAt: now,
        })
        .returning({ id: contactTicketMessages.id });
      await tx
        .update(contacts)
        .set({ lastActivityAt: now, updatedAt: now })
        .where(eq(contacts.id, ticket.id));
      return {
        ticket,
        userId: ticket.userId,
        recipientEmail: recipient.email,
        amount,
        packId: granted.data.packId,
        messageId: message.id,
        locale,
        title,
        body,
        now,
      };
    });
    if (!grant) {
      return;
    }
    publishSupportTicketChanges([grant.ticket], logger);
    const delivered = await sendTicketReplyMail(
      {
        ticketNumber: grant.ticket.ticketNumber,
        title: grant.title,
        name: grant.ticket.name,
        email: grant.ticket.email ?? grant.recipientEmail,
        body: grant.body,
        linkLocale: grant.locale,
        leadId: grant.ticket.leadId,
        accessToken: generateTicketAccessToken(grant.ticket.id),
      },
      call.user,
      logger,
    );
    const { emailDelivered, waitingMessageId }: TicketMailOutcome =
      delivered.success ? delivered.data : { emailDelivered: false };
    await db.transaction(async (tx) => {
      await tx
        .update(contactTicketMessages)
        .set({
          emailDelivered,
          ...(waitingMessageId && { sourceMessageId: waitingMessageId }),
        })
        .where(eq(contactTicketMessages.id, grant.messageId));
      if (emailDelivered || waitingMessageId) {
        await tx
          .update(contacts)
          .set({
            status: statusAfterSupportReply(grant.now),
            updatedAt: sql`greatest(${contacts.updatedAt}, ${new Date().toISOString()}::timestamp)`,
          })
          .where(eq(contacts.id, grant.ticket.id));
      }
    });
    publishSupportTicketChanges([grant.ticket], logger);
    await sendCreditGrantAlert(
      {
        targetUserId: grant.userId,
        targetEmail: grant.recipientEmail,
        amount: grant.amount,
        reason: CreditGrantReason.FEEDBACK,
        packId: grant.packId,
        actor,
        grantedAt: grant.now,
      },
      logger,
    );
  } catch (error) {
    logger.error(
      "Support ticket: settling feedback failed",
      parseError(error),
      { ticketId },
    );
  }
}

export async function settleFeedbackForTask(
  taskId: string,
  call: TicketAnswerCall,
  logger: EndpointLogger,
): Promise<void> {
  try {
    const tickets = await db
      .select({ id: contacts.id })
      .from(contacts)
      .where(
        and(
          sql`${contacts.feedbackTaskIds} @> ARRAY[${taskId}]::uuid[]`,
          ne(contacts.feedbackImpact, TicketImpact.NONE),
        ),
      );
    for (const { id } of tickets) {
      await settleTicketFeedback(id, call, logger);
    }
  } catch (error) {
    logger.error(
      "Support ticket: looking up feedback for a shipped task failed",
      parseError(error),
      { taskId },
    );
  }
}

/** Recovers completions whose post-commit hook was interrupted or failed. */
export async function settleOutstandingTicketFeedback(
  call: TicketAnswerCall,
  logger: EndpointLogger,
): Promise<void> {
  try {
    const tickets = await db
      .select({ id: contacts.id })
      .from(contacts)
      .where(
        and(
          ne(contacts.feedbackImpact, TicketImpact.NONE),
          sql`${contacts.userId} IS NOT NULL`,
          sql`${contacts.feedbackSummary} IS NOT NULL`,
          linkedTicketWorkDone,
          sql`NOT EXISTS (
        SELECT 1 FROM ${creditTransactions}
        WHERE ${grantKey} = ${IMPACT_PREFIX} || ${contacts.id}::text
      )`,
        ),
      );
    for (const { id } of tickets) {
      await settleTicketFeedback(id, call, logger);
    }
  } catch (error) {
    logger.error(
      "Support ticket: reconciling outstanding feedback failed",
      parseError(error),
    );
  }
}
