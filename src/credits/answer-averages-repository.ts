/**
 * What one answer really costs members, measured on the ledger. The one source
 * for every page that says how many answers a budget buys: call
 * readAnswerAverages, never copy a figure and never estimate one instead.
 *
 * Counted: charged chat answers (`metadata.turnTiming`) paid with plan or pack
 * credits, in web and incognito chat, without our own admins. An answer
 * includes the history sent along and its tool steps; what compacting long
 * chats cost is spread over the answers. Image descriptions made for other
 * models are not answers. Only models with enough answers from enough people
 * get a figure.
 *
 * Prices: a member pays what the supplier billed for the answer (its receipt,
 * which can differ from the catalog price) times our markup. So the newest
 * charges are the current price: the last days count, and older ones only
 * until a model has enough answers. A new supplier price or host moves the
 * figure with the first answers, a new markup at once. Nothing to maintain.
 * The time range is long enough that single expensive chats don't move the
 * figure much from one day to the next.
 */

import "server-only";

import {
  and,
  eq,
  gt,
  gte,
  inArray,
  isNotNull,
  lt,
  lte,
  notInArray,
  or,
  type SQL,
  sql,
} from "drizzle-orm";
import {
  chatModelOptionsPool,
  getListedChatRoute,
} from "next-vibe/agent/ai-stream/models";
import { envAvailability } from "next-vibe/agent/availability/env-availability";
import { ApiProvider } from "next-vibe/agent/models/models";
import {
  ANSWER_KINDS,
  type AnswerKind,
  listedAnswerPrice,
  LONG_PROMPT_TOKENS,
  type MeasuredAnswer,
  type MeasuredAnswers,
  setMeasuredAnswers,
  SHORT_PROMPT_TOKENS,
} from "next-vibe/agent/models/pricing/answer-price";
import {
  listedTokenPrices,
  type PaidTokenPrices,
} from "next-vibe/agent/models/pricing/token-prices";
import { db } from "next-vibe/database";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { userRoles } from "next-vibe/identity/user/db";

import {
  OPENROUTER_MARKUP_PERCENTAGE,
  STANDARD_MARKUP_PERCENTAGE,
} from "@/products/constants";
import { PRICE_RAMP } from "@/products/price-ramp";

import type { AnswerAverages } from "./answer-averages";
import { createAnswerAverageReader } from "./answer-averages-reader";
import { creditTransactions, creditWallets } from "./db";
import { CreditTransactionType } from "./enum";
import { paidTokenPrices } from "./paid-rates";
import { roundPrice } from "./precision";
import { CreditUsageChannel } from "./usage-channel";

const DAY_MS = 86_400_000;
/** Every answer of these days counts. */
const RECENT_DAYS = 10;
/** Older answers fill up a model with fewer recent answers or people. */
export const ENOUGH_ANSWERS = 1000;
export const ENOUGH_PEOPLE = 30;
/** Nothing older counts. */
const OLDEST_DAYS = 30;
/** Below this one busy day moved Kimi K3 by up to 25 % (December 2026). */
export const MIN_ANSWERS = 400;
export const MIN_PEOPLE = 15;

const { metadata, createdAt, amount, modelId } = creditTransactions;

/** What a charge would be at today's markup. */
function atTodaysMarkup(
  key: "standardMarkup" | "openrouterMarkup",
  today: number,
): SQL {
  // A step that is due but not live yet has not been charged to anyone.
  const steps = PRICE_RAMP.steps.filter((step) => step[key] <= today);
  const factor = (markup: number): number => (1 + today) / (1 + markup);
  const cases = steps
    .toReversed()
    .map(
      (step) =>
        sql`when ${createdAt} >= ${`${step.effectiveFrom} 00:00:00`}::timestamp then ${factor(step[key])}::double precision`,
    );
  return cases.length === 0
    ? sql`1`
    : sql`case ${sql.join(cases, sql` `)} else ${factor(steps[0]?.[key] ?? today)}::double precision end`;
}

