/** Why plans were canceled in a period: by reason, plan, model and answer. */

import "server-only";

import { and, desc, gte, lte } from "drizzle-orm";
import { findModelName } from "next-vibe/agent/models/all-models";
import { roundAnswerPrice } from "next-vibe/agent/models/pricing/answer-price";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import {
  countFigure,
  dateColumn,
  numberColumn,
  textColumn,
} from "next-vibe/dataflow/dashboard/figures";

import { USERS_VIEW_ALIAS } from "@/users/view/constants";
import { scopedTranslation as userViewTranslation } from "@/users/view/i18n";

import {
  type SubscriptionCancellation,
  subscriptionCancellations,
} from "../cancel/answer/db";
import { choiceLabel } from "../cancel/answer/labels";
import type { AskedReason } from "../cancel/answer/reasons";
import { scopedTranslation } from "../dashboard/i18n";
import { scopedTranslation as subscriptionTranslation } from "../i18n";
import type {
  SubscriptionFiguresRequestOutput,
  SubscriptionFiguresResponseOutput,
} from "./definition";

const DEFAULT_DAYS = 30;
const MAX_ANSWERS = 50;

type Figures = Pick<
  SubscriptionFiguresResponseOutput,
  "canceledWithReason" | "cancelReasons" | "cancelCostly" | "cancelAnswers"
>;

/** "Starter 12, Plus 3" */
function tally(names: readonly string[]): string | null {
  const counts = new Map<string, number>();
  for (const name of names) {
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return (
    [...counts]
      .toSorted(([, left], [, right]) => right - left)
      .map(([name, count]) => `${name} ${count}`)
      .join(", ") || null
  );
}

export async function cancellationFigures(
  range: SubscriptionFiguresRequestOutput["range"],
  wants: (name: keyof Figures) => boolean,
  locale: CountryLanguage,
): Promise<Figures> {
  if (
    !wants("canceledWithReason") &&
    !wants("cancelReasons") &&
    !wants("cancelCostly") &&
    !wants("cancelAnswers")
  ) {
    return {};
  }
  const { t } = scopedTranslation.scopedT(locale);
  const { t: subscriptionT } = subscriptionTranslation.scopedT(locale);
  const from =
    range?.from ?? new Date(Date.now() - DEFAULT_DAYS * 24 * 60 * 60 * 1000);
  const rows = await db
    .select()
    .from(subscriptionCancellations)
    .where(
      and(
        gte(subscriptionCancellations.canceledAt, from),
        range ? lte(subscriptionCancellations.canceledAt, range.to) : undefined,
      ),
    )
    .orderBy(desc(subscriptionCancellations.canceledAt));
  const answered = rows.filter(({ reasons }) => reasons.length > 0);
  const byReason = new Map<AskedReason, SubscriptionCancellation[]>();
  for (const row of answered) {
    for (const reason of row.reasons) {
      byReason.set(reason, [...(byReason.get(reason) ?? []), row]);
    }
  }
  const costly = new Map<string, number[]>();
  for (const { value, credits } of rows.flatMap((row) => row.followUpChoices)) {
    if (credits !== undefined) {
      costly.set(value, [...(costly.get(value) ?? []), credits]);
    }
  }
  // A reason taken back again leaves no answer.
  const replies = rows.filter(
    ({ reasons, followUpText }) => reasons.length > 0 || followUpText,
  );
  return {
    canceledWithReason: wants("canceledWithReason")
      ? {
          ...countFigure(rows.length ? answered.length / rows.length : 0, {
            better: "higher",
          }),
          unit: { kind: "ratio" },
        }
      : undefined,
    cancelReasons: wants("cancelReasons")
      ? {
          kind: "records",
          columns: [
            textColumn("reason", t("figures.reason")),
            numberColumn("count", t("figures.cancellations")),
            textColumn("plans", t("figures.plans")),
            textColumn("followUps", t("figures.followUps")),
          ],
          rows: [...byReason]
            .toSorted(([, left], [, right]) => right.length - left.length)
            .map(([reason, given]) => ({
              key: reason,
              cells: {
                reason: subscriptionT(reason),
                count: given.length,
                plans: tally(given.map(({ planId }) => subscriptionT(planId))),
                followUps: tally(
                  given.flatMap((row) =>
                    row.followUpReason === reason
                      ? row.followUpChoices.map(({ value }) =>
                          choiceLabel({ value }, locale),
                        )
                      : [],
                  ),
                ),
              },
            })),
          filteredTotal: byReason.size,
          nextCursor: null,
        }
      : undefined,
    cancelCostly: wants("cancelCostly")
      ? {
          kind: "records",
          columns: [
            textColumn("model", t("figures.model")),
            numberColumn("count", t("figures.cancellations")),
            numberColumn("paid", t("figures.paidPerAnswer")),
          ],
          rows: [...costly]
            .toSorted(([, left], [, right]) => right.length - left.length)
            .map(([id, paid]) => ({
              key: id,
              cells: {
                model: findModelName(id) ?? id,
                count: paid.length,
                paid: roundAnswerPrice(
                  paid.reduce((sum, one) => sum + one, 0) / paid.length,
                ),
              },
            })),
          filteredTotal: costly.size,
          nextCursor: null,
        }
      : undefined,
    cancelAnswers: wants("cancelAnswers")
      ? {
          kind: "records",
          columns: [
            dateColumn("canceledAt", t("figures.canceledAt")),
            textColumn("plan", t("figures.plan")),
            textColumn("reason", t("figures.reason")),
            textColumn("followUp", t("figures.followUps")),
            textColumn("words", t("figures.words")),
          ],
          rows: replies.slice(0, MAX_ANSWERS).map((row) => ({
            key: row.id,
            cells: {
              canceledAt: row.canceledAt.toISOString(),
              plan: subscriptionT(row.planId),
              reason: row.reasons.map((one) => subscriptionT(one)).join(", "),
              followUp:
                row.followUpChoices
                  .map((choice) => choiceLabel(choice, locale))
                  .join(", ") || null,
              words: row.followUpText,
            },
            link: row.userId
              ? {
                  tool: USERS_VIEW_ALIAS,
                  label: userViewTranslation
                    .scopedT(locale)
                    .t("get.titleShort"),
                  data: { userId: row.userId },
                }
              : undefined,
          })),
          filteredTotal: replies.length,
          nextCursor: null,
        }
      : undefined,
  };
}
