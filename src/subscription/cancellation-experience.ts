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
 * - Every query is indexed and bounded to LOOKBACK_DAYS.
 * - `buildChurnExperience` is the one builder (alert mail, admin views);
 *   `renderChurnExperience` and `derivePainPoints` are pure.
 */

import "server-only";

import { and, desc, eq, gte, ne, or, sql } from "drizzle-orm";
import { studioGenerations } from "next-vibe/agent/media-studio/db";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { leads } from "next-vibe/identity/lead/db";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { QueryResultRow } from "pg";

import { contacts } from "../contact/db";
import { creditPacks, creditWallets } from "../credits/db";
import { CreditTransactionType } from "../credits/enum";
import { normalizeCreditFeature } from "../credits/feature-label";
import { readIncognitoUsage } from "../credits/incognito-usage";
import type { IncognitoUsage } from "../credits/incognito-usage.schema";
import { publicCapEvents } from "../credits/public-cap/db";
import { growthJourneys } from "../leads/growth/db";
import { paymentTransactions } from "../payment/db";
import { PaymentStatus } from "../payment/enum";
import { paymentRiskAssessments } from "../payment/risk/db";
import { referralCodes, userReferrals } from "../referral/db";
import { USERS_VIEW_ALIAS } from "../users/view/constants";
import { scopedTranslation as userViewTranslation } from "../users/view/i18n";
import { formatIncognitoUsage } from "../users/view/incognito-usage";
import { type Subscription, subscriptions } from "./db";
import { subscriptionProviderSwitches } from "./provider-switch/db";

/** Max days any enrichment query looks back. Keeps every query bounded. */
export const CHURN_LOOKBACK_DAYS = 90;

const DAY_MS = 86_400_000;
const TOP_N = 5;
const MAX_ERROR_GROUPS = 8;
const MAX_MESSAGE_CHARS = 140;
/** Slow turn: p95 time to first token above this many seconds. */
const SLOW_TTFT_SECONDS = 20;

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
  message: string;
  errorType: string | null;
  resolved: boolean;
  daysHit: number;
  lastDay: string;
}

export interface TicketRow {
  ticket: string;
  subject: string;
  status: string;
  createdAt: string;
}

export interface AccountSection {
  signedUpAt: string;
  signupLocale: string | null;
  locale: string;
  emailVerified: boolean;
  firstChannel: string | null;
  firstSource: string | null;
  firstMedium: string | null;
  firstCampaign: string | null;
  landingPath: string | null;
  signupPath: string | null;
  geoCountry: string | null;
  deviceType: string | null;
  browser: string | null;
  os: string | null;
  referralCode: string | null;
  otherSubscriptions: string[];
  providerSwitches: string[];
}

export interface CreditsSection {
  balance: number;
  freeRemaining: number;
  packsRemaining: CountRow[];
  spentSinceSignup: number;
  spentSinceSubscribing: number;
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
}

export interface MediaSection {
  byKind: { kind: string; completed: number; failed: number; other: number }[];
}

export interface FrictionSection {
  turnErrors: CountRow[];
  contentFilteredTurns: number;
  p95TtftSeconds: number | null;
  errorGroups: ErrorGroupRow[];
  errorGroupsTotal: number;
  errorGroupsUnresolved: number;
  tierLimitHits: number;
  failedPayments: number;
  highestRisk: { level: string; score: number } | null;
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
  friction: FrictionSection | null;
  painPoints: string[];
  alreadyFixed: string[];
  /** Sections whose query failed (logged); the mail says so instead of showing zeros. */
  unavailable: string[];
}

function iso(value: Date | null | undefined): string | null {
  return value ? value.toISOString().slice(0, 10) : null;
}

function round(value: number, digits = 2): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