/** A charge at the price of paid credits and today's markup. */
const CREDITS_TODAY = sql<number>`(coalesce((${metadata}->>'cost')::numeric, -${amount}) * case when ${metadata}->>'apiProvider' = ${ApiProvider.OPENROUTER} then ${atTodaysMarkup("openrouterMarkup", OPENROUTER_MARKUP_PERCENTAGE)} else ${atTodaysMarkup("standardMarkup", STANDARD_MARKUP_PERCENTAGE)} end)::double precision`;

/** Read once per query: asked per charge it took 14 s instead of 2. */
const ADMIN_WALLETS: SQL = sql`(select ${creditWallets.id} from ${creditWallets} inner join ${userRoles} on ${userRoles.userId} = ${creditWallets.userId} where ${userRoles.role} = ${UserPermissionRole.ADMIN})`;

export async function measureAnswerAverages(
  now = new Date(),
): Promise<AnswerAverages> {
  const daysAgo = (days: number): Date =>
    new Date(now.getTime() - days * DAY_MS);
  const isAnswer = sql`${metadata} ? 'turnTiming'`;
  const charges = db.$with("charges").as(
    db
      .select({
        modelId,
        createdAt,
        userId: creditWallets.userId,
        isAnswer: sql<boolean>`${isAnswer}`.as("is_answer"),
        credits:
          sql<number>`(-${amount} * case when ${metadata}->>'apiProvider' = ${ApiProvider.OPENROUTER} then ${atTodaysMarkup("openrouterMarkup", OPENROUTER_MARKUP_PERCENTAGE)} else ${atTodaysMarkup("standardMarkup", STANDARD_MARKUP_PERCENTAGE)} end)::double precision`.as(
            "credits",
          ),
        /** The person's newest answer with this model. */
        firstOfPerson:
          sql<boolean>`${isAnswer} and row_number() over (partition by ${modelId}, ${isAnswer}, ${creditWallets.userId} order by ${createdAt} desc) = 1`.as(
            "first_of_person",
          ),
      })
      .from(creditTransactions)
      .innerJoin(
        creditWallets,
        eq(creditWallets.id, creditTransactions.walletId),
      )
      .where(
        and(
          eq(creditTransactions.type, CreditTransactionType.USAGE),
          gte(createdAt, daysAgo(OLDEST_DAYS)),
          lt(amount, 0),
          isNotNull(modelId),
          isNotNull(creditWallets.userId),
          inArray(sql`${metadata}->>'channel'`, [
            CreditUsageChannel.WEB,
            CreditUsageChannel.INCOGNITO,
          ]),
          sql`${metadata}->>'messageId' is not null`,
          or(isAnswer, sql`${metadata}->>'requestType' = 'compacting'`),
          gt(sql`coalesce((${metadata}->>'packCreditsUsed')::numeric, 0)`, 0),
          notInArray(creditTransactions.walletId, ADMIN_WALLETS),
        ),
      ),
  );
  const newer = sql`over (partition by ${charges.modelId} order by ${charges.createdAt} desc rows between unbounded preceding and 1 preceding)`;
  const ranked = db.$with("ranked").as(
    db
      .select({
        modelId: charges.modelId,
        createdAt: charges.createdAt,
        userId: charges.userId,
        isAnswer: charges.isAnswer,
        credits: charges.credits,
        newerAnswers:
          sql<number>`count(*) filter (where ${charges.isAnswer}) ${newer}`.as(
            "newer_answers",
          ),
        newerPeople:
          sql<number>`count(*) filter (where ${charges.firstOfPerson}) ${newer}`.as(
            "newer_people",
          ),
      })
      .from(charges),
  );
  const rows = await db
    .with(charges, ranked)
    .select({
      modelId: ranked.modelId,
      answers: sql<number>`(count(*) filter (where ${ranked.isAnswer}))::int`,
      credits: sql<number>`sum(${ranked.credits})::double precision`,
      people: sql<number>`(count(distinct ${ranked.userId}) filter (where ${ranked.isAnswer}))::int`,
    })
    .from(ranked)
    .where(
      or(
        gte(ranked.createdAt, daysAgo(RECENT_DAYS)),
        lt(ranked.newerAnswers, ENOUGH_ANSWERS),
        lt(ranked.newerPeople, ENOUGH_PEOPLE),
      ),
    )
    .groupBy(ranked.modelId);
  return Object.fromEntries(
    rows.flatMap((row) =>
      row.modelId !== null &&
      row.answers >= MIN_ANSWERS &&
      row.people >= MIN_PEOPLE
        ? [[row.modelId, row.credits / row.answers]]
        : [],
    ),
  );
}

