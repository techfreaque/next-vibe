/**
 * CRM Pipeline Analysis Repository
 * Computed from the opportunity rows themselves, so every figure matches the
 * pipeline: weighted revenue is the per-deal rounded amount summed up. Won
 * and lost count when wonAt/lostAt falls in the period (calendar days, UTC).
 */

import "server-only";

import { and, eq, gte, lt, or } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";

import { crmOpportunities } from "../../db";
import { OpportunityStatus } from "../../enum";
import { scopedTranslation } from "../../i18n";
import { weighted } from "../../opportunity/shared/records";
import { money, resolveCrmCompany, todayDay } from "../../shared/access";
import { crmDay } from "../../shared/endpoint-basics";
import {
  activeStages,
  ensureDefaultStages,
  stageDisplayName,
} from "../../stage/shared/stages";
import type {
  CrmPipelineReportRequestOutput,
  CrmPipelineReportResponseOutput,
} from "./definition";
import { platformFunnel } from "./platform-funnel";

type Amounts = { currency: string; amount: number }[];

const cents = (value: number): number => Math.round(value * 100) / 100;

/** Add an amount to a per-currency list, keeping currencies apart. */
function addAmount(
  list: Map<string, number>,
  currency: string,
  value: number,
): void {
  list.set(currency, cents((list.get(currency) ?? 0) + value));
}

function amounts(list: Map<string, number>): Amounts {
  return [...list.entries()]
    .toSorted(([left], [right]) => left.localeCompare(right))
    .map(([currency, amount]) => ({ currency, amount }));
}

function rate(won: number, lost: number): number | null {
  return won + lost === 0 ? null : Math.round((won / (won + lost)) * 1000) / 10;
}

