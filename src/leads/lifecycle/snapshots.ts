/**
 * Lifecycle contact snapshots - loads everything the pure eligibility rules need
 * for a set of emails, in a handful of batched queries.
 */

import "server-only";

import { setImmediate as yieldToEventLoop } from "node:timers/promises";

import {
  and,
  asc,
  desc,
  eq,
  gt,
  gte,
  inArray,
  isNotNull,
  max,
  or,
  sql,
} from "drizzle-orm";
import { chatThreads } from "next-vibe/agent/chat/db";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { getLocaleFromLanguageAndCountry } from "next-vibe/core/i18n/core/language-utils";
import { db } from "next-vibe/database";
import { leads, userLeadLinks } from "next-vibe/identity/lead/db";
import { LeadStatus } from "next-vibe/identity/lead/enum";
import { users } from "next-vibe/identity/user/db";

import { creditTransactions, creditWallets } from "@/credits/db";
import { CreditTransactionType } from "@/credits/enum";
import { growthJourneys } from "@/leads/growth/db";
import { emails as sentEmails } from "@/messenger/messages/db";
import { MessageType } from "@/messenger/messages/enum";
import {
  newsletterSubscriptions,
  platformNewsletterSubscription,
} from "@/newsletter/db";
import { NewsletterSubscriptionStatus } from "@/newsletter/enum";
import { paymentRefunds, paymentTransactions } from "@/payment/db";
import { PaymentStatus } from "@/payment/enum";
import { protectiveRefundMemberships } from "@/payment/risk/protective-refund/db";
import { subscriptions } from "@/subscription/db";
import {
  NON_CHURN_CANCELLATION_TRIGGERS,
  SubscriptionStatus,
} from "@/subscription/enum";
import { canKeepPlan, KEEP_PLAN_ON_PAGE } from "@/subscription/keep-plan";
import {
  canPayOneTimePlanAgain,
  isOneTimePlan,
  PAY_AGAIN_WINDOW_DAYS,
} from "@/subscription/one-time-plan";
import { caseFoldedEmailSql } from "@/user/public/signup/email-guard";

import { lifecycleSends } from "./db";
import type { ContactSnapshot, PlanFacts, RecentMail } from "./eligibility";
import { PaymentSegment, paymentSegment } from "./eligibility";
import { LifecycleSendStatus } from "./enum";
import { LIFECYCLE_RUN_MINUTES, OUT_OF_CREDITS_THRESHOLD } from "./journeys";

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

const CHUNK = 200;
const NORMALIZE_YIELD_INTERVAL = 500;
export const CANDIDATE_PAGE_SIZE = 500;

function addIndex(
  map: Map<string, number[]>,
  key: string,
  index: number,
): void {
  const list = map.get(key);
  if (list) {
    list.push(index);
  } else {
    map.set(key, [index]);
  }
}

/**
 * Index lead rows once by normalised email and converted user. Returns, for a
 * normalised email and an optional user id, the same rows in the same order
 * as filtering the whole list. Filtering every row for each of a batch's 400
 * emails normalised addresses batch x rows times on the main thread (prod
 * 2026-12-19 00:39 S1: 100 ms event-loop lag in the lifecycle cron).
 */
export function indexLeadsByContact<
  T extends { email: string | null; convertedUserId: string | null },
>(rows: readonly T[]): (email: string, userId: string | null) => T[] {
  const byEmail = new Map<string, number[]>();
  const byUser = new Map<string, number[]>();
  rows.forEach((row, index) => {
    if (row.email !== null) {
      addIndex(byEmail, normalizeEmail(row.email), index);
    }
    if (row.convertedUserId !== null) {
      addIndex(byUser, row.convertedUserId, index);
    }
  });
  return (email, userId) => {
    const indexes = new Set([
      ...(byEmail.get(email) ?? []),
      ...(userId !== null ? (byUser.get(userId) ?? []) : []),
    ]);
    return [...indexes]
      .toSorted((a, b) => a - b)
      .flatMap((index) => {
        const row = rows[index];
        return row ? [row] : [];
      });
  };
}

function chunk<T>(items: readonly T[]): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += CHUNK) {
    out.push(items.slice(i, i + CHUNK));
  }
  return out;
}

