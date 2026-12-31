/** What every theme of the accounting figures shares: the scope and its days. */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import { textColumn } from "next-vibe/dataflow/dashboard/figures";
import {
  type SensePeriod,
  sensePeriodRange,
} from "next-vibe/dataflow/dashboard/schema";
import type {
  SenseColumn,
  SenseLink,
  SenseResult,
} from "next-vibe/dataflow/views/contracts/schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { CompanyMemberRoleValue } from "@/companies/enum";

import type { DimensionType } from "../dimensions/enum";
import type { RatioPeriodKindValue } from "../reports/ratio-history/enum";
import type {
  AccountingFiguresRequestOutput,
  AccountingFiguresResponseOutput,
} from "./definition";
import type { AccountingFiguresT } from "./i18n";

export type Figures = AccountingFiguresResponseOutput;
export type FigureName = keyof Figures;
export type Groups = Extract<SenseResult, { kind: "groups" }>;

export interface Range {
  from: Date;
  to: Date;
}

export interface Scope {
  companyId: string;
  currency: string;
  role: typeof CompanyMemberRoleValue;
  /** Period of the dashboard. Each figure has its own when none is asked. */
  asked: Range | undefined;
  aging?: {
    currency?: NonNullable<AccountingFiguresRequestOutput["agingCurrency"]>;
    date?: string;
    asOf?: string;
    usePeriod?: boolean;
    includeCurrent?: boolean;
  };
  dimensions?: {
    type?: DimensionType;
    currency?: string;
    detail?: boolean;
    exactRange?: boolean;
  };
  analysis?: {
    currency?: string;
    compareFrom?: string;
    compareTo?: string;
    exactRange?: boolean;
  };
  /** Filters of the cash flow and equity statements. */
  statement?: { currency?: string; exactRange?: boolean };
  recordsPage?: number;
  cashDeskId?: string;
  forecastAsOfDate?: string;
  forecastCurrency?: string;
  forecastAdjustDelay?: boolean;
  ledgerForecast?: {
    historyMonths?: number;
    horizonMonths?: number;
    currency?: string;
    dimensionId?: string;
  };
  budgetVarianceId?: string;
  ratioHistory?: {
    kind?: RatioPeriodKindValue;
    periods?: number;
    reportRange?: boolean;
  };
  breakEven?: {
    currency?: string;
    dimensionId?: string;
    unitsSold?: number;
    reportRange?: boolean;
  };
  ledgerTrend?: {
    currency?: string;
    dimensionId?: string;
  };
  now: Date;
  /** Entries dated later are planned, not earned. */
  tomorrow: Date;
  user: JwtPrivatePayloadType;
  logger: EndpointLogger;
  locale: CountryLanguage;
  t: AccountingFiguresT;
}

/** Reads figures that come from one query or report. */
export interface FigureReader {
  figures: readonly FigureName[];
  read: (
    scope: Scope,
    figures?: readonly string[],
  ) => Promise<ResponseType<Figures>>;
}

export function rangeOr({ asked, now }: Scope, period: SensePeriod): Range {
  return asked ?? sensePeriodRange(period, now);
}

export function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** First and last day of a report, today at the latest. */
export function reportDays({ from, to }: Range, now: Date): Range {
  const lastDay = new Date(to.getTime() - 1);
  return { from, to: lastDay < now ? lastDay : now };
}

/** Days of a statement: exactly those of its screen, else today at the latest. */
export function statementDays(scope: Scope, range: Range): Range {
  return scope.statement?.exactRange
    ? { from: range.from, to: new Date(range.to.getTime() - 1) }
    : reportDays(range, scope.now);
}

/** The same days for a link or a report that takes text. */
export function linkDays({ from, to }: Range): { from: string; to: string } {
  return { from: isoDay(from), to: isoDay(to) };
}

/** Midnight of the first and the last day, as a report takes them. */
export function reportDates(range: Range, now: Date): Range {
  const { from, to } = linkDays(reportDays(range, now));
  return { from: new Date(from), to: new Date(to) };
}

export function interval({ from, to }: Range): { from: string; to: string } {
  return { from: from.toISOString(), to: to.toISOString() };
}

/** A number column whose rows carry their currency in the cell `currency`. */
export function amountColumn(id: string, label: string): SenseColumn {
  return {
    id,
    type: "number",
    nullable: true,
    label,
    currencyColumn: "currency",
  };
}

export const currencyColumn: SenseColumn = {
  id: "currency",
  type: "text",
  nullable: true,
};

/** Named rows, all of them shown. */
export function groupsFigure(
  nameLabel: string,
  columns: SenseColumn[],
  rows: Groups["rows"],
  link: SenseLink,
  range?: Range,
): Groups {
  return {
    kind: "groups",
    columns: [textColumn("name", nameLabel), ...columns],
    rows,
    filteredTotal: rows.length,
    nextCursor: null,
    link,
    ...(range ? { range: interval(range) } : {}),
  };
}