/** The price of an answer covers this share of them, each person counting once. */
const COVERED_SHARE = 0.8;
const FLOAT_NOISE = 1e-9;
/** Every answer of these days sets the price; older ones only fill up. */
const PRICE_DAYS = 7;
export const ENOUGH_FOR_PRICE = 100;
export const MIN_USUAL_ANSWERS = 20;
/** Nobody's own chats may be read from a price. */
export const MIN_ANSWER_PEOPLE = 10;
/** Fewer measured models say nothing about the others. */
const MIN_SCALE_MODELS = 5;
const MAX_SCALE = 2.5;

function middle(values: readonly number[]): number {
  const sorted = values.toSorted((a, b) => a - b);
  const half = sorted.length >> 1;
  return sorted.length % 2 === 1
    ? (sorted[half] ?? 0)
    : ((sorted[half - 1] ?? 0) + (sorted[half] ?? 0)) / 2;
}

/** How far the listed estimate is from the charge, for models without data. */
function scaleOf(models: MeasuredAnswers["models"]): MeasuredAnswers["scale"] {
  const routes = new Map<string, (typeof chatModelOptionsPool)[number]>(
    chatModelOptionsPool
      .filter((route) => route.adminOnly !== true)
      .toReversed()
      .map((route) => [route.id, route]),
  );
  return Object.fromEntries(
    ANSWER_KINDS.flatMap((kind) => {
      const ratios = Object.entries(models).flatMap(([id, answer]) => {
        const route = routes.get(id);
        const charged = answer[kind];
        if (!route || charged === undefined) {
          return [];
        }
        const listed = listedAnswerPrice(route, kind);
        return listed > 0 && typeof route.creditCost !== "number"
          ? [charged / listed]
          : [];
      });
      return ratios.length < MIN_SCALE_MODELS
        ? []
        : [
            [
              kind,
              Math.min(MAX_SCALE, Math.max(1 / MAX_SCALE, middle(ratios))),
            ],
          ];
    }),
  );
}

/**
 * What an answer costs at most for a typical person, guests too, at the price
 * of paid credits (`metadata.cost`; free credits are charged a little less).
 * Each person counts once: two people with 276 tiny answers in one day once
 * set the price of a default model to a twelfth of what everybody else paid.
 * Never less than the middle of all answers either, where the people who
 * write most have the longer chats. An answer two wallets share counts once.
 */
