/**
 * "What this user experienced": the enrichment of the churn alert.
 *
 * Built ONLY from metadata we already store: account facts, ledger rows,
 * message metadata (role, model, error type, timings, tool names), media
 * generation statuses, error-log attribution, support ticket headers and
 * payment states. Message content (prompts, answers, tool arguments or
 * results) is never selected, so private chats stay unread.
 *
 * - Every section is built on its own: a failing query logs an error and
 *   drops that section; the base alert still goes out.
 * - Usage and error queries have a bounded lookback. Account history is capped.
 * - `buildChurnExperience` serves both the alert and the existing user view.
 */

import "server-only";

import {
  and,
  desc,
  eq,
  gte,
  inArray,
  isNotNull,
  ne,
  or,
  sql,
} from "drizzle-orm";
import { StreamErrorType } from "next-vibe/agent/ai-stream/repository/run-state/constants";
import { studioGenerations } from "next-vibe/agent/media/media-studio/db";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { QueryResultRow } from "pg";

import { loadCustomerMedia } from "@/messenger/customer-media/repository";
import type { CustomerMedia } from "@/messenger/customer-media/schema";

import { contacts } from "../contact/db";
import { ContactSubject } from "../contact/enum";
import { contactTicketMessages } from "../contact/tickets/db";
import { TicketAuthorType, TicketCategory } from "../contact/tickets/enum";
import { creditPacks, creditWallets } from "../credits/db";
import { CreditTransactionType } from "../credits/enum";
import {
  creditFeatureLabels,
  normalizeCreditFeature,
} from "../credits/feature-label";
import { readIncognitoUsage } from "../credits/incognito-usage";
import type { IncognitoUsage } from "../credits/incognito-usage.schema";
import {
  PUBLIC_CAP_OTHER_REFUSAL_KINDS,
  PUBLIC_CAP_WAIT_KINDS,
} from "../credits/public-cap/constants";
import { publicCapEvents } from "../credits/public-cap/db";
import { growthJourneys, growthVisits } from "../leads/growth/db";
import { paymentTransactions } from "../payment/db";
import { PaymentStatus } from "../payment/enum";
import { projectTasks } from "../projects/db";
import { type Subscription, subscriptions } from "./db";
import { SubscriptionStatus } from "./enum";

/** Max days any enrichment query looks back. Keeps every query bounded. */
export const CHURN_LOOKBACK_DAYS = 90;

const DAY_MS = 86_400_000;
const TOP_N = 5;
const MAX_ERROR_GROUPS = 8;
const COHORT_LIMIT = 100;
const MIN_COHORT_SIZE = 5;
const COHORT_WINDOW_DAYS = 7;

export interface ChurnComparison {
  days: number;
  peers: number;
  answers: number;
  medianAnswers: number;
}

export interface ChurnBugTask {
  id: string;
  ticketNumber: number;
  status: (typeof projectTasks.$inferSelect)["status"];
}

export interface CountRow {
  key: string;
  count: number;
}

export interface CreditRow {
  key: string;
  count: number;
  credits: number;
}

export interface ErrorGroupRow {
  errorType: string | null;
  resolved: boolean;
  resolvedAt?: string | null;
  daysHit: number;
  lastDay: string;
}

export interface TicketRow {
  subject: (typeof contacts.$inferSelect)["subject"];
  status: (typeof contacts.$inferSelect)["status"];
  createdAt: string;
  lastSupportReplyAt: string | null;
}

export interface AccountSection {
  signedUpAt: string;
  firstVisitAt: string | null;
  lastVisitAt: string | null;
  measuredVisits: number;
  firstMessageAt: string | null;
  firstPurchaseAt: string | null;
  firstReferrerHost: string | null;
  planHistory: {
    plan: Subscription["planId"];
    interval: Subscription["billingInterval"];
    at: string;
  }[];
  firstChannelType:
    | (typeof growthJourneys.$inferSelect)["firstChannelType"]
    | null;
}

export interface CreditsSection {
  balance: number;
  freeRemaining: number;
  packsRemaining: CountRow[];
  spentSinceSignup: number;
  spentSinceSubscribing: number;
  recordedProviderCostUsd?: number;
  grantedByStaff?: number;
  usageChannels?: CountRow[];
  topFeaturesByCredits: CreditRow[];
}

