import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import {
  context,
  dateColumn,
  moneyFigure,
  numberColumn,
  statusColumn,
  textColumn,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import type { EndpointLogger } from "next-vibe/logger/types";

import { PriceDeviation } from "../enum";
import { scopedTranslation } from "../i18n";
import { PriceCheckRepository, priceImpact } from "../price-check/repository";
import { isoToday } from "../shared/logic";
import type {
  ContractFiguresRequest,
  ContractFiguresResponse,
} from "./definition";

export const priceCheckFigureKeys = new Set([
  "priceCheckOverpaid",
  "priceCheckUnderbilled",
  "priceCheckAudit",
  "priceCheckDifferences",
]);

export async function priceCheckFigures(
  data: ContractFiguresRequest,
  companyCurrency: string,
  userId: string,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<ContractFiguresResponse>> {
  const range = data.priceCheckReportDates ? undefined : data.range;
  const from = range ? isoToday(range.from) : data.priceCheckFrom;
  const to = range
    ? isoToday(new Date(range.to.getTime() - 1))
    : data.priceCheckTo;
  const report = await PriceCheckRepository.check(
    { companyId: data.companyId, from, to, kind: data.priceCheckKind },
    userId,
    logger,
    locale,
  );
  if (!report.success) {
    return report;
  }

  const { t } = scopedTranslation.scopedT(locale);
  const { differences } = report.data;
  const output: ContractFiguresResponse = {};
  const asked = data.figures;
  const extras = { range };
  if (wantsFigure(asked, "priceCheckOverpaid", "priceCheckUnderbilled")) {
    const byCurrency = Map.groupBy(differences, (row) => row.currency);
    const amounts = [...byCurrency].map(([currency, rows]) => ({
      currency,
      ...priceImpact(rows),
    }));
    if (wantsFigure(asked, "priceCheckOverpaid")) {
      output.priceCheckOverpaid = moneyFigure(
        amounts.map(({ currency, overpaid }) => ({
          currency,
          amount: overpaid,
        })),
        companyCurrency,
        extras,
      );
    }
    if (wantsFigure(asked, "priceCheckUnderbilled")) {
      output.priceCheckUnderbilled = moneyFigure(
        amounts.map(({ currency, underbilled }) => ({
          currency,
          amount: underbilled,
        })),
        companyCurrency,
        extras,
      );
    }
  }
  if (wantsFigure(asked, "priceCheckAudit")) {
    output.priceCheckAudit = {
      kind: "status",
      items: differences.length
        ? [{ key: "audit", state: "warning", label: t("priceCheck.auditHint") }]
        : [],
      ...context(extras),
    };
  }
  if (wantsFigure(asked, "priceCheckDifferences")) {
    output.priceCheckDifferences = {
      kind: "records",
      columns: [
        textColumn("contract", t("fields.contractNumber")),
        textColumn("document", t("priceCheck.document")),
        dateColumn("date", t("priceCheck.date")),
        textColumn("item", t("fields.item")),
        statusColumn("deviation", t("priceCheck.deviation")),
        {
          ...numberColumn("agreed", t("priceCheck.agreed")),
          currencyColumn: "currency",
        },
        {
          ...numberColumn("billed", t("priceCheck.billed")),
          currencyColumn: "currency",
        },
        numberColumn("ratio", t("priceCheck.ratio"), { kind: "ratio" }),
        {
          ...numberColumn("impact", t("priceCheck.impact")),
          currencyColumn: "currency",
        },
      ],
      rows: differences.slice(0, 1000).map((row) => ({
        key: `${row.contractId}:${row.lineId}`,
        tone: row.deviation === PriceDeviation.ABOVE ? "critical" : "warning",
        link: {
          tool: "contract",
          urlPathParams: { contractId: row.contractId },
        },
        cells: {
          contract: `${row.contractNumber} · ${row.partnerName}`,
          document: `${t(row.documentType)} ${row.documentNumber ?? ""}${row.linked ? "" : ` (${t("priceCheck.notLinked")})`}`,
          date: row.documentDate,
          item: row.description,
          deviation: t(row.deviation),
          agreed: row.agreedUnitPrice,
          billed: row.billedUnitPrice,
          ratio: row.ratio,
          impact: row.impact,
          currency: row.currency,
        },
      })),
      filteredTotal: differences.length,
      nextCursor: null,
      ...context(extras),
    };
  }
  return success(output);
}
