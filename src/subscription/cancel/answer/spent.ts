/**
 * What a customer's credits went into before they canceled: which models, what
 * an answer cost them, and which model of the same class costs less.
 */

import "server-only";

import { and, eq, gte, inArray, lt, or, type SQL, sql } from "drizzle-orm";
import {
  type ChatModelOption,
  isChatModelId,
} from "next-vibe/agent/ai-stream/models";
import { getEnvAvailability } from "next-vibe/agent/availability/env-availability";
import { chatMessages, chatThreads } from "next-vibe/agent/chat/db";
import { findModelName } from "next-vibe/agent/models/all-models";
import { estimateTurnCredits } from "next-vibe/agent/models/models";
import {
  ANSWER_TOKENS,
  answerPrice,
  listedAnswerPrice,
  type PageAnswers,
  roundAnswerPrice,
} from "next-vibe/agent/models/pricing/answer-price";
import {
  answeringRoute,
  getModelFacts,
  listModelFacts,
} from "next-vibe/agent/models/public-catalog/model-facts";
import {
  cheaperModels,
  CLEARLY_CHEAPER,
} from "next-vibe/agent/models/public-catalog/model-seo";
import { db } from "next-vibe/database";

import { creditTransactions, creditWallets } from "@/credits/db";
import { CreditHistoryUsageKind } from "@/credits/enum";
import { usageKindCondition } from "@/credits/history/filters";

import type { CancellationAnswerGetResponseOutput } from "./definition";

type Spent = NonNullable<
  CancellationAnswerGetResponseOutput["cancellation"]["spent"]
>;
export type PaidModel = Omit<Spent["models"][number], "cheaper">;
type Tokens = Pick<
  typeof ANSWER_TOKENS.usual,
  "inputTokens" | "cachedInputTokens" | "outputTokens"
>;

const { metadata, modelId, amount } = creditTransactions;

export async function readSpending(
  userId: string,
  since: Date,
): Promise<{ models: PaidModel[]; pictures: boolean; videos: boolean }> {
  const charges = db.$with("charges").as(
    db
      .select({
        modelId,
        credits: sql<number>`-${amount}`.as("credits"),
        kind: sql<
          "pictures" | "videos" | "answers" | null
        >`case when ${usageKindCondition(CreditHistoryUsageKind.IMAGE)} then 'pictures' when ${usageKindCondition(CreditHistoryUsageKind.VIDEO)} then 'videos' when ${usageKindCondition(CreditHistoryUsageKind.MESSAGE)} then 'answers' end`.as(
          "kind",
        ),
        // Two wallets can share the charge of one answer. Compacting a long
        // chat is part of what its answers cost and no answer of its own.
        answer: sql<
          string | null
        >`case when ${metadata}->>'requestType' is distinct from 'compacting' then coalesce(${metadata}->>'messageId', ${creditTransactions.id}::text) end`.as(
          "answer",
        ),
      })
      .from(creditTransactions)
      .where(
        and(
          // Free credits are charged to the wallet of the device.
          or(
            eq(creditTransactions.spendingUserId, userId),
            inArray(
              creditTransactions.walletId,
              db
                .select({ id: creditWallets.id })
                .from(creditWallets)
                .where(eq(creditWallets.userId, userId)),
            ),
          ),
          gte(creditTransactions.createdAt, since),
          lt(amount, 0),
        ),
      ),
  );
  const spent = sql<number>`sum(${charges.credits})::double precision`;
  const rows = await db
    .with(charges)
    .select({
      modelId: charges.modelId,
      kind: charges.kind,
      credits: spent,
      answers: sql<number>`count(distinct ${charges.answer})::int`,
    })
    .from(charges)
    .groupBy(charges.modelId, charges.kind)
    .orderBy(sql`${spent} desc`);
  return {
    models: rows.flatMap(({ modelId: id, kind, credits, answers }) => {
      const name = id && isChatModelId(id) ? findModelName(id) : undefined;
      return id && name && kind === "answers" && answers > 0
        ? [
            {
              id,
              name,
              creditsPerAnswer: roundAnswerPrice(credits / answers),
            },
          ]
        : [];
    }),
    pictures: rows.some(({ kind }) => kind === "pictures"),
    videos: rows.some(({ kind }) => kind === "videos"),
  };
}

const average = (key: string): SQL<number> =>
  sql<number>`coalesce(avg((${chatMessages.metadata}->>${key})::numeric), 0)::double precision`;

/** What a request of this customer held on average, per model. */
async function readTokens(
  userId: string,
  since: Date,
  models: readonly PaidModel[],
): Promise<Map<string | null, Tokens>> {
  const rows = await db
    .select({
      model: chatMessages.model,
      newTokens: average("promptTokens"),
      cachedInputTokens: average("cachedInputTokens"),
      outputTokens: average("completionTokens"),
    })
    .from(chatMessages)
    .innerJoin(chatThreads, eq(chatThreads.id, chatMessages.threadId))
    .where(
      and(
        eq(chatThreads.userId, userId),
        gte(chatMessages.createdAt, since),
        inArray(
          chatMessages.model,
          models.flatMap(({ id }) => (isChatModelId(id) ? [id] : [])),
        ),
        sql`(${chatMessages.metadata}->>'creditCost')::numeric > 0`,
      ),
    )
    .groupBy(chatMessages.model);
  return new Map(
    rows.map(({ model, newTokens, cachedInputTokens, outputTokens }) => [
      model,
      {
        inputTokens: newTokens + cachedInputTokens,
        cachedInputTokens,
        outputTokens,
      },
    ]),
  );
}

/** An answer with these tokens, moved by what we measured on the route. */
function priceOf(
  route: ChatModelOption,
  tokens: Tokens,
  measured: PageAnswers,
): number {
  const listed = listedAnswerPrice(route);
  return (
    estimateTurnCredits(
      route,
      tokens.inputTokens,
      tokens.outputTokens,
      tokens.cachedInputTokens,
    ) * (listed > 0 ? answerPrice(route, measured) / listed : 1)
  );
}

/** The same with what the answers would have cost on a cheaper model. */
export async function withCheaperModels(
  models: readonly PaidModel[],
  userId: string,
  since: Date,
): Promise<Spent["models"]> {
  if (models.length === 0) {
    return [];
  }
  const availability = await getEnvAvailability();
  const catalog = listModelFacts(availability);
  const tokens = await readTokens(userId, since, models);
  const used = new Set<string>(models.map(({ id }) => id));
  return models.map((model) => {
    const facts = isChatModelId(model.id)
      ? getModelFacts(model.id, availability)
      : null;
    const own = facts && answeringRoute(facts.id, availability);
    if (!facts || !own) {
      return { ...model, cheaper: null };
    }
    // Incognito chats stay on the device: a usual answer stands for theirs.
    const held = tokens.get(model.id) ?? ANSWER_TOKENS.usual;
    const scale =
      model.creditsPerAnswer / priceOf(own, held, availability.measuredAnswers);
    const [cheaper = null] = cheaperModels(facts, catalog)
      .filter(({ id }) => !used.has(id))
      .flatMap(({ id, name }) => {
        const route = answeringRoute(id, availability);
        const credits = route
          ? scale * priceOf(route, held, availability.measuredAnswers)
          : Infinity;
        return credits < model.creditsPerAnswer * CLEARLY_CHEAPER
          ? [{ name, credits: roundAnswerPrice(credits) }]
          : [];
      });
    return { ...model, cheaper };
  });
}