export interface UsageSection {
  turnsSinceSignup: number;
  turnsSinceSubscribing: number;
  threads: number;
  lastActiveAt: string | null;
  topModelsByTurns: CountRow[];
  skills: CountRow[];
  tools: CountRow[];
  failedTools: CountRow[];
  activeDays?: number;
  skillsUsed?: number;
  modelSwitches?: number;
  regeneratedAnswers?: number;
  weeklyAnswers?: { week: string; count: number }[];
}

export interface MediaSection {
  byKind: { kind: string; completed: number; failed: number; other: number }[];
}

export interface FrictionSection {
  turnErrors: CountRow[];
  contentFilteredTurns: number;
  lengthLimitedTurns?: number;
  turnLimitHits?: number;
  medianTtftSeconds?: number | null;
  p95TtftSeconds: number | null;
  errorGroups: ErrorGroupRow[];
  errorGroupsTotal: number;
  errorGroupsUnresolved: number;
  freePoolLimits?: {
    waitsBeforePlan: number;
    waitsSincePlan: number;
    otherRefusals: number;
  };
  failedPayments: number;
  tickets: TicketRow[];
}

export interface ChurnExperience {
  userId: string;
  tenureDays: number;
  account: AccountSection | null;
  credits: CreditsSection | null;
  usage: UsageSection | null;
  incognito: IncognitoUsage | null;
  media: MediaSection | null;
  customerMedia?: CustomerMedia;
  friction: FrictionSection | null;
  /** Sections whose query failed (logged); the mail says so instead of showing zeros. */
  unavailable: string[];
  comparison?: ChurnComparison;
  bugTasks?: ChurnBugTask[];
  displayNames?: Record<string, string>;
}

function iso(value: Date | null | undefined): string | null {
  return value ? value.toISOString().slice(0, 10) : null;
}

function round(value: number, digits = 2): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

async function section<T>(
  name: string,
  logger: EndpointLogger,
  userId: string,
  run: () => Promise<T>,
): Promise<T | null> {
  try {
    return await run();
  } catch (error) {
    logger.error("Churn enrichment section failed", {
      section: name,
      userId,
      error: parseError(error),
    });
    return null;
  }
}

