import "server-only";

import { and, count, gte, lt } from "drizzle-orm";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { isWebsiteOn } from "next-vibe/core/installation-modules/store.server";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { comparedFigure } from "next-vibe/dataflow/dashboard/analytics";
import { wantsFigure } from "next-vibe/dataflow/dashboard/figures";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { SenseActor } from "next-vibe/dataflow/engine/executor";
import type { EndpointLogger } from "next-vibe/logger/types";

import { listOwnServers } from "../ai-providers/own-servers/repository";
import { providerKeyStatuses } from "../ai-providers/repository";
import { getEnvAvailability } from "../availability/env-availability";
import { chatThreads } from "../chat/db";
import {
  approvalRows,
  runningProviders,
} from "../models/access/approval-list.server";
import { customSkills, publishedCommunitySkillCondition } from "../skills/db";
import { attentionFigure } from "./attention";
import type { AiSummaryOutput, AiSummaryRequest } from "./definition";
import {
  failedAnswersLink,
  failedTotal,
  readFailedAnswers,
} from "./failed-answers/repository";
import type { AiSummaryT } from "./i18n";
import { aiSummaryDashboard } from "./layout";

/** Aggregate counts only. Conversation content and private skill names stay outside the admin overview. */
export async function aiSummary(
  t: AiSummaryT,
  now = new Date(),
  range?: AiSummaryRequest["range"],
): Promise<ResponseType<AiSummaryOutput>> {
  const day = 86400000;
  const today = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
  );
  const end = range?.to ?? new Date(today);
  const from = range?.from ?? new Date(today - 7 * day);
  const previousFrom = new Date(2 * from.getTime() - end.getTime());
  try {
    const availability = await getEnvAvailability();
    const approved = availability.installationModels?.approved ?? null;
    // The same count as on the page that approves them.
    const usable = approvalRows().filter(
      (row) =>
        runningProviders(row, availability).length > 0 &&
        (approved === null ||
          row.ids.some((id) => Object.hasOwn(approved, id))),
    );
    const [keys, servers, published, reported, current, previous] =
      await Promise.all([
        providerKeyStatuses(),
        listOwnServers(),
        db
          .select({ total: count() })
          .from(customSkills)
          .where(and(publishedCommunitySkillCondition)),
        db
          .select({ total: count() })
          .from(customSkills)
          .where(gte(customSkills.reportCount, 1)),
        db
          .select({ total: count() })
          .from(chatThreads)
          .where(
            and(
              gte(chatThreads.createdAt, from),
              lt(chatThreads.createdAt, end),
            ),
          ),
        db
          .select({ total: count() })
          .from(chatThreads)
          .where(
            and(
              gte(chatThreads.createdAt, previousFrom),
              lt(chatThreads.createdAt, from),
            ),
          ),
      ]);
    const flagged = reported[0]?.total ?? 0;
    return success({
      summary: {
        from: from.toISOString().slice(0, 10),
        to: new Date(end.getTime() - 1).toISOString().slice(0, 10),
        attentionAvailable: true,
        recent: [],
        destinationCounts: [{ alias: "approved-models", count: usable.length }],
        attention: flagged
          ? [
              {
                label: "reported",
                count: flagged,
                severity: "warning",
                drill: { alias: "skill-moderation" },
              },
            ]
          : [],
        kpis: [
          {
            label: "models",
            format: "number",
            value: usable.length,
            drill: { alias: "approved-models" },
          },
          {
            label: "providers",
            format: "number",
            value:
              keys.filter(({ state }) => state !== "missing").length +
              servers.length,
            drill: { alias: "ai-providers" },
          },
          {
            label: "skills",
            format: "number",
            value: published[0]?.total ?? 0,
            drill: { alias: "skills" },
          },
          {
            label: "conversations",
            format: "number",
            value: current[0]?.total ?? 0,
            previous: previous[0]?.total ?? 0,
          },
        ],
      },
    });
  } catch {
    return fail({
      message: t("failed"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }
}

export async function openAiSummary(
  data: AiSummaryRequest,
  actor: SenseActor,
  logger: EndpointLogger,
  t: AiSummaryT,
): Promise<ResponseType<AiSummaryOutput>> {
  const report = await aiSummary(t, new Date(), data.range);
  if (!report.success) {
    return report;
  }
  const { summary } = report.data;
  const summaryRange = data.range ?? {
    from: new Date(summary.from),
    to: new Date(Date.parse(summary.to) + 86_400_000),
  };
  if (data.figures?.length) {
    const figure = (
      label: (typeof summary.kpis)[number]["label"],
    ): AiSummaryOutput["models"] => {
      const metric = summary.kpis.find((item) => item.label === label);
      return metric && wantsFigure(data.figures, label)
        ? comparedFigure(
            metric,
            { kind: "count" },
            {
              range: label === "conversations" ? summaryRange : undefined,
              note:
                label === "models"
                  ? t("modelsNote", { total: String(approvalRows().length) })
                  : undefined,
              link: metric.drill && {
                tool: metric.drill.alias,
                data: metric.drill.args,
              },
            },
          )
        : undefined;
    };
    const wantsAttention = wantsFigure(data.figures, "attention");
    const wantsFailed = wantsFigure(data.figures, "failedAnswers");
    const { from, to } = summaryRange;
    const [failed, failedBefore] = await Promise.all([
      wantsFailed ? readFailedAnswers(from, to) : null,
      wantsFailed
        ? readFailedAnswers(new Date(2 * from.getTime() - to.getTime()), from)
        : null,
    ]);
    const reported = summary.attention.find(
      ({ label }) => label === "reported",
    );
    const number = new Intl.NumberFormat(stableIntlLocale(actor.locale));
    return success({
      ...report.data,
      attention: wantsAttention
        ? await attentionFigure(actor.locale, t)
        : undefined,
      failedAnswers:
        failed && failedBefore
          ? comparedFigure(
              {
                value: failedTotal(failed),
                previous: failedTotal(failedBefore),
              },
              { kind: "count" },
              {
                range: summaryRange,
                better: "lower",
                link: failedAnswersLink(summaryRange),
              },
            )
          : undefined,
      models: figure("models"),
      providers: figure("providers"),
      skills: figure("skills"),
      conversations: figure("conversations"),
      moderation: wantsFigure(data.figures, "moderation")
        ? {
            kind: "status",
            link: { tool: "chat-moderation", label: t("reviewChats") },
            items: reported
              ? [
                  {
                    key: "reported",
                    label: t("reportedTotal", {
                      count: number.format(reported.count),
                    }),
                    state: "warning",
                    detail: t("reviewSkills"),
                    link: {
                      tool: reported.drill.alias,
                      label: t("reviewSkills"),
                    },
                  },
                ]
              : [
                  {
                    key: "clear",
                    label: summary.attentionAvailable
                      ? t("clear")
                      : t("unavailable"),
                    state: summary.attentionAvailable ? "ok" : "unknown",
                  },
                ],
          }
        : undefined,
    });
  }
  const dashboard = await SenseDashboardRepository.open({
    shipped: aiSummaryDashboard(await isWebsiteOn()),
    title: t("title"),
    actor,
    companyId: null,
    canShare: true,
    period: data.period,
    range: data.range,
    defaultRange: summaryRange,
    editing: data.editing,
    logger,
  });
  return dashboard.success
    ? success({ ...report.data, ...dashboard.data })
    : dashboard;
}
