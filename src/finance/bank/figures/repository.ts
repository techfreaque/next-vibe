import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import {
  countFigure,
  coveredDays,
  numberColumn,
  textColumn,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import type { SenseLink } from "next-vibe/dataflow/views/contracts/schema";
import type { EndpointLogger } from "next-vibe/logger/types";
import { toDayKey } from "next-vibe/unified-ui/analytics/window";

import { scopedTranslation } from "../i18n";
import { BANK_LIST_ALIAS } from "../list/layout";
import { BankReconciliationRepository } from "../repository";
import { formatStatementPeriod } from "../statement/display";
import type { BankFiguresRequest, BankFiguresResponse } from "./definition";

export class BankFiguresRepository {
  static async read(
    data: BankFiguresRequest,
    userId: string,
    locale: CountryLanguage,
    logger: EndpointLogger,
  ): Promise<ResponseType<BankFiguresResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    const wants = (name: keyof BankFiguresResponse): boolean =>
      wantsFigure(data.figures, name);
    const range = data.inheritBookingRange ? undefined : data.range;
    const bookedFrom = range ? toDayKey(range.from) : data.bookedFrom;
    const bookedThrough = range
      ? toDayKey(new Date(range.to.getTime() - 1))
      : data.bookedThrough;
    const args = {
      companyId: data.companyId,
      accountId: data.accountId,
      statementId: data.statementId ?? (range ? ("all" as const) : undefined),
      bookedFrom,
      bookedThrough,
      status: data.status,
      search: data.search,
    };
    const report = await BankReconciliationRepository.listOpen(
      userId,
      { ...args, page: 1 },
      logger,
      locale,
      { figuresOnly: true },
    );
    if (!report.success) {
      return report;
    }
    const {
      statementCounts,
      statementComparison,
      reconciliationStatus,
      accountStatuses,
      selectedAccountId,
    } = report.data;
    const total = statementCounts?.total ?? reconciliationStatus?.totalLines;
    const matched =
      statementCounts?.matched ?? reconciliationStatus?.matchedLines;
    const open =
      total !== undefined && matched !== undefined
        ? total - matched
        : undefined;
    const link = (status: "open" | "matched" | "all"): SenseLink => ({
      tool: BANK_LIST_ALIAS,
      data: {
        ...(args.companyId ? { companyId: args.companyId } : {}),
        ...(selectedAccountId ? { accountId: selectedAccountId } : {}),
        ...(args.statementId ? { statementId: args.statementId } : {}),
        ...(bookedFrom ? { bookedFrom } : {}),
        ...(bookedThrough ? { bookedThrough } : {}),
        status,
        search: "",
      },
    });
    const statement = statementComparison;
    const money = (
      name: keyof BankFiguresResponse,
      value: string | undefined,
    ): BankFiguresResponse["bankOpening"] =>
      wants(name) && statement && value !== undefined
        ? {
            kind: "scalar",
            unit: {
              kind: "money",
              precision: 4,
              currency: statement.currency,
              scale: "decimal",
            },
            current: { value, state: "ready" },
            baseline: null,
            note: formatStatementPeriod(statement, locale),
          }
        : undefined;
    const rows = (accountStatuses ?? [])
      .toSorted((left, right) => right.unmatchedLines - left.unmatchedLines)
      .map((account) => ({
        key: account.accountId,
        cells: {
          account: `${account.accountName} (${account.accountCode})`,
          open: account.unmatchedLines,
          matched: account.matchedLines,
          total: account.totalLines,
        },
        link: {
          tool: BANK_LIST_ALIAS,
          label: t("ui.selectAccount"),
          data: {
            ...(data.companyId ? { companyId: data.companyId } : {}),
            accountId: account.accountId,
          },
        },
      }));
    return success({
      open:
        wants("open") && open !== undefined
          ? countFigure(open, { range, link: link("open") })
          : undefined,
      matched:
        wants("matched") && matched !== undefined
          ? countFigure(matched, { range, link: link("matched") })
          : undefined,
      total:
        wants("total") && total !== undefined
          ? countFigure(total, { range, link: link("all") })
          : undefined,
      progress:
        wants("progress") && matched !== undefined && total
          ? {
              kind: "goal",
              unit: { kind: "count" },
              current: matched,
              target: total,
              range: range ? coveredDays(range) : undefined,
              link: link("open"),
            }
          : undefined,
      accountOverview:
        wants("accountOverview") && rows.length > 1
          ? {
              kind: "records",
              columns: [
                textColumn("account", t("fields.account")),
                numberColumn("open", t("reconciliation.unmatchedLines")),
                numberColumn("matched", t("reconciliation.matchedLines")),
                numberColumn("total", t("fields.total")),
              ],
              rows,
              filteredTotal: rows.length,
              nextCursor: null,
            }
          : undefined,
      filteredTransactions:
        wants("filteredTransactions") && report.data.bookingRange
          ? countFigure(report.data.total, { range })
          : undefined,
      bankOpening: money("bankOpening", statement?.openingBalance),
      ledgerOpening: money("ledgerOpening", statement?.ledgerOpening),
      openingDifference: money(
        "openingDifference",
        statement?.openingDifference,
      ),
      bankClosing: money("bankClosing", statement?.closingBalance),
      ledgerClosing: money("ledgerClosing", statement?.ledgerClosing),
      closingDifference: money(
        "closingDifference",
        statement?.closingDifference,
      ),
      statementNet: money("statementNet", statement?.movement),
    });
  }
}