async function buildAccount(
  userId: string,
  subscription: Pick<Subscription, "id">,
): Promise<AccountSection | null> {
  const [user] = await db
    .select({
      createdAt: users.createdAt,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  if (!user) {
    return null;
  }
  const [journey] = await db
    .select({
      leadId: growthJourneys.leadId,
      firstChatAt: growthJourneys.firstChatAt,
      firstPaidAt: growthJourneys.firstPaidAt,
      firstReferrerHost: growthJourneys.firstReferrerHost,
      firstChannelType: growthJourneys.firstChannelType,
    })
    .from(growthJourneys)
    .where(eq(growthJourneys.userId, userId))
    .limit(1);
  const [others, [visits]] = await Promise.all([
    db
      .select({
        plan: subscriptions.planId,
        interval: subscriptions.billingInterval,
        createdAt: subscriptions.createdAt,
      })
      .from(subscriptions)
      .where(
        and(
          eq(subscriptions.userId, userId),
          ne(subscriptions.id, subscription.id),
        ),
      )
      .orderBy(desc(subscriptions.createdAt))
      .limit(TOP_N),
    journey
      ? db
          .select({
            earliest: sql<
              string | null
            >`min(${growthVisits.visitedAt})::date::text`,
            latest: sql<
              string | null
            >`max(${growthVisits.visitedAt})::date::text`,
            count: sql<number>`count(*)::int`,
          })
          .from(growthVisits)
          .where(eq(growthVisits.leadId, journey.leadId))
      : [],
  ]);
  return {
    signedUpAt: user.createdAt.toISOString().slice(0, 10),
    firstVisitAt: visits?.earliest ?? null,
    lastVisitAt: visits?.latest ?? null,
    measuredVisits: visits?.count ?? 0,
    firstMessageAt: iso(journey?.firstChatAt),
    firstPurchaseAt: iso(journey?.firstPaidAt),
    firstReferrerHost: journey?.firstReferrerHost ?? null,
    planHistory: others.flatMap((row) =>
      row.createdAt
        ? [
            {
              plan: row.plan,
              interval: row.interval,
              at: row.createdAt.toISOString(),
            },
          ]
        : [],
    ),
    firstChannelType: journey?.firstChannelType ?? null,
  };
}

interface CreditAggRow extends QueryResultRow {
  kind: string;
  key: string | null;
  n: number;
  credits: number;
}

async function buildCredits(
  userId: string,
  since: Date,
  subscribedAt: Date,
): Promise<CreditsSection | null> {
  const [wallet] = await db
    .select({
      id: creditWallets.id,
      balance: creditWallets.balance,
      free: creditWallets.freeCreditsRemaining,
    })
    .from(creditWallets)
    .where(eq(creditWallets.userId, userId))
    .limit(1);
  if (!wallet) {
    return null;
  }
  const subStart = subscribedAt > since ? subscribedAt : since;
  const [packs, agg] = await Promise.all([
    db
      .select({
        type: creditPacks.type,
        remaining: sql<number>`coalesce(sum(${creditPacks.remaining}), 0)::float8`,
      })
      .from(creditPacks)
      .where(
        and(
          eq(creditPacks.walletId, wallet.id),
          sql`${creditPacks.remaining} > 0`,
          or(
            sql`${creditPacks.expiresAt} is null`,
            sql`${creditPacks.expiresAt} > now()`,
          ),
        ),
      )
      .groupBy(creditPacks.type),
    db.execute<CreditAggRow>(sql`
      WITH u AS (
        SELECT feature, model_id, amount, created_at, type, grant_reason,
          metadata->>'channel' AS channel,
          CASE WHEN jsonb_typeof(metadata->'upstreamCostUsd') = 'number'
            THEN (metadata->>'upstreamCostUsd')::float8 END AS upstream_cost,
          CASE WHEN jsonb_typeof(metadata->'estimatedUpstreamCostUsd') = 'number'
            THEN (metadata->>'estimatedUpstreamCostUsd')::float8 END AS estimated_cost
        FROM credit_transactions
        WHERE wallet_id = ${wallet.id} AND created_at >= ${since}
      ), usage AS (
        SELECT * FROM u WHERE type = ${CreditTransactionType.USAGE}
      )
      SELECT 'total' AS kind, 'since-signup' AS key, count(*)::int AS n,
        coalesce(sum(-amount), 0)::float8 AS credits FROM usage
      UNION ALL
      SELECT 'total', 'since-subscribing', count(*)::int,
        coalesce(sum(-amount), 0)::float8 FROM usage WHERE created_at >= ${subStart}
      UNION ALL
      SELECT 'total', 'staff-grants', count(*)::int,
        coalesce(sum(amount), 0)::float8 FROM u WHERE amount > 0 AND grant_reason IS NOT NULL
    UNION ALL
      SELECT 'total', 'provider-cost', count(upstream_cost)::int,
        coalesce(sum(greatest(upstream_cost - coalesce(estimated_cost, 0), 0)), 0)::float8
        FROM usage WHERE upstream_cost IS NOT NULL
    UNION ALL
      SELECT 'channel', channel, count(*)::int, coalesce(sum(-amount), 0)::float8
        FROM usage WHERE channel IS NOT NULL GROUP BY channel
    UNION ALL
      (SELECT 'feature', coalesce(feature, model_id, 'inference'), count(*)::int,
        coalesce(sum(-amount), 0)::float8 AS c
        FROM usage GROUP BY 2 ORDER BY c DESC LIMIT ${TOP_N})
    `),
  ]);
  const total = (key: string): number =>
    agg.rows.find((row) => row.kind === "total" && row.key === key)?.credits ??
    0;
  return {
    balance: round(wallet.balance),
    freeRemaining: round(wallet.free),
    packsRemaining: packs.map((pack) => ({
      key: pack.type,
      count: round(pack.remaining),
    })),
    spentSinceSignup: round(total("since-signup")),
    spentSinceSubscribing: round(total("since-subscribing")),
    recordedProviderCostUsd: round(total("provider-cost"), 4),
    grantedByStaff: round(total("staff-grants")),
    usageChannels: agg.rows.flatMap(({ kind, key, n }) =>
      kind === "channel" && key ? [{ key, count: n }] : [],
    ),
    topFeaturesByCredits: agg.rows
      .filter((row) => row.kind === "feature")
      .map((row) => ({
        key: normalizeCreditFeature(row.key ?? "inference"),
        count: row.n,
        credits: round(row.credits),
      })),
  };
}

interface ChatAggRow extends QueryResultRow {
  kind: string;
  key: string | null;
  n: number;
  v: number | null;
  at: string | null;
}

/**
 * One scan over the user's message METADATA. The CTE selects role, model,
 * skill id, error type, tool name and timings; `content`, tool arguments and
 * results are never selected.
 */
async function buildChat(
  userId: string,
  since: Date,
  subscribedAt: Date,
): Promise<{ usage: UsageSection; friction: Partial<FrictionSection> }> {
  const subStart = subscribedAt > since ? subscribedAt : since;
  const { rows } = await db.execute<ChatAggRow>(sql`
    WITH m AS MATERIALIZED (
      SELECT m.role, m.model, m.tone AS skill, m.error_type, m.created_at,
        m.id, m.thread_id, m.parent_id,
        trim(m.metadata->'toolCall'->>'toolName') AS tool_name,
        m.metadata->'toolCall'->>'status' AS tool_status,
        m.metadata->>'finishReason' AS finish_reason,
        CASE WHEN jsonb_typeof(m.metadata->'timeToFirstToken') = 'number'
          THEN (m.metadata->>'timeToFirstToken')::float8 END AS ttft
      FROM chat_messages m
      JOIN chat_threads t ON t.id = m.thread_id
      WHERE t.user_id = ${userId} AND m.created_at >= ${since}
        AND t.root_folder_id <> ${DefaultFolderId.INCOGNITO}
    ), a AS (
      SELECT *,
        lag(model) OVER (PARTITION BY thread_id ORDER BY created_at, id) AS previous_model
      FROM m WHERE role = 'assistant' AND model IS NOT NULL
    )
    SELECT 'turns' AS kind, 'signup' AS key, count(*)::int AS n,
      null::float8 AS v, max(created_at)::text AS at FROM a
    UNION ALL
    SELECT 'turns', 'subscribing', count(*)::int, null, null
      FROM a WHERE created_at >= ${subStart}
    UNION ALL
    SELECT 'model-switches', null, count(*)::int, null, null
      FROM a WHERE created_at >= ${subStart} AND previous_model <> model
    UNION ALL
    SELECT 'regenerated', null, count(*)::int, null, null
      FROM a
      JOIN chat_messages prompt ON prompt.id = a.parent_id
        AND prompt.thread_id = a.thread_id AND prompt.role = 'user'
      WHERE a.created_at >= ${subStart}
        AND EXISTS (
          SELECT 1 FROM chat_messages earlier
          WHERE earlier.parent_id = a.parent_id AND earlier.thread_id = a.thread_id
            AND earlier.role = 'assistant' AND earlier.model IS NOT NULL
            AND (earlier.created_at, earlier.id) < (a.created_at, a.id)
        )
    UNION ALL
    SELECT 'threads', null, count(DISTINCT thread_id)::int, null, null FROM m
    UNION ALL
    (SELECT 'model', model, count(*)::int AS c, null, null FROM a
      GROUP BY model ORDER BY c DESC LIMIT ${TOP_N})
    UNION ALL
    (SELECT 'skill', skill, count(*)::int AS c, null, null FROM a
      WHERE skill IS NOT NULL GROUP BY skill ORDER BY c DESC LIMIT ${TOP_N})
    UNION ALL
    (SELECT 'tool', tool_name, count(*)::int AS c, null, null FROM m
      WHERE role = 'tool' AND tool_name IS NOT NULL
      GROUP BY tool_name ORDER BY c DESC LIMIT ${TOP_N})
    UNION ALL
    (SELECT 'toolfail', tool_name, count(*)::int AS c, null, null FROM m
      WHERE role = 'tool' AND tool_name IS NOT NULL AND tool_status = 'failed'
      GROUP BY tool_name ORDER BY c DESC LIMIT ${TOP_N})
    UNION ALL
    (SELECT 'turnerror', coalesce(error_type, 'unknown'), count(*)::int AS c,
      null, null FROM m WHERE role = 'error'
        AND coalesce(error_type, '') NOT IN (
          ${StreamErrorType.TURN_CREDIT_LIMIT}, ${StreamErrorType.TURN_STEP_LIMIT},
          ${StreamErrorType.RUN_STEP_LIMIT}, ${StreamErrorType.TURN_OUTPUT_LIMIT}, ${StreamErrorType.CONTENT_FILTERED}
        )
      GROUP BY 2 ORDER BY c DESC LIMIT ${TOP_N})
    UNION ALL
    SELECT 'filtered', null, count(*)::int, null, null
      FROM a WHERE finish_reason = 'content-filter'
    UNION ALL
    SELECT 'length', null, count(*)::int, null, null
      FROM a WHERE finish_reason = 'length'
    UNION ALL
    SELECT 'turn-limit', null, count(*)::int, null, null
      FROM m WHERE role = 'error' AND error_type IN (
        ${StreamErrorType.TURN_CREDIT_LIMIT}, ${StreamErrorType.TURN_STEP_LIMIT},
        ${StreamErrorType.RUN_STEP_LIMIT}
      )
    UNION ALL
    SELECT 'active-days', null, count(DISTINCT created_at::date)::int, null, max(created_at)::text
      FROM m WHERE role = 'user'
    UNION ALL
    SELECT 'skills-used', null, count(DISTINCT skill)::int, null, null FROM a
    UNION ALL
    (SELECT 'week', null, count(*)::int, null, date_trunc('week', created_at)::date::text AS week
      FROM a GROUP BY 5 ORDER BY week DESC LIMIT 8)
    UNION ALL
    SELECT 'median', 'ttft', count(ttft)::int,
      percentile_cont(0.5) WITHIN GROUP (ORDER BY ttft), null FROM a
    UNION ALL
    SELECT 'p95', 'ttft', count(ttft)::int,
      percentile_cont(0.95) WITHIN GROUP (ORDER BY ttft), null FROM a
  `);
  const pick = (kind: string, key?: string): ChatAggRow | undefined =>
    rows.find(
      (row) => row.kind === kind && (key === undefined || row.key === key),
    );
  const list = (kind: string): CountRow[] =>
    rows
      .filter((row) => row.kind === kind && row.key !== null)
      .map((row) => ({ key: row.key ?? "", count: row.n }))
      .toSorted((left, right) => right.count - left.count);
  const turns = pick("turns", "signup")?.n ?? 0;
  const lastAt = pick("active-days")?.at ?? pick("turns", "signup")?.at ?? null;
  const ttft = pick("p95", "ttft");
  const median = pick("median", "ttft");
  return {
    usage: {
      turnsSinceSignup: turns,
      turnsSinceSubscribing: pick("turns", "subscribing")?.n ?? 0,
      threads: pick("threads")?.n ?? 0,
      lastActiveAt: lastAt ? lastAt.slice(0, 16) : null,
      activeDays: pick("active-days")?.n,
      skillsUsed: pick("skills-used")?.n,
      modelSwitches: pick("model-switches")?.n,
      regeneratedAnswers: pick("regenerated")?.n,
      weeklyAnswers: rows
        .flatMap((row) =>
          row.kind === "week" && row.at ? [{ week: row.at, count: row.n }] : [],
        )
        .toReversed(),
      topModelsByTurns: list("model"),
      skills: list("skill"),
      tools: list("tool"),
      failedTools: list("toolfail"),
    },
    friction: {
      turnErrors: list("turnerror"),
      contentFilteredTurns: pick("filtered")?.n ?? 0,
      lengthLimitedTurns: pick("length")?.n ?? 0,
      turnLimitHits: pick("turn-limit")?.n ?? 0,
      medianTtftSeconds:
        median && median.n >= 5 && median.v !== null
          ? round(median.v / 1000, 1)
          : null,
      p95TtftSeconds:
        ttft && ttft.n >= 5 && ttft.v !== null ? round(ttft.v / 1000, 1) : null,
    },
  };
}

async function buildMedia(userId: string, since: Date): Promise<MediaSection> {
  const rows = await db
    .select({
      kind: studioGenerations.kind,
      status: studioGenerations.status,
      n: sql<number>`count(*)::int`,
    })
    .from(studioGenerations)
    .where(
      and(
        eq(studioGenerations.userId, userId),
        gte(studioGenerations.createdAt, since),
      ),
    )
    .groupBy(studioGenerations.kind, studioGenerations.status);
  const byKind = new Map<
    string,
    { kind: string; completed: number; failed: number; other: number }
  >();
  for (const row of rows) {
    const entry = byKind.get(row.kind) ?? {
      kind: row.kind,
      completed: 0,
      failed: 0,
      other: 0,
    };
    if (row.status === "completed") {
      entry.completed += row.n;
    } else if (row.status === "failed") {
      entry.failed += row.n;
    } else {
      entry.other += row.n;
    }
    byKind.set(row.kind, entry);
  }
  return {
    byKind: [...byKind.values()].toSorted((left, right) =>
      left.kind.localeCompare(right.kind),
    ),
  };
}

interface ErrorGroupAggRow extends QueryResultRow {
  error_type: string | null;
  resolved: boolean;
  resolved_at: string | null;
  days_hit: number;
  last_day: string;
}

async function buildErrors(
  userId: string,
  since: Date,
): Promise<Pick<
  FrictionSection,
  "errorGroups" | "errorGroupsTotal" | "errorGroupsUnresolved"
> | null> {
  const { rows } = await db.execute<ErrorGroupAggRow>(sql`
    SELECT l.error_type, l.resolved, l.resolved_at::date::text AS resolved_at,
      count(*)::int AS days_hit, max(d.day)::date::text AS last_day
    FROM error_log_daily d
    JOIN error_logs l ON l.fingerprint = d.fingerprint
    WHERE d.day >= date_trunc('day', ${since}::timestamp)
      AND d.user_ids @> to_jsonb(${userId}::text)
    GROUP BY l.fingerprint, l.error_type, l.resolved, l.resolved_at
    ORDER BY max(d.day) DESC
    LIMIT 50
  `);
  return {
    errorGroups: rows.slice(0, MAX_ERROR_GROUPS).map((row) => ({
      resolvedAt: row.resolved_at,
      errorType: row.error_type,
      resolved: row.resolved,
      daysHit: row.days_hit,
      lastDay: row.last_day,
    })),
    errorGroupsTotal: rows.length,
    errorGroupsUnresolved: rows.filter((row) => !row.resolved).length,
  };
}

async function buildTickets(userId: string): Promise<TicketRow[]> {
  const rows = await db
    .select({
      subject: contacts.subject,
      status: contacts.status,
      createdAt: contacts.createdAt,
      lastSupportReplyAt: sql<string | null>`(
        SELECT ${contactTicketMessages.createdAt}::date::text
        FROM ${contactTicketMessages}
        WHERE ${contactTicketMessages.contactId} = ${contacts.id}
          AND ${contactTicketMessages.authorType} = ${TicketAuthorType.SUPPORT}
        ORDER BY ${contactTicketMessages.createdAt} DESC
        LIMIT 1
      )`,
    })
    .from(contacts)
    .where(eq(contacts.userId, userId))
    .orderBy(desc(contacts.createdAt))
    .limit(TOP_N);
  return rows.map((row) => ({
    subject: row.subject,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
    lastSupportReplyAt: row.lastSupportReplyAt,
  }));
}

async function buildBugTasks(
  userId: string,
  since: Date,
): Promise<ChurnBugTask[]> {
  const rows = await db
    .select({
      id: projectTasks.id,
      ticketNumber: contacts.ticketNumber,
      status: projectTasks.status,
    })
    .from(contacts)
    .innerJoin(
      projectTasks,
      sql`${projectTasks.id} = ANY(${contacts.feedbackTaskIds})`,
    )
    .where(
      and(
        eq(contacts.userId, userId),
        gte(contacts.createdAt, since),
        or(
          eq(contacts.subject, ContactSubject.BUG_REPORT),
          eq(contacts.category, TicketCategory.BUG),
        ),
      ),
    )
    .orderBy(desc(contacts.lastActivityAt), projectTasks.id)
    .limit(TOP_N);
  return [...new Map(rows.map((row) => [row.id, row])).values()];
}

async function buildComparison(
  subscription: Pick<
    Subscription,
    "userId" | "planId" | "billingInterval" | "createdAt"
  >,
  stop: Date,
  since: Date,
): Promise<ChurnComparison | undefined> {
  const { userId, planId, billingInterval, createdAt } = subscription;
  const days = Math.min(
    COHORT_WINDOW_DAYS,
    Math.floor((stop.getTime() - createdAt.getTime()) / DAY_MS),
  );
  if (
    !userId ||
    !planId ||
    !billingInterval ||
    days <= 0 ||
    createdAt < since
  ) {
    return undefined;
  }
  const span = sql`${days} * interval '1 day'`;
  const peerStart = new Date(
    createdAt.getTime() - CHURN_LOOKBACK_DAYS * DAY_MS,
  );
  const { rows } = await db.execute<{
    peers: number;
    answers: number;
    median_answers: number | null;
  }>(sql`
    WITH eligible AS (
      SELECT DISTINCT ON (user_id) user_id, created_at
      FROM ${subscriptions}
      WHERE user_id <> ${userId}
        AND plan_id = ${planId} AND billing_interval = ${billingInterval}
        AND created_at >= ${peerStart} AND created_at < ${createdAt}
        AND (
          coalesce(canceled_at, ended_at) >= created_at + ${span}
          OR (canceled_at IS NULL AND ended_at IS NULL AND status = ${SubscriptionStatus.ACTIVE})
        )
      ORDER BY user_id, created_at DESC
    ), peer_sample AS (
      SELECT * FROM eligible ORDER BY created_at DESC, user_id LIMIT ${COHORT_LIMIT}
    ), usage AS (
      SELECT account.user_id, count(m.id)::int AS answers
      FROM (
        SELECT * FROM peer_sample
        UNION ALL
        SELECT ${userId}::uuid, ${createdAt}::timestamptz
      ) account
      LEFT JOIN chat_threads t ON t.user_id = account.user_id
        AND t.root_folder_id <> ${DefaultFolderId.INCOGNITO}
      LEFT JOIN chat_messages m ON m.thread_id = t.id
        AND m.role = 'assistant' AND m.model IS NOT NULL
        AND m.created_at >= account.created_at AND m.created_at < account.created_at + ${span}
      GROUP BY account.user_id
    )
    SELECT count(*) FILTER (WHERE user_id <> ${userId})::int AS peers,
      max(answers) FILTER (WHERE user_id = ${userId}) AS answers,
      percentile_cont(0.5) WITHIN GROUP (ORDER BY answers)
        FILTER (WHERE user_id <> ${userId}) AS median_answers
    FROM usage
  `);
  const result = rows[0];
  return result &&
    result.peers >= MIN_COHORT_SIZE &&
    result.median_answers !== null
    ? {
        days,
        peers: result.peers,
        answers: result.answers,
        medianAnswers: result.median_answers,
      }
    : undefined;
}

async function countFailedPayments(
  userId: string,
  since: Date,
): Promise<number> {
  const [row] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(paymentTransactions)
    .where(
      and(
        eq(paymentTransactions.userId, userId),
        or(
          eq(paymentTransactions.status, PaymentStatus.FAILED),
          isNotNull(paymentTransactions.failureCode),
        ),
        gte(paymentTransactions.createdAt, since),
      ),
    );
  return row?.n ?? 0;
}

async function countFreePoolLimits(
  userId: string,
  since: Date,
  planStart: Date,
): Promise<FrictionSection["freePoolLimits"]> {
  const waitKind = inArray(publicCapEvents.kind, PUBLIC_CAP_WAIT_KINDS);
  const startedAt = planStart.toISOString();
  const [row] = await db
    .select({
      waitsBeforePlan: sql<number>`coalesce(sum(${publicCapEvents.hits}) FILTER (
        WHERE ${waitKind} AND ${publicCapEvents.createdAt} < ${startedAt}
      ), 0)::int`,
      waitsSincePlan: sql<number>`coalesce(sum(${publicCapEvents.hits}) FILTER (
        WHERE ${waitKind} AND ${publicCapEvents.createdAt} >= ${startedAt}
      ), 0)::int`,
      otherRefusals: sql<number>`coalesce(sum(${publicCapEvents.hits}) FILTER (
        WHERE ${inArray(publicCapEvents.kind, PUBLIC_CAP_OTHER_REFUSAL_KINDS)}
      ), 0)::int`,
    })
    .from(publicCapEvents)
    .where(
      and(
        gte(publicCapEvents.createdAt, since),
        inArray(publicCapEvents.kind, [
          ...PUBLIC_CAP_WAIT_KINDS,
          ...PUBLIC_CAP_OTHER_REFUSAL_KINDS,
        ]),
        sql`${publicCapEvents.leadId} IN (
        SELECT l.id::text FROM leads l WHERE l.converted_user_id = ${userId}
        UNION
        SELECT ull.lead_id::text FROM user_lead_links ull WHERE ull.user_id = ${userId}
      )`,
      ),
    );
  return row;
}

/** Builds every section; a failing section logs and is dropped. */
export async function buildChurnExperience(
  subscription: Pick<Subscription, "id" | "userId" | "createdAt">,
  logger: EndpointLogger,
  now: Date,
  locale: CountryLanguage,
  includeTickets: boolean,
  cancellation?: Pick<
    Subscription,
    "planId" | "billingInterval" | "canceledAt" | "endedAt"
  >,
): Promise<ChurnExperience | null> {
  const { userId } = subscription;
  if (!userId) {
    return null;
  }
  const since = new Date(now.getTime() - CHURN_LOOKBACK_DAYS * DAY_MS);
  const [
    account,
    credits,
    chat,
    incognito,
    media,
    customerMedia,
    errors,
    failures,
    freePoolLimits,
    tickets,
    comparison,
    bugTasks,
  ] = await Promise.all([
    section("account", logger, userId, () =>
      buildAccount(userId, subscription),
    ),
    section("credits", logger, userId, () =>
      buildCredits(userId, since, subscription.createdAt),
    ),
    section("chat", logger, userId, () =>
      buildChat(userId, since, subscription.createdAt),
    ),
    section("incognito", logger, userId, () =>
      readIncognitoUsage(userId, since),
    ),
    section("media", logger, userId, () => buildMedia(userId, since)),
    cancellation
      ? loadCustomerMedia(userId, logger, {
          until: now,
          cancelledAt: cancellation.canceledAt ?? cancellation.endedAt,
        })
      : undefined,
    section("errors", logger, userId, () => buildErrors(userId, since)),
    section("payments", logger, userId, () =>
      countFailedPayments(userId, since),
    ),
    section("limits", logger, userId, () =>
      countFreePoolLimits(userId, since, subscription.createdAt),
    ),
    includeTickets
      ? section("support", logger, userId, () => buildTickets(userId))
      : [],
    cancellation
      ? section("peer comparison", logger, userId, () =>
          buildComparison(
            { ...subscription, ...cancellation },
            cancellation.canceledAt ?? cancellation.endedAt ?? now,
            since,
          ),
        )
      : undefined,
    cancellation
      ? section("linked bug tasks", logger, userId, () =>
          buildBugTasks(userId, since),
        )
      : undefined,
  ]);
  const friction: FrictionSection | null =
    chat || errors || failures !== null || freePoolLimits || tickets?.length
      ? {
          turnErrors: chat?.friction.turnErrors ?? [],
          contentFilteredTurns: chat?.friction.contentFilteredTurns ?? 0,
          lengthLimitedTurns: chat?.friction.lengthLimitedTurns ?? 0,
          turnLimitHits: chat?.friction.turnLimitHits ?? 0,
          medianTtftSeconds: chat?.friction.medianTtftSeconds ?? null,
          p95TtftSeconds: chat?.friction.p95TtftSeconds ?? null,
          errorGroups: errors?.errorGroups ?? [],
          errorGroupsTotal: errors?.errorGroupsTotal ?? 0,
          errorGroupsUnresolved: errors?.errorGroupsUnresolved ?? 0,
          freePoolLimits: freePoolLimits ?? undefined,
          failedPayments: failures ?? 0,
          tickets: tickets ?? [],
        }
      : null;
  const usage = chat?.usage ?? null;
  const featureIds = [
    ...(usage?.tools.map(({ key }) => key) ?? []),
    ...(credits?.topFeaturesByCredits.map(({ key }) => key) ?? []),
  ];
  const displayNames = featureIds.length
    ? await section("feature labels", logger, userId, () =>
        creditFeatureLabels(featureIds, locale),
      )
    : null;
  const tenureDays = Math.max(
    0,
    Math.round((now.getTime() - subscription.createdAt.getTime()) / DAY_MS),
  );
  return {
    userId,
    tenureDays,
    account,
    credits,
    usage,
    incognito,
    media,
    customerMedia,
    friction,
    comparison: comparison ?? undefined,
    bugTasks: bugTasks ?? undefined,
    displayNames: displayNames ?? undefined,
    unavailable: [
      ...(account ? [] : ["account"]),
      ...(credits ? [] : ["credits"]),
      ...(chat ? [] : ["chat"]),
      ...(incognito ? [] : ["incognito"]),
      ...(media ? [] : ["media"]),
      ...(errors ? [] : ["errors"]),
      ...(failures === null ? ["payments"] : []),
      ...(freePoolLimits === null ? ["limits"] : []),
      ...(tickets ? [] : ["support"]),
      ...(comparison === null ? ["peer comparison"] : []),
      ...(bugTasks === null ? ["linked bug tasks"] : []),
    ],
  };
}

/** Logs a failure and returns null: enrichment never blocks the alert. */
export async function tryBuildChurnExperience(
  subscription: Pick<Subscription, "id" | "userId" | "createdAt">,
  logger: EndpointLogger,
  now: Date,
  locale: CountryLanguage,
  includeTickets = false,
  cancellation?: Pick<
    Subscription,
    "planId" | "billingInterval" | "canceledAt" | "endedAt"
  >,
): Promise<ChurnExperience | null> {
  try {
    return await buildChurnExperience(
      subscription,
      logger,
      now,
      locale,
      includeTickets,
      cancellation,
    );
  } catch (error) {
    logger.error("Churn enrichment failed", {
      subscriptionId: subscription.id,
      error: parseError(error),
    });
    return null;
  }
}
