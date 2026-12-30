import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import {
  context,
  moneyFigure,
  moneyUnit,
  numberColumn,
  statusColumn,
  textColumn,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import type { EndpointLogger } from "next-vibe/logger/types";

import { ContractStatus } from "../enum";
import { scopedTranslation } from "../i18n";
import { ContractProfitabilityRepository } from "../profitability/repository";
import type {
  ContractFiguresRequest,
  ContractFiguresResponse,
} from "./definition";

export const profitabilityFigureKeys = new Set([
  "profitabilityRevenue",
  "profitabilityCost",
  "profitabilityMargin",
  "profitabilityContracts",
]);

export async function profitabilityFigures(
  data: ContractFiguresRequest,
  userId: string,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<ContractFiguresResponse>> {
  const range = data.profitabilityAllTime ? undefined : data.range;
  const report = await ContractProfitabilityRepository.report(
    {
      companyId: data.companyId,
      kind: data.profitabilityKind,
      status: data.profitabilityStatus,
    },
    userId,
    logger,
    locale,
    range,
  );
  if (!report.success) {
    return report;
  }

  const { t } = scopedTranslation.scopedT(locale);
  const { currency, contracts, totalRevenue, totalCost, totalMargin } =
    report.data;
  const output: ContractFiguresResponse = {};
  const asked = data.figures;
  const money = (amount: number): ReturnType<typeof moneyFigure> =>
    moneyFigure([{ currency, amount }], currency, { range });
  if (wantsFigure(asked, "profitabilityRevenue")) {
    output.profitabilityRevenue = money(totalRevenue);
  }
  if (wantsFigure(asked, "profitabilityCost")) {
    output.profitabilityCost = money(totalCost);
  }
  if (wantsFigure(asked, "profitabilityMargin")) {
    output.profitabilityMargin = money(totalMargin);
  }
  if (wantsFigure(asked, "profitabilityContracts")) {
    const unit = moneyUnit(currency);
    output.profitabilityContracts = {
      kind: "records",
      columns: [
        textColumn("contract", t("fields.contractNumber")),
        textColumn("partner", t("fields.partner")),
        statusColumn("status", t("fields.status")),
        numberColumn("revenue", t("profitability.revenue"), unit),
        numberColumn("bills", t("profitability.billCost"), unit),
        numberColumn("labour", t("profitability.labourCost"), unit),
        numberColumn("margin", t("profitability.margin"), unit),
        numberColumn("rate", t("profitability.marginRate"), { kind: "ratio" }),
        numberColumn("remaining", t("profitability.remaining"), unit),
      ],
      rows: contracts.slice(0, 1000).map((row) => ({
        key: row.contractId,
        tone:
          row.status === ContractStatus.ACTIVE
            ? "good"
            : row.status === ContractStatus.TERMINATED
              ? "critical"
              : "quiet",
        link: {
          tool: "contract",
          urlPathParams: { contractId: row.contractId },
        },
        cells: {
          contract: `${row.contractNumber} ${row.title}`,
          partner: row.partnerName,
          status: t(row.status),
          revenue: row.figures.revenue,
          bills: row.figures.billCost,
          labour: row.figures.labourCost,
          margin: row.figures.margin,
          rate: row.figures.marginRate,
          remaining: row.figures.remainingValue,
        },
      })),
      filteredTotal: contracts.length,
      nextCursor: null,
      ...context({ range }),
    };
  }
  return success(output);
}
