/**
 * Absorbed provider cost - Repository
 * Combines uncharged provider costs and covered ledger costs per UTC day,
 * provider and model.
 */

import "server-only";

import { and, eq, gte, lt, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import { sensePeriodRange } from "next-vibe/dataflow/dashboard/schema";
import { sharedRead } from "next-vibe/dataflow/dashboard/shared-read";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CHARGE_WAIVERS } from "@/credits/charge-waiver";
import { creditTransactions } from "@/credits/db";
import { CreditTransactionType } from "@/credits/enum";
import { notSignupCarryover } from "@/credits/usage-filter";
import {
  type AbsorbedCostGroup,
  absorbedCostGroups,
} from "@/vibe/agent/ai-stream/provider-costs/absorbed";

import { FINANCE_CONFIG } from "../config";
import { groupProviderCostUsd } from "../consumption";
import { dayKey, startOfUtcDay } from "../logic";
import { PROVIDER_ADAPTERS } from "../sources/providers";
import type { AbsorbedCostsRequest, AbsorbedCostsResponse } from "./definition";
import { scopedTranslation } from "./i18n";
import { absorbedCostsDashboard } from "./layout";

type AbsorbedCostsReport = Omit<AbsorbedCostsResponse, "view">;

/** Models listed, biggest absorbed cost first. */
const MAX_MODELS = 20;

interface CoveredProviderCost {
  day: string;
  provider: string;
  modelId: string | null;
  costUsd: number;
}

function providerLabel(apiProvider: string): string {
  return (
    PROVIDER_ADAPTERS.find((adapter) =>
      adapter.apiProviders.includes(apiProvider),
    )?.label ?? apiProvider
  );
}

const round4 = (value: number): number => Math.round(value * 1e4) / 1e4;

function share(totals: Totals): number | null {
  const total = totals.unpaidAttemptUsd + totals.coveredUsd;
  return total > 0
    ? Math.round((totals.unpaidAttemptUsd / total) * 1000) / 10
    : null;
}

interface Totals {
  absorbedUsd: number;
  unpaidAttemptUsd: number;
  attempts: number;
  coveredUsd: number;
  unsettledAttempts: number;
}

function add(target: Totals, row: AbsorbedCostGroup): void {
  target.absorbedUsd += row.absorbedUsd;
  target.unpaidAttemptUsd += row.unpaidAttemptUsd;
  target.attempts += row.attempts;
  target.unsettledAttempts += row.unsettledAttempts;
}

const empty = (): Totals => ({
  absorbedUsd: 0,
  unpaidAttemptUsd: 0,
  attempts: 0,
  coveredUsd: 0,
  unsettledAttempts: 0,
});

/** Pure shaping of the grouped rows (tested). */
function shapeAbsorbedCosts(
  groups: readonly AbsorbedCostGroup[],
  coveredCosts: readonly CoveredProviderCost[],
  range: { from: Date; to: Date },
): AbsorbedCostsReport {
  const total = empty();
  const byDay = new Map<
    string,
    Totals & { day: string; apiProvider: string }
  >();
  const byModel = new Map<
    string,
    Totals & { apiProvider: string; modelId: string }
  >();
  const waived = new Map<string, AbsorbedCostsResponse["waived"][number]>();
  for (const row of groups) {
    add(total, row);
    for (const reason of CHARGE_WAIVERS) {
      const { usd, charges } = row.waived[reason];
      if (charges === 0) {
        continue;
      }
      const key = `${reason}\u0000${row.apiProvider}\u0000${row.modelId ?? ""}`;
      const line = waived.get(key) ?? {
        reason,
        apiProvider: row.apiProvider,
        providerLabel: providerLabel(row.apiProvider),
        modelId: row.modelId ?? "",
        absorbedUsd: 0,
        charges: 0,
      };
      line.absorbedUsd = round4(line.absorbedUsd + usd);
      line.charges += charges;
      waived.set(key, line);
    }
    const dayKeyValue = `${row.day}\u0000${row.apiProvider}`;
    const day = byDay.get(dayKeyValue) ?? {
      ...empty(),
      day: row.day,
      apiProvider: row.apiProvider,
    };
    add(day, row);
    byDay.set(dayKeyValue, day);
    if (row.modelId !== null) {
      const modelKey = `${row.apiProvider}\u0000${row.modelId}`;
      const model = byModel.get(modelKey) ?? {
        ...empty(),
        apiProvider: row.apiProvider,
        modelId: row.modelId,
      };
      add(model, row);
      byModel.set(modelKey, model);
    }
  }
  for (const { day, provider, modelId, costUsd } of coveredCosts) {
    total.coveredUsd += costUsd;
    const daily = byDay.get(`${day}\u0000${provider}`);
    if (daily) {
      daily.coveredUsd += costUsd;
    }
    const model =
      modelId === null ? undefined : byModel.get(`${provider}\u0000${modelId}`);
    if (model) {
      model.coveredUsd += costUsd;
    }
  }
  return {
    windowFrom: dayKey(range.from),
    windowTo: dayKey(new Date(range.to.getTime() - 1)),
    totalAbsorbedUsd: round4(total.absorbedUsd),
    totalAttempts: total.attempts,
    sharePct: share(total),
    unsettledAttempts: total.unsettledAttempts,
    waived: [...waived.values()].toSorted(
      (a, b) => b.charges - a.charges || b.absorbedUsd - a.absorbedUsd,
    ),
    daily: [...byDay.values()]
      // Days with only unchecked attempts are counted in unsettledAttempts.
      .filter((day) => day.attempts > 0)
      .toSorted(
        (a, b) => b.day.localeCompare(a.day) || b.absorbedUsd - a.absorbedUsd,
      )
      .map((day) => ({
        day: day.day,
        apiProvider: day.apiProvider,
        providerLabel: providerLabel(day.apiProvider),
        absorbedUsd: round4(day.absorbedUsd),
        attempts: day.attempts,
        sharePct: share(day),
        unsettledAttempts: day.unsettledAttempts,
      })),
    models: [...byModel.values()]
      .filter((model) => model.attempts > 0)
      .toSorted((a, b) => b.absorbedUsd - a.absorbedUsd)
      .slice(0, MAX_MODELS)
      .map((model) => ({
        apiProvider: model.apiProvider,
        providerLabel: providerLabel(model.apiProvider),
        modelId: model.modelId,
        absorbedUsd: round4(model.absorbedUsd),
        attempts: model.attempts,
        sharePct: share(model),
      })),
  };
}