function nextDay(day: string): Date {
  const date = new Date(`${day}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date;
}

interface StageReportRow {
  stageId: string;
  stageName: string;
  currency: string | null;
  count: number;
  expectedRevenue: number;
  weightedRevenue: number;
}

export class CrmPipelineReportRepository {
  static async getReport(
    userId: string,
    data: CrmPipelineReportRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CrmPipelineReportResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const today = todayDay();
    const periodFrom = data.from
      ? crmDay(data.from)
      : `${today.slice(0, 4)}-01-01`;
    const periodTo = data.to ? crmDay(data.to) : today;
    if (periodFrom > periodTo) {
      return fail({
        message: t("errors.invalidPeriod"),
        errorType: ErrorResponseTypes.BAD_REQUEST,
      });
    }
    const empty: CrmPipelineReportResponseOutput = {
      selectedCompanyId: null,
      periodFrom,
      periodTo,
      openCount: 0,
      openRevenue: [],
      openWeighted: [],
      wonCount: 0,
      lostCount: 0,
      winRate: null,
      avgDaysToWin: null,
      wonRevenue: [],
      platform: null,
      byStage: [],
      byOwner: [],
    };
    try {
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
        return success(empty);
      }
      const { companyId } = access.data;
      await ensureDefaultStages(companyId);
      const start = new Date(`${periodFrom}T00:00:00.000Z`);
      const end = nextDay(periodTo);
      const rows = await db
        .select({
          opportunity: crmOpportunities,
          ownerName: users.publicName,
        })
        .from(crmOpportunities)
        .leftJoin(users, eq(users.id, crmOpportunities.ownerUserId))
        .where(
          and(
            eq(crmOpportunities.companyId, companyId),
            or(
              eq(crmOpportunities.status, OpportunityStatus.OPEN),
              and(
                eq(crmOpportunities.status, OpportunityStatus.WON),
                gte(crmOpportunities.wonAt, start),
                lt(crmOpportunities.wonAt, end),
              ),
              and(
                eq(crmOpportunities.status, OpportunityStatus.LOST),
                gte(crmOpportunities.lostAt, start),
                lt(crmOpportunities.lostAt, end),
              ),
            ),
          ),
        );

      const stages = await activeStages(db, companyId);
      const platform = await platformFunnel(
        db,
        companyId,
        periodFrom,
        end.toISOString().slice(0, 10),
      );
      /** Open deals per stage and currency. */
      const perStage = new Map<
        string,
        Map<string, { count: number; expected: number; weighted: number }>
      >();
      const openRevenue = new Map<string, number>();
      const openWeighted = new Map<string, number>();
      const wonRevenue = new Map<string, number>();
      let openCount = 0;
      let wonCount = 0;
      let lostCount = 0;
      let daysToWin = 0;
      const owners = new Map<
        string,
        {
          ownerUserId: string | null;
          ownerName: string | null;
          openCount: number;
          openRevenue: Map<string, number>;
          openWeighted: Map<string, number>;
          wonCount: number;
          lostCount: number;
          wonRevenue: Map<string, number>;
        }
      >();

      for (const { opportunity, ownerName } of rows) {
        const revenue = money(opportunity.expectedRevenue) ?? 0;
        const ownerKey = opportunity.ownerUserId ?? "";
        const owner = owners.get(ownerKey) ?? {
          ownerUserId: opportunity.ownerUserId,
          ownerName,
          openCount: 0,
          openRevenue: new Map<string, number>(),
          openWeighted: new Map<string, number>(),
          wonCount: 0,
          lostCount: 0,
          wonRevenue: new Map<string, number>(),
        };
        owners.set(ownerKey, owner);
        if (opportunity.status === OpportunityStatus.OPEN) {
          const weight = weighted(revenue, opportunity.probability) ?? 0;
          openCount += 1;
          owner.openCount += 1;
          addAmount(openRevenue, opportunity.currency, revenue);
          addAmount(openWeighted, opportunity.currency, weight);
          addAmount(owner.openRevenue, opportunity.currency, revenue);
          addAmount(owner.openWeighted, opportunity.currency, weight);
          const byCurrency =
            perStage.get(opportunity.stageId) ??
            new Map<
              string,
              { count: number; expected: number; weighted: number }
            >();
          perStage.set(opportunity.stageId, byCurrency);
          const cell = byCurrency.get(opportunity.currency) ?? {
            count: 0,
            expected: 0,
            weighted: 0,
          };
          cell.count += 1;
          cell.expected = cents(cell.expected + revenue);
          cell.weighted = cents(cell.weighted + weight);
          byCurrency.set(opportunity.currency, cell);
        } else if (opportunity.status === OpportunityStatus.WON) {
          wonCount += 1;
          owner.wonCount += 1;
          addAmount(wonRevenue, opportunity.currency, revenue);
          addAmount(owner.wonRevenue, opportunity.currency, revenue);
          if (opportunity.wonAt) {
            daysToWin +=
              (opportunity.wonAt.getTime() - opportunity.createdAt.getTime()) /
              86_400_000;
          }
        } else {
          lostCount += 1;
          owner.lostCount += 1;
        }
      }

      const byStage = stages.flatMap((stage): StageReportRow[] => {
        const stageName = stageDisplayName(stage, t);
        const cells = [...(perStage.get(stage.id)?.entries() ?? [])]
          .toSorted(([left], [right]) => left.localeCompare(right))
          .map(([currency, cell]) => ({
            stageId: stage.id,
            stageName,
            currency,
            count: cell.count,
            expectedRevenue: cell.expected,
            weightedRevenue: cell.weighted,
          }));
        return cells.length
          ? cells
          : [
              {
                stageId: stage.id,
                stageName,
                currency: null,
                count: 0,
                expectedRevenue: 0,
                weightedRevenue: 0,
              },
            ];
      });
      return success({
        selectedCompanyId: companyId,
        periodFrom,
        periodTo,
        openCount,
        openRevenue: amounts(openRevenue),
        openWeighted: amounts(openWeighted),
        wonCount,
        lostCount,
        winRate: rate(wonCount, lostCount),
        avgDaysToWin:
          wonCount === 0 ? null : Math.round((daysToWin / wonCount) * 10) / 10,
        wonRevenue: amounts(wonRevenue),
        platform,
        byStage,
        byOwner: [...owners.values()]
          .map((owner) => ({
            ownerUserId: owner.ownerUserId,
            ownerName: owner.ownerName,
            openCount: owner.openCount,
            openRevenue: amounts(owner.openRevenue),
            openWeighted: amounts(owner.openWeighted),
            wonCount: owner.wonCount,
            lostCount: owner.lostCount,
            winRate: rate(owner.wonCount, owner.lostCount),
            wonRevenue: amounts(owner.wonRevenue),
          }))
          .toSorted((left, right) =>
            (left.ownerName ?? "").localeCompare(right.ownerName ?? ""),
          ),
      });
    } catch (error) {
      logger.error(
        "Failed to build the CRM pipeline report",
        parseError(error),
      );
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
