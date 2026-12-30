import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import {
  countFigure,
  moneyFigure,
  textColumn,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import type {
  SenseColumn,
  SenseResult,
} from "next-vibe/dataflow/views/contracts/schema";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";

import { CrmActivityListRepository } from "../activity/list/repository";
import { CrmActivityDue, CrmActivityKind } from "../enum";
import { type CrmT, scopedTranslation } from "../i18n";
import { resolveCrmCompany } from "../shared/access";
import type {
  CrmPipelineFiguresRequestOutput,
  CrmPipelineFiguresResponseOutput,
} from "./definition";
import { UNASSIGNED_SALESPERSON } from "./filters";
import { crmPipelineRange } from "./period";
import { CrmPipelineReportRepository } from "./report";
import type {
  PipelineAmounts,
  PipelineOwnerRow,
  PipelineStageRow,
} from "./report-types";
import { CRM_WEBSITE_FIGURES } from "./website-figures";

type Groups = Extract<SenseResult, { kind: "groups" }>;
type Scalar = Extract<SenseResult, { kind: "scalar" }>;

function numberColumn(
  id: string,
  label: string,
  currencyColumn?: string,
): SenseColumn {
  return { id, label, type: "number", nullable: true, currencyColumn };
}

function groups(columns: SenseColumn[], rows: Groups["rows"]): Groups {
  return {
    kind: "groups",
    columns,
    rows: rows.slice(0, 1000),
    filteredTotal: rows.length,
    nextCursor: null,
  };
}

function stageGroups(rows: PipelineStageRow[], t: CrmT): Groups {
  return groups(
    [
      textColumn("stage", t("response.stageName")),
      numberColumn("count", t("response.count")),
      numberColumn("expected", t("response.expectedRevenue"), "currency"),
      numberColumn("weighted", t("response.weightedRevenue"), "currency"),
      textColumn("currency", t("fields.currency.label")),
    ],
    rows.map(
      ({
        stageId,
        stageName,
        currency,
        count,
        expectedRevenue,
        weightedRevenue,
      }) => ({
        key: `${stageId}:${currency ?? ""}`,
        cells: {
          stage: stageName,
          count,
          currency,
          expected: currency ? expectedRevenue : null,
          weighted: currency ? weightedRevenue : null,
        },
      }),
    ),
  );
}

function ownerGroups(owners: PipelineOwnerRow[], t: CrmT): Groups {
  return groups(
    [
      textColumn("owner", t("response.ownerName")),
      numberColumn("open", t("response.openCount")),
      numberColumn("weighted", t("response.weightedRevenue"), "currency"),
      numberColumn("won", t("response.wonCount")),
      numberColumn("lost", t("response.lostCount")),
      {
        ...numberColumn("rate", t("response.winRate")),
        unit: { kind: "ratio" },
      },
      numberColumn("wonRevenue", t("response.wonRevenue"), "currency"),
      textColumn("currency", t("fields.currency.label")),
    ],
    owners.flatMap((owner) => {
      const weighted = new Map(
        owner.openWeighted.map(({ currency, amount }) => [currency, amount]),
      );
      const won = new Map(
        owner.wonRevenue.map(({ currency, amount }) => [currency, amount]),
      );
      const currencies = [
        ...new Set([...weighted.keys(), ...won.keys()]),
      ].toSorted();
      return (currencies.length ? currencies : [null]).map(
        (currency, index) => ({
          key: `${owner.ownerUserId ?? "unassigned"}:${currency ?? ""}`,
          cells: {
            owner: owner.ownerName ?? t("pipelineReport.widget.noOwner"),
            currency,
            open: index === 0 ? owner.openCount : null,
            won: index === 0 ? owner.wonCount : null,
            lost: index === 0 ? owner.lostCount : null,
            rate:
              index === 0 && owner.winRate !== null
                ? owner.winRate / 100
                : null,
            weighted: currency ? (weighted.get(currency) ?? null) : null,
            wonRevenue: currency ? (won.get(currency) ?? null) : null,
          },
        }),
      );
    }),
  );
}

export class CrmPipelineFiguresRepository {
  static async read(
    userId: string,
    data: CrmPipelineFiguresRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CrmPipelineFiguresResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const range = crmPipelineRange(data);
    if (range.from >= range.to) {
      return fail({
        message: t("errors.invalidPeriod"),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      });
    }
    const access = await resolveCrmCompany(
      userId,
      data.companyId,
      CompanyMemberRole.VIEWER,
      logger,
      locale,
    );
    if (!access.success) {
      return access;
    }
    if (!access.data) {
      return success({});
    }

    const include = (
      ...names: (keyof CrmPipelineFiguresResponseOutput)[]
    ): boolean => wantsFigure(data.figures, ...names);
    const reportPromise = CrmPipelineReportRepository.getReport(
      {
        companyId: access.data.companyId,
        ownerUserId:
          data.ownerUserId === UNASSIGNED_SALESPERSON ? null : data.ownerUserId,
        range,
        includeWebsite: include(...CRM_WEBSITE_FIGURES),
      },
      logger,
      locale,
    );
    const callsPromise = include("todayCalls")
      ? CrmActivityListRepository.listActivities(
          userId,
          {
            companyId: access.data.companyId,
            due: CrmActivityDue.TODAY,
            kind: CrmActivityKind.CALL,
            page: 1,
            pageSize: 200,
          },
          logger,
          locale,
        )
      : undefined;
    const [report, calls] = await Promise.all([reportPromise, callsPromise]);
    if (calls && !calls.success) {
      return calls;
    }
    const todayCalls: Groups | undefined = calls?.success
      ? {
          kind: "groups",
          columns: [
            textColumn("contact", t("response.contactName")),
            textColumn("phone", t("response.phone")),
            textColumn("summary", t("response.summary")),
            textColumn("assigned", t("response.assignedName")),
          ],
          rows: calls.data.activities.map((activity) => ({
            key: activity.id,
            cells: {
              contact: activity.contactName ?? activity.opportunityTitle,
              phone: activity.phone ?? null,
              summary:
                activity.summary === t("inquiry.nextCall") ||
                activity.summary === activity.opportunityTitle
                  ? activity.opportunityTitle
                  : `${activity.opportunityTitle} · ${activity.summary}`,
              assigned: activity.assignedName,
            },
            link: {
              tool: "crm-opportunity",
              urlPathParams: { opportunityId: activity.opportunityId },
            },
            actions: calls.data.canWrite
              ? [
                  {
                    tool: "crm-activity-create",
                    label: t("inquiry.recordCall"),
                    data: {
                      opportunityId: activity.opportunityId,
                      completedActivityId: activity.id,
                      completedCallNote: "",
                      kind: CrmActivityKind.CALL,
                      summary: activity.opportunityTitle,
                    },
                  },
                ]
              : undefined,
          })),
          filteredTotal: calls.data.total,
          nextCursor: null,
        }
      : undefined;
    if (!report.success) {
      return report;
    }
    const {
      openCount,
      openRevenue,
      openWeighted,
      wonCount,
      lostCount,
      winRate,
      avgDaysToWin,
      wonRevenue,
      byStage,
      byOwner,
      platform,
    } = report.data;
    const interval = {
      from: range.from.toISOString(),
      to: range.to.toISOString(),
    };
    const money = (
      values: PipelineAmounts,
      withPeriod = false,
      note?: string,
    ): Scalar => {
      const extras = { note, range: withPeriod ? range : undefined };
      return values[0]
        ? moneyFigure(values, values[0].currency, extras)
        : countFigure(0, extras);
    };
    const metric = (value: number | null, unit?: Scalar["unit"]): Scalar => ({
      kind: "scalar",
      current: { value, state: value === null ? "missing" : "ready" },
      baseline: null,
      unit,
      range: interval,
    });

    return success({
      todayCalls,
      openCount: include("openCount") ? countFigure(openCount) : undefined,
      openRevenue: include("openRevenue")
        ? money(openRevenue, false, t("inquiry.possibleSalesHint"))
        : undefined,
      openWeighted: include("openWeighted")
        ? money(openWeighted, false, t("inquiry.likelySalesHint"))
        : undefined,
      byStage: include("byStage") ? stageGroups(byStage, t) : undefined,
      wonCount: include("wonCount")
        ? countFigure(wonCount, { range })
        : undefined,
      lostCount: include("lostCount")
        ? countFigure(lostCount, { range })
        : undefined,
      winRate: include("winRate")
        ? metric(winRate === null ? null : winRate / 100, { kind: "ratio" })
        : undefined,
      avgDaysToWin: include("avgDaysToWin") ? metric(avgDaysToWin) : undefined,
      wonRevenue: include("wonRevenue") ? money(wonRevenue, true) : undefined,
      byOwner: include("byOwner")
        ? { ...ownerGroups(byOwner, t), range: interval }
        : undefined,
      checkoutsStarted:
        platform && include("checkoutsStarted")
          ? countFigure(platform.checkoutsStarted, {
              range,
              note: t("pipelineReport.widget.platformHint"),
            })
          : undefined,
      newCustomers:
        platform && include("newCustomers")
          ? countFigure(platform.newCustomers, { range })
          : undefined,
      openCheckouts:
        platform && include("openCheckouts")
          ? countFigure(platform.openCheckouts, { range })
          : undefined,
      abandonedCheckouts:
        platform && include("abandonedCheckouts")
          ? countFigure(platform.abandonedCheckouts, { range })
          : undefined,
      websiteRevenue:
        platform && include("websiteRevenue")
          ? money(platform.websiteRevenue, true)
          : undefined,
    });
  }
}