const DAY_MS = 86_400_000;

type PlanRow = Pick<
  typeof subscriptions.$inferSelect,
  | "id"
  | "status"
  | "createdAt"
  | "provider"
  | "interval"
  | "currentPeriodEnd"
  | "cancelAtPeriodEnd"
  | "canceledAt"
  | "endedAt"
  | "providerSubscriptionId"
  | "cancellationTrigger"
>;

function planFacts(
  row: PlanRow,
  endsAt: Date | null,
  now: Date,
): PlanFacts | null {
  const paidOnce = isOneTimePlan(row);
  return (
    endsAt && {
      subscriptionId: row.id,
      startedAt: row.createdAt,
      cancelledAt: paidOnce ? null : row.canceledAt,
      endsAt,
      canStay: paidOnce
        ? canPayOneTimePlanAgain(row, now.getTime())
        : KEEP_PLAN_ON_PAGE && canKeepPlan(row, now.getTime()),
    }
  );
}

function latestEnd(plans: readonly (PlanFacts | null)[]): PlanFacts | null {
  return plans.reduce<PlanFacts | null>(
    (latest, plan) =>
      plan && (!latest || plan.endsAt > latest.endsAt) ? plan : latest,
    null,
  );
}

/** Where the subscriptions of one account stand. */
export function planState(
  rows: readonly PlanRow[],
  now: Date,
): Pick<
  ContactSnapshot,
  "activeSubSince" | "paymentOverdue" | "planEnding" | "planEnded"
> {
  const live = rows.filter((row) =>
    ACTIVE_SUBSCRIPTION_STATUSES.includes(row.status),
  );
  if (live.length === 0) {
    return {
      activeSubSince: null,
      paymentOverdue: false,
      planEnding: null,
      planEnded: latestEnd(
        rows
          .filter((row) => row.status === SubscriptionStatus.CANCELED)
          .map((row) =>
            planFacts(row, row.endedAt ?? row.currentPeriodEnd, now),
          ),
      ),
    };
  }
  const ending = live.filter(
    (row) =>
      row.cancelAtPeriodEnd ||
      // Paid once: over by itself, and it can be paid again from here on.
      (isOneTimePlan(row) &&
        row.currentPeriodEnd !== null &&
        row.currentPeriodEnd.getTime() - now.getTime() <=
          PAY_AGAIN_WINDOW_DAYS * DAY_MS),
  );
  return {
    activeSubSince: live.reduce(
      (first, row) => (row.createdAt < first ? row.createdAt : first),
      live[0].createdAt,
    ),
    paymentOverdue: live.some(
      (row) => row.status === SubscriptionStatus.PAST_DUE,
    ),
    planEnding:
      ending.length === live.length
        ? latestEnd(
            ending.map((row) => planFacts(row, row.currentPeriodEnd, now)),
          )
        : null,
    planEnded: null,
  };
}

/** A subscription in these states is a live, paying customer. */
const ACTIVE_SUBSCRIPTION_STATUSES: readonly string[] = [
  SubscriptionStatus.ACTIVE,
  SubscriptionStatus.TRIALING,
  SubscriptionStatus.PAST_DUE,
];

const BLOCKED_LEAD_STATUSES: readonly string[] = [
  LeadStatus.UNSUBSCRIBED,
  LeadStatus.BOUNCED,
  LeadStatus.INVALID,
];

interface CandidateRow {
  id: string;
  email: string;
}

/** Up to `limit` rows after the given id, in id order. */
type CandidatePageReader = (
  afterId: string | null,
  limit: number,
) => Promise<CandidateRow[]>;

const readUserPage: CandidatePageReader = (afterId, limit) =>
  db
    .select({ id: users.id, email: sql<string>`lower(${users.email})` })
    .from(users)
    .where(
      and(
        eq(users.isActive, true),
        eq(users.isBanned, false),
        afterId === null ? undefined : gt(users.id, afterId),
      ),
    )
    .orderBy(asc(users.id))
    .limit(limit);

