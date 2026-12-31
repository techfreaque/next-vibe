import "server-only";

import { and, count, desc, eq, gte, lt, max, type SQL, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { SEO_LOCALES } from "next-vibe/core/i18n/core/seo-locales";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import {
  coveredDays,
  dateColumn,
  numberColumn,
  textColumn,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import { sensePeriodRange } from "next-vibe/dataflow/dashboard/schema";
import type { SenseActor } from "next-vibe/dataflow/engine/executor";
import type { SenseLink } from "next-vibe/dataflow/views/contracts/schema";
import { ERROR_LOGS_ALIAS } from "next-vibe/logger/error-monitor/logs/constants";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { scopedTranslation as streamTranslation } from "../../ai-stream/stream/i18n";
import { chatMessages } from "../../chat/db";
import { ChatMessageRole } from "../../chat/enum";
import { routeLabel } from "../../models/access/approval-list.server";
import { findModelName } from "../../models/all-models";
import { ApiProvider } from "../../models/models";
import type { AiSummaryT } from "../i18n";
import {
  type Advice,
  FAILED_ANSWERS_ALIAS,
  type Failure,
  NOT_RECORDED,
} from "./constants";
import type { FailedAnswersRequest, FailedAnswersResponse } from "./definition";
import { failedAnswersDashboard } from "./layout";
import {
  adviceFor,
  agentReasonOf,
  failureOf,
  needsPerson,
  reasonOf,
} from "./reason";

const DAY = 86_400_000;
const LISTED = 100;
/** Rows read to fill the list: pauses and stops among them are left out. */
const READ = 5000;
const MAX_TEXT = 240;
const MAX_CAUSE = 300;

/** Failed answers of one model at one provider. Old rows do not name both. */
export interface FailedModel {
  failure: Failure;
  model: string | null;
  provider: string | null;
  total: number;
  last: Date;
}

const answered = alias(chatMessages, "answered");
const streamError = sql`${chatMessages.metadata}->'streamError'`;
const route = sql`${streamError}->'refusal'->'providerRoute'`;
const stored = {
  errorType: chatMessages.errorType,
  key: sql<string | null>`${streamError}->>'key'`,
  cause: sql<string | null>`${streamError}->>'cause'`,
  provider: sql<string | null>`${route}->>'apiProvider'`,
  // The step before the failure was written by the same model.
  model: sql<
    string | null
  >`COALESCE(${chatMessages.model}, ${route}->>'model', ${answered.model})`,
};

function failedBetween(from: Date, to: Date): SQL | undefined {
  return and(
    eq(chatMessages.role, ChatMessageRole.ERROR),
    gte(chatMessages.createdAt, from),
    lt(chatMessages.createdAt, to),
  );
}

/** The most failures first. */
export async function readFailedAnswers(
  from: Date,
  to: Date,
): Promise<FailedModel[]> {
  const rows = await db
    .select({ ...stored, total: count(), last: max(chatMessages.createdAt) })
    .from(chatMessages)
    .leftJoin(answered, eq(answered.id, chatMessages.parentId))
    .where(failedBetween(from, to))
    .groupBy(sql`1, 2, 3, 4, 5`);
  const failed = new Map<string, FailedModel>();
  for (const row of rows) {
    const failure = failureOf(row);
    if (failure && row.last) {
      const id = `${failure}:${row.model}:${row.provider}`;
      const known = failed.get(id);
      failed.set(id, {
        failure,
        model: row.model,
        provider: row.provider,
        total: row.total + (known?.total ?? 0),
        last: known && known.last > row.last ? known.last : row.last,
      });
    }
  }
  return [...failed.values()].toSorted((a, b) => b.total - a.total);
}

export function failedTotal(
  failed: readonly Pick<FailedModel, "total">[],
): number {
  return failed.reduce((sum, { total }) => sum + total, 0);
}

export function providerName(id: string | null): string | null {
  const known = z.enum(ApiProvider).safeParse(id);
  return known.success ? routeLabel(known.data) : id;
}

export function modelName(id: string | null): string | null {
  return id && (findModelName(id) ?? id);
}

/** Opens the answers behind a number. */
export function failedAnswersLink(
  range: { from: Date; to: Date },
  {
    failure,
    model,
    provider,
    cause,
    advice,
  }: Partial<
    Pick<FailedAnswer, "failure" | "model" | "provider" | "cause" | "advice">
  > = {},
  label?: string,
): SenseLink {
  return {
    tool: FAILED_ANSWERS_ALIAS,
    label,
    data: {
      range: { from: range.from.toISOString(), to: range.to.toISOString() },
      ...(failure && { failure }),
      ...(model !== undefined && { model: model ?? NOT_RECORDED }),
      ...(provider !== undefined && { provider: provider ?? NOT_RECORDED }),
      ...(cause && { reason: cause }),
      ...(advice && { advice }),
    },
  };
}

/** The place where a step is done. */
export function stepLink(advice: Advice, t: AiSummaryT): SenseLink | undefined {
  switch (advice) {
    case "account":
    case "agentAccount":
      return { tool: "ai-providers", label: t("openProviders") };
    case "otherModel":
      return { tool: "approved-models", label: t("openModels") };
    case "errorLog":
      return { tool: ERROR_LOGS_ALIAS, label: t("openErrors") };
    default:
      return undefined;
  }
}

/** What people read where no cause was known, in every language. */
const GENERAL_TEXTS: ReadonlySet<string> = new Set(
  SEO_LOCALES.map((locale) =>
    streamTranslation.scopedT(locale).t("errors.streamError"),
  ),
);

const failBodySchema = z.object({ message: z.string() });

/** The text of the error message, which some paths store as an answer body. */
function shownText(content: string | null): string {
  if (!content?.startsWith("{")) {
    return content ?? "";
  }
  try {
    return failBodySchema.safeParse(JSON.parse(content)).data?.message ?? "";
  } catch {
    return "";
  }
}

export interface FailedAnswer {
  id: string;
  at: Date;
  failure: Failure;
  model: string | null;
  provider: string | null;
  /** The reason in the viewer's language. */
  reason: string;
  /** The same reason in every language, to ask for it again. */
  cause: string;
  advice: Advice;
}

/** Never the conversation: only our own error message and the provider's reason. */
export async function readAnswers(
  data: Pick<
    FailedAnswersRequest,
    "failure" | "model" | "provider" | "reason" | "advice"
  >,
  range: { from: Date; to: Date },
  t: AiSummaryT,
): Promise<FailedAnswer[]> {
  const rows = await db
    .select({
      ...stored,
      id: chatMessages.id,
      at: chatMessages.createdAt,
      content: chatMessages.content,
      said: sql<string | null>`${streamError}->'refusal'->>'message'`,
    })
    .from(chatMessages)
    .leftJoin(answered, eq(answered.id, chatMessages.parentId))
    .where(failedBetween(range.from, range.to))
    .orderBy(desc(chatMessages.createdAt))
    .limit(READ);
  return rows.flatMap((row) => {
    const failure = failureOf(row);
    if (!failure || !matches({ ...row, failure }, data)) {
      return [];
    }
    const text = shownText(row.content);
    const reason = reasonOf(row) ?? agentReasonOf(text);
    // Only a text that says more than "it failed", quoted as the person saw it.
    const shown = reason || GENERAL_TEXTS.has(text) ? "" : text;
    const cause = [reason ?? (shown || "failures.reasons.unknown"), row.said]
      .filter(Boolean)
      .join(" | ")
      .slice(0, MAX_CAUSE);
    const advice = adviceFor(failure, reason, row.model);
    if (
      (data.reason && data.reason !== cause) ||
      (data.advice && data.advice !== advice)
    ) {
      return [];
    }
    return [
      {
        id: row.id,
        at: row.at,
        failure,
        model: row.model,
        provider: row.provider,
        cause,
        reason: [
          shown
            ? t("failures.shown", { text: shown })
            : t(reason ?? "failures.reasons.unknown"),
          row.said ? t("failures.said", { text: row.said }) : "",
        ]
          .filter(Boolean)
          .join(" ")
          .slice(0, MAX_TEXT),
        advice,
      },
    ];
  });
}

/** The same failure of the same model once, with how often it happened. */
function byReason(
  answers: readonly FailedAnswer[],
): (FailedAnswer & { total: number })[] {
  const groups = new Map<string, FailedAnswer & { total: number }>();
  for (const answer of answers) {
    const { failure, model, provider, cause } = answer;
    const key = JSON.stringify([failure, model, provider, cause]);
    const group = groups.get(key);
    if (group) {
      group.total += 1;
    } else {
      groups.set(key, { ...answer, total: 1 });
    }
  }
  // What somebody has to do comes before what ends by itself.
  return [...groups.values()].toSorted(
    (a, b) =>
      Number(needsPerson(b.advice)) - Number(needsPerson(a.advice)) ||
      b.total - a.total ||
      b.at.getTime() - a.at.getTime(),
  );
}

function matches(
  row: Pick<FailedModel, "model" | "provider"> & { failure: Failure | null },
  {
    failure,
    model,
    provider,
  }: Pick<FailedAnswersRequest, "failure" | "model" | "provider">,
): boolean {
  return (
    row.failure !== null &&
    (!failure || row.failure === failure) &&
    (!model || (row.model ?? NOT_RECORDED) === model) &&
    (!provider || (row.provider ?? NOT_RECORDED) === provider)
  );
}

export async function openFailedAnswers(
  data: FailedAnswersRequest,
  actor: SenseActor,
  logger: EndpointLogger,
  t: AiSummaryT,
): Promise<ResponseType<FailedAnswersResponse>> {
  const now = Date.now();
  const range = data.range ??
    (data.period && sensePeriodRange(data.period)) ?? {
      from: new Date(now - 7 * DAY),
      to: new Date(now),
    };
  if (data.figures?.length) {
    const failed = (await readFailedAnswers(range.from, range.to)).filter(
      (row) => matches(row, data),
    );
    const answers =
      wantsFigure(data.figures, "reasons") ||
      wantsFigure(data.figures, "answers")
        ? await readAnswers(data, range, t)
        : [];
    const reasons = byReason(answers);
    const shared = {
      kind: "records",
      range: coveredDays(range),
      note: t(failed.length === 0 ? "failures.none" : "failures.days"),
      nextCursor: null,
    } as const;
    return success({
      reasons: wantsFigure(data.figures, "reasons")
        ? {
            ...shared,
            columns: [
              textColumn("reason", t("failures.reason")),
              textColumn("model", t("failures.model")),
              textColumn("provider", t("failures.provider")),
              numberColumn("total", t("failures.total")),
              { ...dateColumn("last", t("failures.last")), showTime: true },
              {
                ...textColumn("advice", t("failures.next")),
                compactLine: true,
              },
            ],
            rows: reasons.slice(0, LISTED).map((row) => {
              const { id, at, model, provider, reason, total, advice } = row;
              const step = stepLink(advice, t);
              return {
                key: id,
                cells: {
                  reason,
                  model: modelName(model) ?? t("failures.notRecorded"),
                  provider: providerName(provider),
                  total,
                  last: at.toISOString(),
                  advice: t(`failures.advice.${advice}`),
                },
                // The answers behind it. A page that shows them opens nothing.
                ...(data.reason ? {} : { link: failedAnswersLink(range, row) }),
                ...(step ? { actions: [step] } : {}),
              };
            }),
            filteredTotal: reasons.length,
          }
        : undefined,
      byModel: wantsFigure(data.figures, "byModel")
        ? {
            ...shared,
            columns: [
              textColumn("model", t("failures.model")),
              textColumn("provider", t("failures.provider")),
              textColumn("kind", t("failures.kind")),
              numberColumn("total", t("failures.total")),
              dateColumn("last", t("failures.last")),
            ],
            rows: failed.map(({ failure, model, provider, total, last }) => ({
              key: `${failure}:${model}:${provider}`,
              cells: {
                model: modelName(model) ?? t("failures.notRecorded"),
                provider: providerName(provider),
                kind: t(`failures.kinds.${failure}`),
                total,
                last: last.toISOString(),
              },
              link: failedAnswersLink(range, { failure, model, provider }),
            })),
            filteredTotal: failed.length,
          }
        : undefined,
      answers: wantsFigure(data.figures, "answers")
        ? {
            ...shared,
            columns: [
              { ...dateColumn("at", t("failures.at")), showTime: true },
              textColumn("model", t("failures.model")),
              textColumn("provider", t("failures.provider")),
              textColumn("reason", t("failures.reason")),
            ],
            rows: answers
              .slice(0, LISTED)
              .map(({ id, at, model, provider, reason }) => ({
                key: id,
                cells: {
                  at: at.toISOString(),
                  model: modelName(model) ?? t("failures.notRecorded"),
                  provider: providerName(provider),
                  reason,
                },
              })),
            filteredTotal: answers.length,
          }
        : undefined,
    });
  }
  return SenseDashboardRepository.open({
    shipped: failedAnswersDashboard(data.reason !== undefined),
    title: t("failures.title"),
    actor,
    companyId: null,
    canShare: true,
    period: data.period,
    range: data.range,
    defaultRange: range,
    editing: data.editing,
    sourceParams: {
      ...(data.failure ? { failure: data.failure } : {}),
      ...(data.model ? { model: data.model } : {}),
      ...(data.provider ? { provider: data.provider } : {}),
      ...(data.reason ? { reason: data.reason } : {}),
      ...(data.advice ? { advice: data.advice } : {}),
    },
    logger,
  });
}