export async function measureUsualAnswers(
  now = new Date(),
): Promise<MeasuredAnswers> {
  const daysAgo = (days: number): Date =>
    new Date(now.getTime() - days * DAY_MS);
  const timing = sql`${metadata}->'turnTiming'`;
  const answers = db.$with("answers").as(
    db
      .select({
        modelId,
        walletId: creditTransactions.walletId,
        createdAt,
        credits: CREDITS_TODAY.as("credits"),
        step: sql<number>`(${timing}->'attempts'->-1->>'step')::int`.as("step"),
        promptTokens:
          sql<number>`(${timing}->'promptEstimate'->>'tokens')::double precision`.as(
            "prompt_tokens",
          ),
        share:
          sql<number>`row_number() over (partition by coalesce(${metadata}->>'messageId', ${creditTransactions.id}::text) order by ${createdAt})`.as(
            "share",
          ),
      })
      .from(creditTransactions)
      .where(
        and(
          eq(creditTransactions.type, CreditTransactionType.USAGE),
          gte(createdAt, daysAgo(OLDEST_DAYS)),
          lt(amount, 0),
          isNotNull(modelId),
          sql`${metadata} ? 'turnTiming'`,
          inArray(sql`${metadata}->>'channel'`, [
            CreditUsageChannel.WEB,
            CreditUsageChannel.INCOGNITO,
          ]),
          notInArray(creditTransactions.walletId, ADMIN_WALLETS),
        ),
      ),
  );
  // Each answer counts as a usual one and as one of its kind.
  const kinds = db.$with("kinds").as(
    db
      .select({
        modelId: answers.modelId,
        walletId: answers.walletId,
        createdAt: answers.createdAt,
        credits: answers.credits,
        kind: sql<AnswerKind | null>`unnest(array['usual', case when ${answers.step} > 0 then 'tools' when ${answers.promptTokens} < ${SHORT_PROMPT_TOKENS} then 'short' when ${answers.promptTokens} >= ${LONG_PROMPT_TOKENS} then 'long' end])`.as(
          "kind",
        ),
      })
      .from(answers)
      .where(eq(answers.share, 1)),
  );
  const group = sql`partition by ${kinds.modelId}, ${kinds.kind}`;
  const ranked = db.$with("ranked").as(
    db
      .select({
        modelId: kinds.modelId,
        walletId: kinds.walletId,
        createdAt: kinds.createdAt,
        credits: kinds.credits,
        kind: kinds.kind,
        newer:
          sql<number>`row_number() over (${group} order by ${kinds.createdAt} desc)`.as(
            "newer",
          ),
      })
      .from(kinds)
      .where(isNotNull(kinds.kind)),
  );
  const rankedGroup = sql`partition by ${ranked.modelId}, ${ranked.kind}`;
  const weighted = db.$with("weighted").as(
    db
      .select({
        modelId: ranked.modelId,
        walletId: ranked.walletId,
        credits: ranked.credits,
        kind: ranked.kind,
        weight:
          sql<number>`1::double precision / count(*) over (${rankedGroup}, ${ranked.walletId})`.as(
            "weight",
          ),
      })
      .from(ranked)
      .where(
        or(
          gte(ranked.createdAt, daysAgo(PRICE_DAYS)),
          lte(ranked.newer, ENOUGH_FOR_PRICE),
        ),
      ),
  );
  const weightedGroup = sql`partition by ${weighted.modelId}, ${weighted.kind}`;
  const covered = db.$with("covered").as(
    db
      .select({
        modelId: weighted.modelId,
        walletId: weighted.walletId,
        credits: weighted.credits,
        kind: weighted.kind,
        share:
          sql<number>`sum(${weighted.weight}) over (${weightedGroup} order by ${weighted.credits}) / sum(${weighted.weight}) over (${weightedGroup})`.as(
            "covered_share",
          ),
      })
      .from(weighted),
  );
  const rows = await db
    .with(answers, kinds, ranked, weighted, covered)
    .select({
      modelId: covered.modelId,
      kind: sql<AnswerKind>`${covered.kind}`,
      credits: sql<number>`greatest(min(${covered.credits}) filter (where ${covered.share} >= ${COVERED_SHARE - FLOAT_NOISE}::double precision), percentile_cont(0.5) within group (order by ${covered.credits}))::double precision`,
    })
    .from(covered)
    .groupBy(covered.modelId, covered.kind)
    .having(
      and(
        gte(sql`count(*)`, MIN_USUAL_ANSWERS),
        gte(sql`count(distinct ${covered.walletId})`, MIN_ANSWER_PEOPLE),
      ),
    );
  const models: Record<string, MeasuredAnswer> = {};
  for (const { modelId: id, kind, credits } of rows) {
    if (id !== null && kind === "usual") {
      models[id] = { usual: roundPrice(credits) };
    }
  }
  for (const { modelId: id, kind, credits } of rows) {
    const model = id === null ? undefined : models[id];
    if (model && kind !== "usual") {
      model[kind] = roundPrice(credits);
    }
  }
  return { models, scale: scaleOf(models) };
}

