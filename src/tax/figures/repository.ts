/**
 * Tax figures of one company. The amounts come from the tax report and the VAT
 * return, so a dashboard never shows another number than those two.
 */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import {
  moneyColumns,
  moneyFigure,
  statusColumn,
  textColumn,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import { sensePeriodRange } from "next-vibe/dataflow/dashboard/schema";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyAuthRepository } from "@/companies/repository";

import { scopedTranslation } from "../i18n";
import { TaxReportDirection } from "../report/enum";
import { TaxReportRepository } from "../report/repository";
import { VAT_RETURN_ALIAS } from "../vat-return/definition";
import { scopedTranslation as vatReturnTranslation } from "../vat-return/i18n";
import {
  defaultVatPeriod,
  exactVatPeriod,
  parseVatPeriod,
} from "../vat-return/period";
import { VatReturnRepository } from "../vat-return/repository";
import { TAX_REPORT_TOOL } from "./constants";
import type {
  TaxFiguresRequestOutput,
  TaxFiguresResponseOutput,
} from "./definition";

type Figures = TaxFiguresResponseOutput;

const REPORT_FIGURES = [
  "salesTax",
  "taxableSales",
  "purchaseTax",
  "taxablePurchases",
  "taxByRate",
] as const;

const SALES: readonly string[] = [
  TaxReportDirection.SALES,
  TaxReportDirection.POS_SALES,
  TaxReportDirection.CREDIT_NOTES,
];
const PURCHASES: readonly string[] = [TaxReportDirection.PURCHASES];

interface Scope {
  companyId: string;
  userId: string;
  range: { from: Date; to: Date } | undefined;
  /** Currency of the report. The return is always in that of the company. */
  reportCurrency: TaxFiguresRequestOutput["currency"];
  logger: EndpointLogger;
  locale: CountryLanguage;
}

const isoDay = (at: Date): string => at.toISOString().slice(0, 10);
/** The range ends before its last instant, the reports include their last day. */
const lastDay = (range: { to: Date }): string =>
  isoDay(new Date(range.to.getTime() - 1));

export class TaxFiguresRepository {
  static async read(
    userId: string,
    data: TaxFiguresRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<Figures>> {
    const access = await CompanyAuthRepository.openCompany(
      userId,
      data.companyId,
      logger,
      locale,
    );
    if (!access.success) {
      return access;
    }
    if (!access.data) {
      return success({});
    }
    const scope: Scope = {
      companyId: access.data.companyId,
      userId,
      range: data.range,
      reportCurrency: data.currency,
      logger,
      locale,
    };
    const [due, report] = await Promise.all([
      wantsFigure(data.figures, "vatDue") ? readVatDue(scope) : success({}),
      wantsFigure(data.figures, ...REPORT_FIGURES)
        ? readReport(scope, data.figures)
        : success({}),
    ]);
    if (!due.success) {
      return due;
    }
    return report.success ? success({ ...due.data, ...report.data }) : report;
  }
}

/** The filing period the range covers, otherwise the last full month. */
async function readVatDue({
  companyId,
  userId,
  range,
  logger,
  locale,
}: Scope): Promise<ResponseType<Pick<Figures, "vatDue">>> {
  const prepare = (
    period: string,
  ): ReturnType<typeof VatReturnRepository.prepare> =>
    VatReturnRepository.prepare({ companyId, period }, userId, logger, locale);
  const lastMonth = defaultVatPeriod(new Date());
  let period =
    (range && exactVatPeriod(isoDay(range.from), lastDay(range))) ?? lastMonth;
  let result = await prepare(period);
  // Few companies file a whole year at once.
  if (!result.success && parseVatPeriod(period)?.annual) {
    period = lastMonth;
    result = await prepare(period);
  }
  if (!result.success) {
    // The return is for accountants. Others keep the rest of the dashboard.
    return result.errorType.errorKey === ErrorResponseTypes.FORBIDDEN.errorKey
      ? success({})
      : result;
  }
  const { headline, currency, periodFrom, periodTo } = result.data;
  if (!headline) {
    return success({});
  }
  const { t } = vatReturnTranslation.scopedT(locale);
  const end = new Date(periodTo);
  end.setUTCDate(end.getUTCDate() + 1);
  return success({
    vatDue: moneyFigure([{ currency, amount: headline.netDue }], currency, {
      range: { from: new Date(periodFrom), to: end },
      note: headline.netDue < 0 ? t("headline.refund") : undefined,
      link: {
        tool: VAT_RETURN_ALIAS,
        label: t("title"),
        data: { companyId, period },
      },
    }),
  });
}

async function readReport(
  { companyId, userId, range: asked, reportCurrency, logger, locale }: Scope,
  figures: TaxFiguresRequestOutput["figures"],
): Promise<ResponseType<Pick<Figures, (typeof REPORT_FIGURES)[number]>>> {
  const range = asked ?? sensePeriodRange("this-month");
  const report = await TaxReportRepository.getReport(
    {
      companyId,
      dateFrom: range.from,
      dateTo: new Date(range.to.getTime() - 1),
      currency: reportCurrency,
    },
    userId,
    logger,
    locale,
  );
  if (!report.success) {
    return report;
  }
  const { t } = scopedTranslation.scopedT(locale);
  const { totals, rows, reportCurrency: currency } = report.data;
  const link = {
    tool: TAX_REPORT_TOOL,
    label: t("report.title"),
    data: {
      companyId,
      dateFrom: isoDay(range.from),
      dateTo: lastDay(range),
      ...(reportCurrency ? { currency: reportCurrency } : {}),
    },
  };
  const total = (
    name: (typeof REPORT_FIGURES)[number],
    directions: readonly string[],
    amount: "taxAmount" | "taxableAmount",
  ): Figures["salesTax"] =>
    wantsFigure(figures, name)
      ? moneyFigure(
          [
            {
              currency,
              amount: totals
                .filter((row) => directions.includes(row.direction))
                .reduce((sum, row) => sum + row[amount], 0),
            },
          ],
          currency,
          { range, link },
        )
      : undefined;
  const percent = new Intl.NumberFormat(locale, {
    style: "percent",
    maximumFractionDigits: 2,
  });
  return success({
    salesTax: total("salesTax", SALES, "taxAmount"),
    taxableSales: total("taxableSales", SALES, "taxableAmount"),
    purchaseTax: total("purchaseTax", PURCHASES, "taxAmount"),
    taxablePurchases: total("taxablePurchases", PURCHASES, "taxableAmount"),
    taxByRate: wantsFigure(figures, "taxByRate")
      ? {
          kind: "groups",
          columns: [
            statusColumn("direction", t("report.response.row.direction")),
            textColumn("rate", t("report.response.row.rate")),
            ...moneyColumns("tax", t("report.response.row.taxAmount")),
            {
              id: "base",
              type: "number",
              nullable: false,
              label: t("report.response.row.taxableAmount"),
              currencyColumn: "currency",
            },
          ],
          rows: rows.map((row) => ({
            key: `${row.direction}-${row.rate ?? "unknown"}`,
            cells: {
              direction: t(row.direction),
              rate:
                row.rate === null
                  ? t("report.widget.unknownRate")
                  : percent.format(row.rate),
              tax: row.taxAmount,
              currency,
              base: row.taxableAmount,
            },
          })),
          filteredTotal: rows.length,
          nextCursor: null,
          link,
        }
      : undefined,
  });
}