const readSubscriberPage: CandidatePageReader = (afterId, limit) =>
  db
    .select({
      id: newsletterSubscriptions.id,
      email: sql<string>`lower(${newsletterSubscriptions.email})`,
    })
    .from(newsletterSubscriptions)
    .where(
      and(
        platformNewsletterSubscription,
        eq(
          newsletterSubscriptions.status,
          NewsletterSubscriptionStatus.SUBSCRIBED,
        ),
        isNotNull(newsletterSubscriptions.confirmedAt),
        afterId === null ? undefined : gt(newsletterSubscriptions.id, afterId),
      ),
    )
    .orderBy(asc(newsletterSubscriptions.id))
    .limit(limit);

/** Distinct lower-cased emails of everyone who could possibly be in a journey. */
export function listCandidateEmails(): Promise<string[]> {
  return collectCandidateEmails([readUserPage, readSubscriberPage]);
}

/**
 * Distinct emails of all sources, read in pages: the driver parses and maps a
 * result in one go, and one result with every account held the event loop.
 */
export async function collectCandidateEmails(
  sources: readonly CandidatePageReader[],
): Promise<string[]> {
  const emails = new Set<string>();
  for (const readPage of sources) {
    let afterId: string | null = null;
    for (;;) {
      const page: CandidateRow[] = await readPage(afterId, CANDIDATE_PAGE_SIZE);
      for (const { email } of page) {
        emails.add(email);
      }
      const last = page.at(-1);
      if (!last || page.length < CANDIDATE_PAGE_SIZE) {
        break;
      }
      afterId = last.id;
    }
  }
  return [...emails];
}

const ENROLLMENT_PARTS = 4;

/**
 * The people this run looks at: a quarter, so everyone once an hour. All of
 * them in every run kept the database busy for 20 s each quarter of an hour.
 * No mail comes later for it: due times count from the trigger, and the first
 * mail of every journey is due hours after it.
 */
export function enrollmentPart(emails: readonly string[], now: Date): string[] {
  const part =
    Math.floor(now.getTime() / (LIFECYCLE_RUN_MINUTES * 60_000)) %
    ENROLLMENT_PARTS;
  return emails.filter((email) => {
    let sum = 0;
    for (let i = 0; i < email.length; i++) {
      sum += email.charCodeAt(i);
    }
    return sum % ENROLLMENT_PARTS === part;
  });
}