function truncate(value: string, max = MAX_MESSAGE_CHARS): string {
  const flat = value.replaceAll(/\s+/g, " ").trim();
  return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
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
      locale: users.locale,
      signupLocale: users.signupLocale,
      emailVerified: users.emailVerified,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  if (!user) {
    return null;
  }
  const [journey] = await db
    .select({
      channel: growthJourneys.firstChannel,
      source: growthJourneys.firstSource,
      medium: growthJourneys.firstMedium,
      campaign: growthJourneys.firstCampaign,
      landingPath: growthJourneys.firstLandingPath,
      signupPath: growthJourneys.signupPath,
      geoCountry: growthJourneys.firstGeoCountry,
      deviceType: growthJourneys.firstDeviceType,
      browser: growthJourneys.firstBrowser,
      refCode: growthJourneys.firstRefCode,
    })
    .from(growthJourneys)
    .where(eq(growthJourneys.userId, userId))
    .limit(1);
  const [lead] = journey
    ? []
    : await db
        .select({
          source: leads.source,
          geoCountry: leads.geoCountry,
          deviceType: leads.deviceType,
          browser: leads.browser,
          os: leads.os,
          referralCode: leads.referralCode,
        })
        .from(leads)
        .where(eq(leads.convertedUserId, userId))
        .limit(1);
  const [referral] = await db
    .select({ code: referralCodes.code })
    .from(userReferrals)
    .innerJoin(
      referralCodes,
      eq(referralCodes.id, userReferrals.referralCodeId),
    )
    .where(eq(userReferrals.referredUserId, userId))
    .limit(1);
  const [others, switches] = await Promise.all([
    db
      .select({
        plan: subscriptions.planId,
        interval: subscriptions.billingInterval,
        status: subscriptions.status,
        provider: subscriptions.provider,
        createdAt: subscriptions.createdAt,
        reason: subscriptions.cancellationReason,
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
    db
      .select({
        from: subscriptionProviderSwitches.fromProvider,
        to: subscriptionProviderSwitches.toProvider,
        status: subscriptionProviderSwitches.status,
        createdAt: subscriptionProviderSwitches.createdAt,
      })
      .from(subscriptionProviderSwitches)
      .where(eq(subscriptionProviderSwitches.userId, userId))
      .orderBy(desc(subscriptionProviderSwitches.createdAt))
      .limit(TOP_N),
  ]);
  return {
    signedUpAt: user.createdAt.toISOString().slice(0, 10),
    signupLocale: user.signupLocale,
    locale: user.locale,
    emailVerified: user.emailVerified,
    firstChannel: journey?.channel ?? null,
    firstSource: journey?.source ?? lead?.source ?? null,
    firstMedium: journey?.medium ?? null,
    firstCampaign: journey?.campaign ?? null,
    landingPath: journey?.landingPath ?? null,
    signupPath: journey?.signupPath ?? null,
    geoCountry: journey?.geoCountry ?? lead?.geoCountry ?? null,
    deviceType: journey?.deviceType ?? lead?.deviceType ?? null,
    browser: journey?.browser ?? lead?.browser ?? null,
    os: lead?.os ?? null,
    referralCode:
      referral?.code ?? journey?.refCode ?? lead?.referralCode ?? null,
    otherSubscriptions: others.map(
      (row) =>
        `${row.plan} ${row.interval} via ${row.provider}, ${row.status}, since ${iso(row.createdAt)}${row.reason ? `, reason ${row.reason}` : ""}`,
    ),
    providerSwitches: switches.map(
      (row) =>
        `${row.from} -> ${row.to} (${row.status}) on ${iso(row.createdAt)}`,
    ),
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
        SELECT feature, model_id, amount, created_at
        FROM credit_transactions
        WHERE wallet_id = ${wallet.id}
          AND type = ${CreditTransactionType.USAGE}
          AND created_at >= ${since}
      )
      SELECT 'total' AS kind, 'since-signup' AS key, count(*)::int AS n,
        coalesce(sum(-amount), 0)::float8 AS credits FROM u
      UNION ALL
      SELECT 'total', 'since-subscribing', count(*)::int,
        coalesce(sum(-amount), 0)::float8 FROM u WHERE created_at >= ${subStart}
      UNION ALL
      (SELECT 'feature', coalesce(feature, model_id, 'inference'), count(*)::int,
        coalesce(sum(-amount), 0)::float8 AS c
        FROM u GROUP BY 2 ORDER BY c DESC LIMIT ${TOP_N})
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
        m.thread_id,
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
      SELECT * FROM m WHERE role = 'assistant' AND model IS NOT NULL
    )
    SELECT 'turns' AS kind, 'signup' AS key, count(*)::int AS n,
      null::float8 AS v, max(created_at)::text AS at FROM a
    UNION ALL
    SELECT 'turns', 'subscribing', count(*)::int, null, null
      FROM a WHERE created_at >= ${subStart}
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
      GROUP BY 2 ORDER BY c DESC LIMIT ${TOP_N})
    UNION ALL
    SELECT 'filtered', null, count(*)::int, null, null
      FROM a WHERE finish_reason = 'content-filter'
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
  const lastAt = pick("turns", "signup")?.at ?? null;
  const ttft = pick("p95", "ttft");
  return {
    usage: {
      turnsSinceSignup: turns,
      turnsSinceSubscribing: pick("turns", "subscribing")?.n ?? 0,
      threads: pick("threads")?.n ?? 0,
      lastActiveAt: lastAt ? lastAt.slice(0, 16) : null,
      topModelsByTurns: list("model"),
      skills: list("skill"),
      tools: list("tool"),
      failedTools: list("toolfail"),
    },
    friction: {
      turnErrors: list("turnerror"),
      contentFilteredTurns: pick("filtered")?.n ?? 0,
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
  message: string;
  error_type: string | null;
  resolved: boolean;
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
    SELECT l.message, l.error_type, l.resolved,
      count(*)::int AS days_hit, max(d.day)::date::text AS last_day
    FROM error_log_daily d
    JOIN error_logs l ON l.fingerprint = d.fingerprint
    WHERE d.day >= date_trunc('day', ${since}::timestamp)
      AND d.user_ids @> to_jsonb(${userId}::text)
    GROUP BY l.fingerprint, l.message, l.error_type, l.resolved
    ORDER BY max(d.day) DESC
    LIMIT 50
  `);
  return {
    errorGroups: rows.slice(0, MAX_ERROR_GROUPS).map((row) => ({
      message: truncate(row.message),
      errorType: row.error_type,
      resolved: row.resolved,
      daysHit: row.days_hit,
      lastDay: row.last_day,
    })),
    errorGroupsTotal: rows.length,
    errorGroupsUnresolved: rows.filter((row) => !row.resolved).length,
  };
}

async function buildSupport(
  userId: string,
  since: Date,
): Promise<
  Pick<
    FrictionSection,
    "tickets" | "failedPayments" | "highestRisk" | "tierLimitHits"
  >
> {
  const [ticketRows, failed, risk, capRows] = await Promise.all([
    db
      .select({
        ticketNumber: contacts.ticketNumber,
        subject: contacts.subject,
        status: contacts.status,
        createdAt: contacts.createdAt,
      })
      .from(contacts)
      .where(eq(contacts.userId, userId))
      .orderBy(desc(contacts.createdAt))
      .limit(TOP_N),
    db
      .select({ n: sql<number>`count(*)::int` })
      .from(paymentTransactions)
      .where(
        and(
          eq(paymentTransactions.userId, userId),
          eq(paymentTransactions.status, PaymentStatus.FAILED),
          gte(paymentTransactions.createdAt, since),
        ),
      ),
    db
      .select({
        level: paymentRiskAssessments.level,
        score: paymentRiskAssessments.score,
      })
      .from(paymentRiskAssessments)
      .innerJoin(
        paymentTransactions,
        eq(paymentTransactions.id, paymentRiskAssessments.paymentTransactionId),
      )
      .where(
        and(
          eq(paymentTransactions.userId, userId),
          gte(paymentRiskAssessments.assessedAt, since),
        ),
      )
      .orderBy(desc(paymentRiskAssessments.score))
      .limit(1),
    db
      .select({
        hits: sql<number>`coalesce(sum(${publicCapEvents.hits}), 0)::int`,
      })
      .from(publicCapEvents)
      .where(
        and(
          gte(publicCapEvents.createdAt, since),
          sql`${publicCapEvents.kind} NOT LIKE 'funnel:%'`,
          sql`${publicCapEvents.leadId} IN (
            SELECT l.id::text FROM leads l WHERE l.converted_user_id = ${userId}
            UNION
            SELECT ull.lead_id::text FROM user_lead_links ull WHERE ull.user_id = ${userId}
          )`,
        ),
      ),
  ]);
  return {
    tickets: ticketRows.map((row) => ({
      ticket: `T-${String(row.ticketNumber)}`,
      subject: row.subject.replace(/^subject\./, ""),
      status: row.status.replace(/^status\./, ""),
      createdAt: iso(row.createdAt) ?? "",
    })),
    failedPayments: failed[0]?.n ?? 0,
    highestRisk: risk[0] ?? null,
    tierLimitHits: capRows[0]?.hits ?? 0,
  };
}

/** Pure: turn the signals into short, checkable pain points + fixed hints. */
export function derivePainPoints(
  experience: Pick<
    ChurnExperience,
    "tenureDays" | "credits" | "usage" | "media" | "friction"
  >,
): string[] {
  const points: string[] = [];
  const { credits, usage, media, friction } = experience;
  if (media) {
    for (const entry of media.byKind) {
      if (entry.failed > 0) {
        points.push(
          `${String(entry.failed)} failed ${entry.kind} generation(s) (${String(entry.completed)} succeeded)`,
        );
      }
    }
  }
  if (friction) {
    for (const row of friction.turnErrors) {
      if (row.count >= 2) {
        points.push(`${String(row.count)} chat turns ended in ${row.key}`);
      }
    }
    if (friction.contentFilteredTurns > 0) {
      points.push(
        `${String(friction.contentFilteredTurns)} turn(s) stopped by a provider content filter (refusal flag only)`,
      );
    }
    if (
      friction.p95TtftSeconds !== null &&
      friction.p95TtftSeconds > SLOW_TTFT_SECONDS
    ) {
      points.push(
        `slow answers: p95 time to first token ${String(friction.p95TtftSeconds)} s`,
      );
    }
    if (friction.tierLimitHits > 0) {
      points.push(
        `hit the free-tier cap ${String(friction.tierLimitHits)}x as a guest or free user`,
      );
    }
    if (friction.failedPayments > 0) {
      points.push(`${String(friction.failedPayments)} failed payment(s)`);
    }
    if (friction.highestRisk && friction.highestRisk.level !== "low") {
      points.push(
        `payment risk ${friction.highestRisk.level} (score ${String(friction.highestRisk.score)})`,
      );
    }
    for (const ticket of friction.tickets) {
      if (ticket.status !== "closed" && ticket.status !== "resolved") {
        points.push(
          `support ticket ${ticket.ticket} (${ticket.subject}) is ${ticket.status}`,
        );
      }
    }
    if (friction.errorGroupsUnresolved > 0) {
      points.push(
        `${String(friction.errorGroupsUnresolved)} error group(s) hit this user and are still unresolved`,
      );
    }
    const topModel = usage?.topModelsByTurns[0]?.key;
    if (topModel) {
      const hit = friction.errorGroups.find((group) =>
        group.message.toLowerCase().includes(topModel.toLowerCase()),
      );
      if (hit) {
        points.push(
          `mostly used ${topModel}, which appears in an error entry: ${hit.message}`,
        );
      }
    }
  }
  if (usage) {
    for (const row of usage.failedTools) {
      points.push(`${String(row.count)} failed ${row.key} tool call(s)`);
    }
    if (experience.tenureDays >= 7 && usage.turnsSinceSubscribing < 10) {
      points.push(
        `barely used the plan: ${String(usage.turnsSinceSubscribing)} turn(s) since subscribing`,
      );
    }
  }
  if (credits && usage && credits.spentSinceSignup > 0) {
    const left = credits.balance;
    if (left < 1) {
      points.push(
        `ran out of credits (balance ${String(left)}, spent ${String(credits.spentSinceSignup)})`,
      );
    }
  }
  return points;
}

/** Pure: what we already fixed (resolved error groups that hit this user). */
export function deriveAlreadyFixed(
  friction: Pick<FrictionSection, "errorGroups"> | null,
): string[] {
  return (friction?.errorGroups ?? [])
    .filter((group) => group.resolved)
    .map(
      (group) =>
        `${group.message} (last hit ${group.lastDay}, error group now resolved)`,
    );
}

/** Builds every section; a failing section logs and is dropped. */
export async function buildChurnExperience(
  subscription: Pick<Subscription, "id" | "userId" | "createdAt">,
  logger: EndpointLogger,
  now: Date = new Date(),
): Promise<ChurnExperience | null> {
  const { userId } = subscription;
  if (!userId) {
    return null;
  }
  const since = new Date(now.getTime() - CHURN_LOOKBACK_DAYS * DAY_MS);
  const [account, credits, chat, incognito, media, errors, support] =
    await Promise.all([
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
      section("errors", logger, userId, () => buildErrors(userId, since)),
      section("support", logger, userId, () => buildSupport(userId, since)),
    ]);
  const friction: FrictionSection | null =
    chat || errors || support
      ? {
          turnErrors: chat?.friction.turnErrors ?? [],
          contentFilteredTurns: chat?.friction.contentFilteredTurns ?? 0,
          p95TtftSeconds: chat?.friction.p95TtftSeconds ?? null,
          errorGroups: errors?.errorGroups ?? [],
          errorGroupsTotal: errors?.errorGroupsTotal ?? 0,
          errorGroupsUnresolved: errors?.errorGroupsUnresolved ?? 0,
          tierLimitHits: support?.tierLimitHits ?? 0,
          failedPayments: support?.failedPayments ?? 0,
          highestRisk: support?.highestRisk ?? null,
          tickets: support?.tickets ?? [],
        }
      : null;
  const usage = chat?.usage ?? null;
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
    friction,
    painPoints: derivePainPoints({
      tenureDays,
      credits,
      usage,
      media,
      friction,
    }),
    alreadyFixed: deriveAlreadyFixed(friction),
    unavailable: [
      ...(account ? [] : ["account"]),
      ...(credits ? [] : ["credits"]),
      ...(chat ? [] : ["chat"]),
      ...(incognito ? [] : ["incognito"]),
      ...(media ? [] : ["media"]),
      ...(errors ? [] : ["errors"]),
      ...(support ? [] : ["support"]),
    ],
  };
}

function counts(rows: CountRow[], empty = "-"): string {
  return rows.length
    ? rows.map((row) => `${row.key} ${String(row.count)}`).join(", ")
    : empty;
}

/** Pure: the "What this user experienced" block as plain-text lines. */
export function renderChurnExperience(
  experience: ChurnExperience,
  locale: CountryLanguage,
): string[] {
  const lines: string[] = [
    "WHAT THIS USER EXPERIENCED",
    `(metadata only, last ${String(CHURN_LOOKBACK_DAYS)} days: no chat content was read)`,
  ];
  const { account, credits, usage, media, friction } = experience;

  lines.push("", "Likely pain points");
  if (experience.painPoints.length) {
    for (const point of experience.painPoints) {
      lines.push(`  - ${point}`);
    }
  } else {
    lines.push("  - none found in the stored signals");
  }
  lines.push("", "What we already fixed");
  if (experience.alreadyFixed.length) {
    for (const fixed of experience.alreadyFixed) {
      lines.push(`  - ${fixed}`);
    }
  } else {
    lines.push("  - nothing matching (no resolved error group hit this user)");
  }

  if (account) {
    lines.push(
      "",
      "Account",
      `  Signed up:     ${account.signedUpAt} (subscribed ${String(experience.tenureDays)} days ago)`,
      `  Came from:     ${[account.firstChannel, account.firstSource, account.firstMedium, account.firstCampaign].filter(Boolean).join(" / ") || "-"}`,
      `  Landing:       ${account.landingPath ?? "-"}  Signup page: ${account.signupPath ?? "-"}`,
      `  Locale:        ${account.locale}${account.signupLocale && account.signupLocale !== account.locale ? ` (signed up as ${account.signupLocale})` : ""}  Country: ${account.geoCountry ?? "-"}`,
      `  Device:        ${[account.deviceType, account.browser, account.os].filter(Boolean).join(" / ") || "-"}`,
      `  Email confirmed: ${account.emailVerified ? "yes" : "no"}  Referral code: ${account.referralCode ?? "-"}`,
    );
    lines.push(
      `  Other plans:   ${account.otherSubscriptions.length ? "" : "none"}`.trimEnd(),
    );
    for (const row of account.otherSubscriptions) {
      lines.push(`    - ${row}`);
    }
    if (account.providerSwitches.length) {
      lines.push("  Provider switches:");
      for (const row of account.providerSwitches) {
        lines.push(`    - ${row}`);
      }
    }
  }

  if (credits || usage) {
    lines.push("", "Usage");
  }
  if (usage) {
    lines.push(
      `  Turns:         ${String(usage.turnsSinceSignup)} since signup, ${String(usage.turnsSinceSubscribing)} since subscribing, in ${String(usage.threads)} thread(s)`,
      `  Last active:   ${usage.lastActiveAt ?? "-"}`,
      `  Top models:    ${counts(usage.topModelsByTurns)}`,
      `  Skills:        ${counts(usage.skills, "none or default")}`,
      `  Tools used:    ${counts(usage.tools, "none")}`,
    );
  }
  if (credits) {
    lines.push(
      `  Credits spent: ${String(credits.spentSinceSignup)} since signup, ${String(credits.spentSinceSubscribing)} since subscribing`,
      `  Credits left:  ${String(credits.balance)} (free ${String(credits.freeRemaining)}; packs: ${counts(credits.packsRemaining, "none")})`,
      `  Top by credits: ${credits.topFeaturesByCredits.length ? credits.topFeaturesByCredits.map((row) => `${row.key} ${String(row.credits)} (${String(row.count)}x)`).join(", ") : "-"}`,
    );
  }
  if (media) {
    lines.push(
      `  Media:         ${media.byKind.length ? media.byKind.map((row) => `${row.kind} ${String(row.completed)} ok / ${String(row.failed)} failed${row.other ? ` / ${String(row.other)} other` : ""}`).join(", ") : "none"}`,
    );
  }

  if (experience.incognito) {
    const { t } = userViewTranslation.scopedT(locale);
    lines.push("", t("incognito.title"));
    for (const { label, value } of formatIncognitoUsage(
      experience.incognito,
      locale,
    )) {
      lines.push(`  ${label}: ${value}`);
    }
  }

  if (friction) {
    const down = (name: string): boolean =>
      experience.unavailable.includes(name);
    lines.push("", "Friction");
    if (!down("chat")) {
      lines.push(
        `  Turn errors:   ${counts(friction.turnErrors, "none")}`,
        `  Failed tools:  ${usage ? counts(usage.failedTools, "none") : "-"}`,
        `  Refusal flags: ${String(friction.contentFilteredTurns)} content-filter turn(s)`,
        `  Latency:       p95 first token ${friction.p95TtftSeconds === null ? "- (too few timed turns)" : `${String(friction.p95TtftSeconds)} s`}`,
      );
    }
    if (!down("support")) {
      lines.push(
        `  Free-tier cap: ${String(friction.tierLimitHits)} hit(s)`,
        `  Payments:      ${String(friction.failedPayments)} failed${friction.highestRisk ? `, highest risk ${friction.highestRisk.level} (${String(friction.highestRisk.score)})` : ""}`,
        `  Tickets:       ${friction.tickets.length ? "" : "none"}`.trimEnd(),
      );
      for (const ticket of friction.tickets) {
        lines.push(
          `    - ${ticket.ticket} ${ticket.subject}, ${ticket.status}, ${ticket.createdAt}`,
        );
      }
    }
    if (!down("errors")) {
      lines.push(
        `  Error log:     ${String(friction.errorGroupsTotal)} group(s), ${String(friction.errorGroupsUnresolved)} unresolved`,
      );
      for (const group of friction.errorGroups.slice(0, 3)) {
        lines.push(
          `    - [${group.resolved ? "resolved" : "open"}] ${group.errorType ?? "error"}: ${group.message} (${String(group.daysHit)} day(s), last ${group.lastDay})`,
        );
      }
    }
  }
  if (experience.unavailable.length) {
    lines.push(
      "",
      `Unavailable (query failed, see error log): ${experience.unavailable.join(", ")}`,
    );
  }

  lines.push(
    "",
    "Admin (CLI on Hermes + Thea)",
    `  vibe --hermes --thea ${USERS_VIEW_ALIAS} --userId=${experience.userId}`,
    "  vibe --hermes --thea error-logs  (filter the groups above by message)",
  );
  return lines;
}

/** Logs a failure and returns null: enrichment never blocks the alert. */
export async function tryBuildChurnExperience(
  subscription: Pick<Subscription, "id" | "userId" | "createdAt">,
  logger: EndpointLogger,
  now: Date = new Date(),
): Promise<ChurnExperience | null> {
  try {
    return await buildChurnExperience(subscription, logger, now);
  } catch (error) {
    logger.error("Churn enrichment failed", {
      subscriptionId: subscription.id,
      error: parseError(error),
    });
    return null;
  }
}
