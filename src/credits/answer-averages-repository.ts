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
  notExists,
  or,
  type SQL,
  sql,
} from "drizzle-orm";
import { ApiProvider } from "next-vibe/agent/models/models";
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
          notExists(
            db
              .select({ one: sql`1` })
              .from(userRoles)
              .where(
                and(
                  eq(userRoles.userId, creditWallets.userId),
                  eq(userRoles.role, UserPermissionRole.ADMIN),
                ),
              ),
          ),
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

/**
 * Credits one answer costs on average, by model id, at most a day old. Null
 * when it can't be read: then a page names no number of answers at all.
 */
export const readAnswerAverages = createAnswerAverageReader(
  measureAnswerAverages,
);