/** The newest answers of a host: its prices change more often than ours. */
const PRICED_ANSWERS = 200;

/**
 * What people pay per token, for the models whose listed price does not say
 * it. Each model on the host that answers most, at today's markup.
 */
export async function measureTokenPrices(
  now = new Date(),
): Promise<Record<string, PaidTokenPrices>> {
  const host = sql<string>`concat(${metadata}->>'apiProvider', '/', ${metadata}->>'upstreamProvider')`;
  const tokens = (
    key:
      | "inputTokens"
      | "outputTokens"
      | "cachedInputTokens"
      | "cacheWriteTokens",
  ): SQL<number> =>
    sql<number>`coalesce((${metadata}->>${sql.raw(`'${key}'`)})::double precision, 0)`;
  const answers = db.$with("answers").as(
    db
      .select({
        modelId,
        host: host.as("host"),
        input: tokens("inputTokens").as("input"),
        again: tokens("cachedInputTokens").as("again"),
        store: tokens("cacheWriteTokens").as("store"),
        write: tokens("outputTokens").as("write"),
        credits: CREDITS_TODAY.as("credits"),
        newer:
          sql<number>`row_number() over (partition by ${modelId}, ${host} order by ${createdAt} desc)`.as(
            "newer",
          ),
        answers:
          sql<number>`(count(*) over (partition by ${modelId}, ${host}))::int`.as(
            "answers",
          ),
      })
      .from(creditTransactions)
      .where(
        and(
          eq(creditTransactions.type, CreditTransactionType.USAGE),
          gte(createdAt, new Date(now.getTime() - RECENT_DAYS * DAY_MS)),
          lt(amount, 0),
          isNotNull(modelId),
          sql`${metadata} ? 'turnTiming'`,
          sql`${metadata} ? 'outputTokens'`,
          // Part of these is ours to pay: the charge is not the host's price.
          sql`not ${metadata} ?| array['cutOffCarriedUsd', 'shownPriceCarriedUsd']`,
          notInArray(creditTransactions.walletId, ADMIN_WALLETS),
        ),
      ),
  );
  const rows = await db
    .with(answers)
    .select()
    .from(answers)
    .where(lte(answers.newer, PRICED_ANSWERS));
  const byModel = Map.groupBy(rows, (row) => row.modelId);
  const prices: Record<string, PaidTokenPrices> = {};
  for (const [id, charges] of byModel) {
    const route =
      id === null ? undefined : getListedChatRoute(id, envAvailability);
    if (!route || typeof route.creditCost === "number") {
      continue;
    }
    const most = Math.max(...charges.map((row) => row.answers));
    const usualHost = charges.find((row) => row.answers === most)?.host;
    const paid = paidTokenPrices(
      charges
        .filter((row) => row.host === usualHost)
        .map(({ input, again, store, write, credits }) => ({
          read: Math.max(0, input - again - store),
          again,
          store,
          write,
          credits,
        })),
      listedTokenPrices(route),
    );
    if (paid) {
      prices[route.id] = paid;
    }
  }
  return prices;
}

/**
 * Credits one answer costs on average, by model id, at most a day old. Null
 * when it can't be read: then a page names no number of answers at all. The
 * same measurement sets the price of one answer (answer-price.ts).
 */
export const readAnswerAverages = createAnswerAverageReader(async () => {
  const [averages] = await Promise.all([
    measureAnswerAverages(),
    // Set as soon as it is known, also when the other read is slow or fails.
    Promise.all([measureUsualAnswers(), measureTokenPrices()]).then(
      ([answers, tokenPrices]) =>
        setMeasuredAnswers({ ...answers, tokenPrices }),
    ),
  ]);
  return averages;
});
