/**
 * Opens one row per cancellation a customer asked for, and keeps the answer.
 * The main reason and the customer's words also go to the plan's own row, which
 * the revenue figures, the operator mail and the customer view read.
 */

import "server-only";

import {
  and,
  desc,
  eq,
  gte,
  inArray,
  isNotNull,
  isNull,
  max,
} from "drizzle-orm";
import { isChatModelId } from "next-vibe/agent/ai-stream/models";
import { chatMessages, chatThreads } from "next-vibe/agent/chat/db";
import { ChatMessageRole } from "next-vibe/agent/chat/enum";
import { findModelName } from "next-vibe/agent/models/all-models";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { DbTransaction } from "next-vibe/database/utils/repository-helpers";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { sendsCustomerNotices } from "@/payment/customer-notice/repository";
import { type Subscription, subscriptions } from "@/subscription/db";
import {
  CancellationReason,
  CancellationSource,
  SubscriptionStatus,
} from "@/subscription/enum";

import {
  type FollowUpChoice,
  type SubscriptionCancellation,
  subscriptionCancellations,
} from "./db";
import type {
  CancellationAnswerGetRequestOutput,
  CancellationAnswerGetResponseOutput,
  CancellationAnswerPostRequestOutput,
  CancellationAnswerPostResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";
import { isCancellationToken } from "./link";
import { type AskedReason, askedReason, mainReason } from "./reasons";
import { type PaidModel, readSpending, withCheaperModels } from "./spent";

const MODEL_LOOKBACK_MS = 60 * 86_400_000;
/** Also how many of the models somebody paid for stand on the page. */
const MAX_MODELS = 5;
const MAX_CHATS_PER_MODEL = 3;

type Models = CancellationAnswerGetResponseOutput["cancellation"]["models"];

interface Found {
  answer: SubscriptionCancellation;
  subscription: Subscription;
  /** The signed-in customer, not just somebody with the mail link. */
  owner: boolean;
}

export class CancellationAnswerRepository {
  /** The open cancellation of this plan; a second call finds the same one. */
  static async open(
    subscription: Subscription,
  ): Promise<SubscriptionCancellation | null> {
    const given = subscription.cancellationReason;
    const words = subscription.cancellationComment;
    const reasons: AskedReason[] = given ? [askedReason(given)] : [];
    const answered = reasons.length > 0 || Boolean(words);
    await db
      .insert(subscriptionCancellations)
      .values({
        subscriptionId: subscription.id,
        userId: subscription.userId,
        planId: subscription.planId,
        billingInterval: subscription.billingInterval,
        source: subscription.cancellationSource,
        canceledAt: subscription.canceledAt ?? new Date(),
        reasons,
        followUpReason: words ? (reasons[0] ?? CancellationReason.OTHER) : null,
        followUpText: words,
        answeredAt: answered ? new Date() : null,
        answeredVia: answered ? "provider" : null,
      })
      .onConflictDoNothing();
    const [row] = await db
      .select()
      .from(subscriptionCancellations)
      .where(
        and(
          eq(subscriptionCancellations.subscriptionId, subscription.id),
          isNull(subscriptionCancellations.closedAt),
        ),
      )
      .limit(1);
    return row ?? null;
  }

  /** The plan goes on: the next cancellation is a new one. */
  static async close(
    plan: { subscriptionId: string } | { userId: string },
    executor: DbTransaction | typeof db = db,
  ): Promise<void> {
    await executor
      .update(subscriptionCancellations)
      .set({ closedAt: new Date() })
      .where(
        and(
          "userId" in plan
            ? eq(subscriptionCancellations.userId, plan.userId)
            : eq(subscriptionCancellations.subscriptionId, plan.subscriptionId),
          isNull(subscriptionCancellations.closedAt),
        ),
      );
  }

  private static async find(
    { id, token }: { id?: string; token?: string },
    user: JwtPayloadType,
  ): Promise<Found | null> {
    const signed = Boolean(id && token && isCancellationToken(id, token));
    if (!signed && user.isPublic) {
      return null;
    }
    const [row] = await db
      .select({
        answer: subscriptionCancellations,
        subscription: subscriptions,
      })
      .from(subscriptionCancellations)
      .innerJoin(
        subscriptions,
        eq(subscriptions.id, subscriptionCancellations.subscriptionId),
      )
      .where(
        and(
          isNull(subscriptionCancellations.closedAt),
          signed && id
            ? eq(subscriptionCancellations.id, id)
            : user.isPublic
              ? undefined
              : eq(subscriptionCancellations.userId, user.id),
        ),
      )
      .orderBy(desc(subscriptionCancellations.canceledAt))
      .limit(1);
    return row
      ? { ...row, owner: !user.isPublic && row.answer.userId === user.id }
      : null;
  }

  /** What this customer talked to lately, for "which model was it?". */
  private static async recentModels(
    userId: string,
    /** Chats that are not saved only show in what was paid. */
    paid: readonly PaidModel[],
  ): Promise<Models> {
    const last = max(chatMessages.createdAt);
    const rows = await db
      .select({
        model: chatMessages.model,
        threadId: chatThreads.id,
        title: chatThreads.title,
        last,
      })
      .from(chatThreads)
      .innerJoin(chatMessages, eq(chatMessages.threadId, chatThreads.id))
      .where(
        and(
          eq(chatThreads.userId, userId),
          inArray(chatThreads.rootFolderId, [
            DefaultFolderId.PRIVATE,
            DefaultFolderId.SHARED,
            DefaultFolderId.PUBLIC,
          ]),
          eq(chatMessages.role, ChatMessageRole.ASSISTANT),
          isNotNull(chatMessages.model),
          gte(chatMessages.createdAt, new Date(Date.now() - MODEL_LOOKBACK_MS)),
        ),
      )
      .groupBy(chatMessages.model, chatThreads.id, chatThreads.title)
      .orderBy(desc(last))
      .limit(100);
    const models = new Map<string, Models[number]>();
    for (const { model, threadId, title } of rows) {
      const name = model ? findModelName(model) : undefined;
      if (!model || !name) {
        continue;
      }
      const entry = models.get(model) ?? { id: model, name, chats: [] };
      if (entry.chats.length < MAX_CHATS_PER_MODEL) {
        entry.chats.push({ id: threadId, title });
      }
      models.set(model, entry);
    }
    for (const { id, name } of paid) {
      if (!models.has(id)) {
        models.set(id, { id, name, chats: [] });
      }
    }
    return [...models.values()].slice(0, MAX_MODELS);
  }

  static async read(
    data: CancellationAnswerGetRequestOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CancellationAnswerGetResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const found = await CancellationAnswerRepository.find(data, user);
      if (!found) {
        return fail({
          message: t("page.notCanceled"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const { answer, subscription, owner } = found;
      const since = new Date(Date.now() - MODEL_LOOKBACK_MS);
      const customerId = owner ? answer.userId : null;
      const spending = customerId
        ? await readSpending(customerId, since)
        : null;
      const end = subscription.cancelAt ?? subscription.currentPeriodEnd;
      const runs =
        subscription.status !== SubscriptionStatus.CANCELED &&
        end !== null &&
        end.getTime() > Date.now();
      return success({
        cancellation: {
          id: answer.id,
          plan: answer.planId,
          accessUntil: runs ? end.toISOString() : null,
          mailed: sendsCustomerNotices(subscription.provider),
          reasons: answer.reasons,
          // A forwarded mail must not show what somebody used or wrote.
          followUpChoices: answer.followUpChoices.flatMap(({ value }) =>
            owner || !isChatModelId(value) ? [value] : [],
          ),
          followUpText: owner ? answer.followUpText : null,
          threadId: owner ? answer.threadId : null,
          models:
            spending && answer.userId
              ? await CancellationAnswerRepository.recentModels(
                  answer.userId,
                  spending.models,
                )
              : [],
          spent:
            customerId && spending
              ? {
                  ...spending,
                  models: await withCheaperModels(
                    spending.models.slice(0, MAX_MODELS),
                    customerId,
                    since,
                  ),
                }
              : null,
        },
      });
    } catch (error) {
      logger.error("Cancellation could not be read", parseError(error));
      return fail({
        message: t("error.server"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /** Every tap sends the whole answer, so the last one always wins. */
  static async save(
    data: CancellationAnswerPostRequestOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CancellationAnswerPostResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const found = await CancellationAnswerRepository.find(data, user);
      if (!found) {
        return fail({
          message: t("page.notCanceled"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const { answer, subscription, owner } = found;
      const reasons = [...new Set(data.reasons)];
      const first = reasons[0] ?? null;
      const choices = await CancellationAnswerRepository.choices(
        found,
        first,
        data.followUpChoices,
      );
      // A link without an account leaves what it cannot see as it is.
      const words =
        data.followUpText === undefined
          ? answer.followUpText
          : data.followUpText?.trim() || null;
      const threadId =
        owner && first && data.threadId
          ? await CancellationAnswerRepository.ownThread(
              data.threadId,
              answer.userId,
            )
          : null;
      const news =
        reasons.some((reason) => !answer.reasons.includes(reason)) ||
        choices.some(
          ({ value }) =>
            !answer.followUpChoices.some((before) => before.value === value),
        ) ||
        (words !== null && words !== answer.followUpText) ||
        (threadId !== null && threadId !== answer.threadId);
      await db.transaction(async (tx) => {
        await tx
          .update(subscriptionCancellations)
          .set({
            reasons,
            followUpReason: first,
            followUpChoices: choices,
            followUpText: words,
            threadId,
            answeredAt: new Date(),
            answeredVia: data.token ? "mail" : "page",
            // Something new after the operator mail: it goes out again.
            ...(news && { reportedAt: null }),
          })
          .where(eq(subscriptionCancellations.id, answer.id));
        await tx
          .update(subscriptions)
          .set({
            cancellationReason: mainReason(reasons) ?? null,
            cancellationComment: words,
            cancellationSource:
              subscription.cancellationSource ?? CancellationSource.IN_APP,
          })
          .where(eq(subscriptions.id, subscription.id));
      });
      return success({ saved: true });
    } catch (error) {
      logger.error("Cancellation answer could not be saved", parseError(error));
      return fail({
        message: t("page.notSaved"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /** The picks as they are kept, a model with what it cost this customer. */
  private static async choices(
    { answer, owner }: Found,
    first: AskedReason | null,
    picked: readonly string[] | undefined,
  ): Promise<FollowUpChoice[]> {
    if (!first) {
      return [];
    }
    const before =
      answer.followUpReason === first ? answer.followUpChoices : [];
    // A link without an account leaves what it cannot see as it is.
    const unseen = owner
      ? []
      : before.filter(({ value }) => isChatModelId(value));
    const values = [...new Set(picked?.map((value) => value.trim()))].filter(
      (value) => value && !unseen.some((kept) => kept.value === value),
    );
    const isNew = (value: string): boolean =>
      !before.some((kept) => kept.value === value) && isChatModelId(value);
    const paid =
      first === CancellationReason.TOO_EXPENSIVE &&
      answer.userId &&
      values.some(isNew)
        ? (
            await readSpending(
              answer.userId,
              new Date(Date.now() - MODEL_LOOKBACK_MS),
            )
          ).models
        : [];
    return [
      ...unseen,
      ...values.map((value) => {
        const kept = before.find((one) => one.value === value);
        const credits = paid.find(({ id }) => id === value)?.creditsPerAnswer;
        return kept ?? { value, ...(credits !== undefined && { credits }) };
      }),
    ];
  }

  private static async ownThread(
    threadId: string,
    userId: string | null,
  ): Promise<string | null> {
    if (!userId) {
      return null;
    }
    const [row] = await db
      .select({ id: chatThreads.id })
      .from(chatThreads)
      .where(and(eq(chatThreads.id, threadId), eq(chatThreads.userId, userId)))
      .limit(1);
    return row?.id ?? null;
  }
}