export class AbsorbedCostsRepository {
  /** Shared input for the report and its dashboard figures. */
  static async read(range: { from: Date; to: Date }): Promise<{
    groups: AbsorbedCostGroup[];
    report: AbsorbedCostsReport;
  }> {
    const [groups, coveredCosts] = await Promise.all([
      absorbedCostGroups(range),
      this.coveredCosts(range),
    ]);
    return { groups, report: shapeAbsorbedCosts(groups, coveredCosts, range) };
  }

  static readonly readShared = sharedRead(
    ({
      from,
      to,
    }: {
      from: Date;
      to: Date;
      locale: CountryLanguage;
      logger: EndpointLogger;
    }) => `${from.toISOString()}|${to.toISOString()}`,
    async ({
      from,
      to,
      locale,
      logger,
    }): Promise<
      ResponseType<Awaited<ReturnType<typeof AbsorbedCostsRepository.read>>>
    > => {
      try {
        return success(await AbsorbedCostsRepository.read({ from, to }));
      } catch (error) {
        logger.error(
          "[Finance] Absorbed provider cost report failed",
          parseError(error),
        );
        return fail({
          message: scopedTranslation.scopedT(locale).t("errors.server.title"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
    },
  );

  private static async coveredCosts(range: {
    from: Date;
    to: Date;
  }): Promise<CoveredProviderCost[]> {
    const table = creditTransactions;
    const day = sql<string>`to_char(${table.createdAt}, 'YYYY-MM-DD')`;
    const apiProvider = sql<
      string | null
    >`nullif(${table.metadata}->>'apiProvider', '')`;
    const upstream = sql`(${table.metadata}->>'upstreamCostUsd')::numeric`;
    const fallback = sql`(${table.metadata}->>'fallbackCostUsd')::numeric`;
    const absorbed = sql`coalesce((${table.metadata}->>'absorbedCostUsd')::numeric, 0)`;
    const hasCost = sql`(${upstream} is not null or ${fallback} is not null)`;
    // The ledger apportions each run's cost across its wallet and pack debits.
    const rows = await db
      .select({
        day,
        apiProvider,
        modelId: table.modelId,
        recordedCostUsd: sql<number>`sum(case when ${hasCost}
          then coalesce(${upstream}, 0) + coalesce(${fallback}, 0) - ${absorbed}
          else 0 end)`.mapWith(Number),
        uncostedCredits:
          sql<number>`coalesce(sum(-${table.amount}) filter (where not ${hasCost}), 0)`.mapWith(
            Number,
          ),
      })
      .from(table)
      .where(
        and(
          eq(table.type, CreditTransactionType.USAGE),
          lt(table.amount, 0),
          notSignupCarryover,
          gte(table.createdAt, range.from),
          lt(table.createdAt, range.to),
        ),
      )
      .groupBy(day, apiProvider, table.modelId);
    return rows.map((row) => ({
      day: row.day,
      modelId: row.modelId,
      ...groupProviderCostUsd(row),
    }));
  }

  static async openDashboard(
    data: AbsorbedCostsRequest,
    user: JwtPrivatePayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
  ): Promise<ResponseType<AbsorbedCostsResponse>> {
    const now = new Date();
    const to = new Date(startOfUtcDay(now).getTime() + FINANCE_CONFIG.dayMs);
    const from = new Date(to.getTime() - data.days * FINANCE_CONFIG.dayMs);
    const range = data.period
      ? sensePeriodRange(data.period, now)
      : { from, to };
    const opened = await SenseDashboardRepository.open({
      shipped: absorbedCostsDashboard,
      title: scopedTranslation.scopedT(locale).t("title"),
      actor: { user, locale },
      companyId: null,
      canShare: true,
      period: data.period,
      defaultRange: range,
      editing: data.editing,
      logger,
    });
    if (!opened.success) {
      return opened;
    }
    const result = await this.readShared({ ...range, locale, logger });
    return result.success
      ? success({ ...result.data.report, ...opened.data })
      : result;
  }
}