export async function loadSnapshots(
  emailsIn: readonly string[],
  now: Date = new Date(),
): Promise<Map<string, ContactSnapshot>> {
  const result = new Map<string, ContactSnapshot>();
  const uniqueEmails = new Set<string>();
  for (let i = 0; i < emailsIn.length; i++) {
    if (i > 0 && i % NORMALIZE_YIELD_INTERVAL === 0) {
      await yieldToEventLoop();
    }
    const email = emailsIn[i];
    if (email !== undefined) {
      uniqueEmails.add(normalizeEmail(email));
    }
  }
  const emails = [...uniqueEmails];
  const batches = chunk(emails);
  for (let batchIndex = 0; batchIndex < batches.length; batchIndex++) {
    if (batchIndex > 0) {
      await yieldToEventLoop();
    }
    const batch = batches[batchIndex];
    if (!batch) {
      continue;
    }
    const userRows = await db
      .select({
        id: users.id,
        email: users.email,
        privateName: users.privateName,
        locale: users.locale,
        signupLocale: users.signupLocale,
        emailVerified: users.emailVerified,
        isActive: users.isActive,
        isBanned: users.isBanned,
        marketingConsent: users.marketingConsent,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(inArray(sql`lower(${users.email})`, batch));
    const userIds = userRows.map((u) => u.id);

    const chatRows =
      userIds.length === 0
        ? []
        : await db
            .select({
              userId: chatThreads.userId,
              last: max(chatThreads.createdAt),
              days: sql<number>`count(distinct ${chatThreads.createdAt}::date) filter (where ${chatThreads.createdAt} > now() - interval '30 days')`.mapWith(
                Number,
              ),
            })
            .from(chatThreads)
            .where(inArray(chatThreads.userId, userIds))
            .groupBy(chatThreads.userId);

    // paidIds = real money ever (payment, subscription row, growth first paid).
    // grantIds = purchase/subscription credit rows without real money: admin
    // grants (testers, creators).
    const paidIds = new Set<string>();
    const grantIds = new Set<string>();
    const plansByUser = new Map<string, PlanRow[]>();
    // Disputes, issuer-alert refunds and refunds that protect a card holder:
    // never mailed again by lifecycle.
    const reversedIds = new Set<string>();
    if (userIds.length > 0) {
      const subRows = await db
        .select({
          id: subscriptions.id,
          userId: subscriptions.userId,
          status: subscriptions.status,
          createdAt: subscriptions.createdAt,
          provider: subscriptions.provider,
          interval: subscriptions.interval,
          currentPeriodEnd: subscriptions.currentPeriodEnd,
          cancelAtPeriodEnd: subscriptions.cancelAtPeriodEnd,
          canceledAt: subscriptions.canceledAt,
          endedAt: subscriptions.endedAt,
          providerSubscriptionId: subscriptions.providerSubscriptionId,
          cancellationTrigger: subscriptions.cancellationTrigger,
        })
        .from(subscriptions)
        .where(
          and(
            inArray(subscriptions.userId, userIds),
            inArray(subscriptions.status, [
              SubscriptionStatus.ACTIVE,
              SubscriptionStatus.TRIALING,
              SubscriptionStatus.PAST_DUE,
              SubscriptionStatus.CANCELED,
              SubscriptionStatus.PAUSED,
            ]),
          ),
        );
      const reversedSubRows = await db
        .select({ userId: subscriptions.userId })
        .from(subscriptions)
        .where(
          and(
            inArray(subscriptions.userId, userIds),
            inArray(subscriptions.cancellationTrigger, [
              ...NON_CHURN_CANCELLATION_TRIGGERS,
            ]),
          ),
        );
      const issuerRefundRows = await db
        .selectDistinct({ userId: paymentRefunds.userId })
        .from(paymentRefunds)
        .where(
          and(
            inArray(paymentRefunds.userId, userIds),
            sql`(${paymentRefunds.metadata}->>'issuerAlert')::boolean is true`,
          ),
        );
      const protectiveRefundRows = await db
        .selectDistinct({
          userId: protectiveRefundMemberships.userId,
        })
        .from(protectiveRefundMemberships)
        .where(inArray(protectiveRefundMemberships.userId, userIds));
      for (const r of [
        ...reversedSubRows,
        ...issuerRefundRows,
        ...protectiveRefundRows,
      ]) {
        if (r.userId) {
          reversedIds.add(r.userId);
        }
      }
      for (const r of subRows) {
        if (r.userId === null) {
          continue;
        }
        paidIds.add(r.userId);
        plansByUser.set(r.userId, [...(plansByUser.get(r.userId) ?? []), r]);
      }
      const txRows = await db
        .selectDistinct({ userId: creditWallets.userId })
        .from(creditTransactions)
        .innerJoin(
          creditWallets,
          eq(creditTransactions.walletId, creditWallets.id),
        )
        .where(
          and(
            inArray(creditWallets.userId, userIds),
            inArray(creditTransactions.type, [
              CreditTransactionType.PURCHASE,
              CreditTransactionType.SUBSCRIPTION,
            ]),
          ),
        );
      for (const r of txRows) {
        if (r.userId) {
          grantIds.add(r.userId);
        }
      }
      const payRows = await db
        .selectDistinct({ userId: paymentTransactions.userId })
        .from(paymentTransactions)
        .where(
          and(
            inArray(paymentTransactions.userId, userIds),
            inArray(paymentTransactions.status, [
              PaymentStatus.SUCCEEDED,
              PaymentStatus.REFUNDED,
            ]),
          ),
        );
      for (const r of payRows) {
        if (r.userId) {
          paidIds.add(r.userId);
        }
      }
      const growthRows = await db
        .select({ userId: growthJourneys.userId })
        .from(growthJourneys)
        .where(
          and(
            inArray(growthJourneys.userId, userIds),
            isNotNull(growthJourneys.firstPaidAt),
          ),
        );
      for (const r of growthRows) {
        if (r.userId) {
          paidIds.add(r.userId);
        }
      }
    }

    const newsletterRows = await db
      .select({
        email: newsletterSubscriptions.email,
        leadId: newsletterSubscriptions.leadId,
        status: newsletterSubscriptions.status,
        confirmedAt: newsletterSubscriptions.confirmedAt,
        marketingConsent: newsletterSubscriptions.marketingConsent,
      })
      .from(newsletterSubscriptions)
      .where(
        and(
          platformNewsletterSubscription,
          inArray(sql`lower(${newsletterSubscriptions.email})`, batch),
        ),
      );

    const leadRows = await db
      .select({
        id: leads.id,
        email: leads.email,
        convertedUserId: leads.convertedUserId,
        status: leads.status,
        lastEmailSentAt: leads.lastEmailSentAt,
        language: leads.language,
        country: leads.country,
      })
      .from(leads)
      .where(
        userIds.length > 0
          ? or(
              inArray(caseFoldedEmailSql(leads.email), batch),
              inArray(leads.convertedUserId, userIds),
            )
          : inArray(caseFoldedEmailSql(leads.email), batch),
      );

    const pool = await loadPoolCredits(
      userIds,
      leadRows.map((l) => ({ id: l.id, convertedUserId: l.convertedUserId })),
      now,
    );

    const recentMailOf = await loadRecentMail(batch, [
      ...userRows.map((row) => row.email),
      ...newsletterRows.map((row) => row.email),
    ]);

    const userByEmail = new Map(
      userRows.map((u) => [normalizeEmail(u.email), u]),
    );
    const chatByUser = new Map(chatRows.map((r) => [r.userId, r]));
    const newsletterByEmail = new Map(
      newsletterRows.map((n) => [normalizeEmail(n.email), n]),
    );
    const relatedLeadsOf = indexLeadsByContact(leadRows);

    for (const email of batch) {
      const user = userByEmail.get(email) ?? null;
      const newsletter = newsletterByEmail.get(email) ?? null;
      const relatedLeads = relatedLeadsOf(email, user?.id ?? null);
      const blockedLead = relatedLeads.find((l) =>
        BLOCKED_LEAD_STATUSES.includes(l.status),
      );
      const primaryLead = blockedLead ?? relatedLeads[0] ?? null;

      const recentMail = recentMailOf(
        email,
        relatedLeads.flatMap((lead) =>
          lead.lastEmailSentAt ? [lead.lastEmailSentAt] : [],
        ),
      );
      const chats = user ? chatByUser.get(user.id) : undefined;
      const lastChatAt = chats?.last ?? null;
      const plans = planState(
        user ? (plansByUser.get(user.id) ?? []) : [],
        now,
      );
      const poolInfo = user ? pool.get(user.id) : undefined;
      const lastUsageAt = poolInfo?.lastUsageAt ?? null;
      const lastActivityAt =
        lastChatAt && lastUsageAt
          ? lastChatAt > lastUsageAt
            ? lastChatAt
            : lastUsageAt
          : (lastChatAt ?? lastUsageAt);
      const locale = user
        ? user.locale
        : primaryLead
          ? getLocaleFromLanguageAndCountry(
              primaryLead.language,
              primaryLead.country,
            )
          : defaultLocale;

      result.set(email, {
        email,
        userId: user?.id ?? null,
        leadId: primaryLead?.id ?? newsletter?.leadId ?? null,
        locale,
        signupLocale: user?.signupLocale,
        name: user ? greetingName(user.privateName) : null,
        user: user
          ? {
              emailVerified: user.emailVerified,
              isActive: user.isActive,
              isBanned: user.isBanned,
              marketingConsent: user.marketingConsent,
              createdAt: user.createdAt,
            }
          : null,
        hasChatted: chats !== undefined,
        chatDays: chats?.days ?? 0,
        lastChatAt,
        lastActivityAt,
        outOfCreditsAt: poolInfo?.outOfCreditsAt ?? null,
        isPaid: user ? paidIds.has(user.id) : false,
        segment: user
          ? paymentSegment({
              paid: paidIds.has(user.id),
              activeSub: plans.activeSubSince !== null,
              granted: grantIds.has(user.id),
            })
          : PaymentSegment.NEVER_PAID,
        ...plans,
        newsletter: newsletter
          ? {
              status: newsletter.status,
              confirmedAt: newsletter.confirmedAt,
              marketingConsent: newsletter.marketingConsent,
            }
          : null,
        leadStatus: primaryLead?.status ?? null,
        recentMail,
        paymentReversed: user ? reversedIds.has(user.id) : false,
      });
    }
  }
  return result;
}

const WEEK_MS = 7 * DAY_MS;

/**
 * Everything we sent these addresses in the last seven days: journey mails
 * from their own log, the rest from the mail log. `spellings` are the
 * addresses as stored, because the mail log keeps the reader's casing.
 */
async function loadRecentMail(
  batch: readonly string[],
  spellings: readonly string[],
): Promise<(email: string, leadStamps: readonly Date[]) => RecentMail> {
  const since = new Date(Date.now() - WEEK_MS);
  const [journeyRows, mailRows] = await Promise.all([
    db
      .select({
        email: lifecycleSends.email,
        sentAt: lifecycleSends.sentAt,
        messageId: lifecycleSends.messageId,
      })
      .from(lifecycleSends)
      .where(
        and(
          inArray(lifecycleSends.email, [...batch]),
          eq(lifecycleSends.status, LifecycleSendStatus.SENT),
          gte(lifecycleSends.sentAt, since),
        ),
      ),
    db
      .select({
        email: sentEmails.recipientEmail,
        sentAt: sentEmails.sentAt,
        messageId: sentEmails.messageId,
        type: sentEmails.type,
      })
      .from(sentEmails)
      .where(
        and(
          inArray(sentEmails.recipientEmail, [
            ...new Set([...batch, ...spellings]),
          ]),
          gte(sentEmails.sentAt, since),
        ),
      ),
  ]);
  const journeyIds = new Set(journeyRows.map((row) => row.messageId));
  const counted = new Map<string, Date[]>();
  const account = new Map<string, Date>();
  const count = (email: string, sentAt: Date): void => {
    counted.set(email, [...(counted.get(email) ?? []), sentAt]);
  };
  for (const { email, sentAt } of journeyRows) {
    if (sentAt) {
      count(email, sentAt);
    }
  }
  for (const row of mailRows) {
    if (!row.sentAt || (row.messageId && journeyIds.has(row.messageId))) {
      continue;
    }
    const email = normalizeEmail(row.email);
    if (
      row.type === MessageType.MARKETING ||
      row.type === MessageType.LEAD_CAMPAIGN
    ) {
      count(email, row.sentAt);
    } else if (row.sentAt > (account.get(email) ?? since)) {
      account.set(email, row.sentAt);
    }
  }
  return (email, leadStamps) => {
    const own = counted.get(email) ?? [];
    // A campaign also stamps the lead: the same mail, so it counts only when
    // nothing newer is known.
    const newest = Math.max(0, ...own.map((date) => date.getTime()));
    const stamp = leadStamps.find(
      (date) => date > since && date.getTime() > newest,
    );
    return {
      counted: stamp ? [stamp, ...own] : own,
      account: account.get(email) ?? null,
    };
  };
}

interface PoolCredits {
  lastUsageAt: Date | null;
  outOfCreditsAt: Date | null;
}

/** "YYYY-MM" of a date in UTC - the free-credit period id format. */
function periodId(date: Date): string {
  return date.toISOString().slice(0, 7);
}

/**
 * Per user: newest credit usage across the account pool (user wallet + linked
 * lead wallets) and whether the pool is drained this month. Read-only: never
 * calls the credit repository, which mints monthly grants as a side effect.
 *
 * Drained = the newest usage happened this month AND paid balance + free credits
 * left in wallets already on this month's period < OUT_OF_CREDITS_THRESHOLD.
 */
async function loadPoolCredits(
  userIds: readonly string[],
  knownLeads: ReadonlyArray<{ id: string; convertedUserId: string | null }>,
  now: Date,
): Promise<Map<string, PoolCredits>> {
  const out = new Map<string, PoolCredits>();
  if (userIds.length === 0) {
    return out;
  }
  const leadsByUser = new Map<string, Set<string>>();
  const addLead = (userId: string, leadId: string): void => {
    const set = leadsByUser.get(userId) ?? new Set<string>();
    set.add(leadId);
    leadsByUser.set(userId, set);
  };
  for (const l of knownLeads) {
    if (l.convertedUserId) {
      addLead(l.convertedUserId, l.id);
    }
  }
  const linkRows = await db
    .select({ userId: userLeadLinks.userId, leadId: userLeadLinks.leadId })
    .from(userLeadLinks)
    .where(inArray(userLeadLinks.userId, [...userIds]));
  for (const r of linkRows) {
    addLead(r.userId, r.leadId);
  }

  const ownerByLead = new Map<string, string>();
  for (const [userId, leadIds] of leadsByUser) {
    for (const leadId of leadIds) {
      ownerByLead.set(leadId, userId);
    }
  }
  const allLeadIds = [...ownerByLead.keys()];
  const walletRows: Array<{
    id: string;
    userId: string | null;
    leadId: string | null;
    balance: number;
    freeCreditsRemaining: number;
    freePeriodId: string;
  }> = [];
  for (const ids of chunk([...userIds])) {
    walletRows.push(
      ...(await db
        .select({
          id: creditWallets.id,
          userId: creditWallets.userId,
          leadId: creditWallets.leadId,
          balance: creditWallets.balance,
          freeCreditsRemaining: creditWallets.freeCreditsRemaining,
          freePeriodId: creditWallets.freePeriodId,
        })
        .from(creditWallets)
        .where(inArray(creditWallets.userId, ids))),
    );
  }
  for (const ids of chunk(allLeadIds)) {
    walletRows.push(
      ...(await db
        .select({
          id: creditWallets.id,
          userId: creditWallets.userId,
          leadId: creditWallets.leadId,
          balance: creditWallets.balance,
          freeCreditsRemaining: creditWallets.freeCreditsRemaining,
          freePeriodId: creditWallets.freePeriodId,
        })
        .from(creditWallets)
        .where(inArray(creditWallets.leadId, ids))),
    );
  }

  const ownerByWallet = new Map<string, string>();
  for (const w of walletRows) {
    const owner = w.userId ?? (w.leadId ? ownerByLead.get(w.leadId) : null);
    if (owner) {
      ownerByWallet.set(w.id, owner);
    }
  }

  const lastUsageByUser = new Map<string, Date>();
  // Walk the existing (wallet_id, created_at) index backwards and stop at
  // the first usage row. Grouping and taking max reads the whole ledger.
  const latestUsage = db
    .select({ createdAt: creditTransactions.createdAt })
    .from(creditTransactions)
    .where(
      and(
        eq(creditTransactions.walletId, creditWallets.id),
        eq(creditTransactions.type, CreditTransactionType.USAGE),
      ),
    )
    .orderBy(desc(creditTransactions.createdAt))
    .limit(1)
    .as("latest_usage");
  for (const ids of chunk([...ownerByWallet.keys()])) {
    const usageRows = await db
      .select({
        walletId: creditWallets.id,
        last: latestUsage.createdAt,
      })
      .from(creditWallets)
      .innerJoinLateral(latestUsage, sql`true`)
      .where(inArray(creditWallets.id, ids));
    for (const r of usageRows) {
      const owner = ownerByWallet.get(r.walletId);
      if (!owner || !r.last) {
        continue;
      }
      const prev = lastUsageByUser.get(owner);
      if (!prev || r.last > prev) {
        lastUsageByUser.set(owner, r.last);
      }
    }
  }

  const currentPeriod = periodId(now);
  const availableByUser = new Map<string, number>();
  for (const w of walletRows) {
    const owner = ownerByWallet.get(w.id);
    if (!owner) {
      continue;
    }
    const free = w.freePeriodId === currentPeriod ? w.freeCreditsRemaining : 0;
    availableByUser.set(
      owner,
      (availableByUser.get(owner) ?? 0) + w.balance + free,
    );
  }

  for (const userId of userIds) {
    const lastUsageAt = lastUsageByUser.get(userId) ?? null;
    const drained =
      lastUsageAt !== null &&
      periodId(lastUsageAt) === currentPeriod &&
      (availableByUser.get(userId) ?? 0) < OUT_OF_CREDITS_THRESHOLD;
    out.set(userId, {
      lastUsageAt,
      outOfCreditsAt: drained ? lastUsageAt : null,
    });
  }
  return out;
}

/** First word of the private name, if it looks like a name (not an email/handle). */
function greetingName(privateName: string): string | null {
  const first = privateName.trim().split(/\s+/)[0] ?? "";
  if (first.length < 2 || first.length > 30 || /[@\d_]/.test(first)) {
    return null;
  }
  return first;
}
