/** Commission of the period, in total and per salesperson. */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import {
  coveredDays,
  moneyColumns,
  moneyFigure,
  numberColumn,
  textColumn,
} from "next-vibe/dataflow/dashboard/figures";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CommissionBasis, PlanAction } from "../commission/enum";
import { scopedTranslation as commissionTranslation } from "../commission/i18n";
import { CommissionReportRepository } from "../commission/report/repository";
import type { SalesFiguresResponseOutput } from "./definition";
import type { SalesFiguresT } from "./i18n";

export async function readCommission(
  {
    companyId,
    currency,
    range,
    locale,
    t,
  }: {
    companyId: string;
    currency: string;
    range: { from: Date; to: Date };
    locale: CountryLanguage;
    t: SalesFiguresT;
  },
  userId: string,
  logger: EndpointLogger,
): Promise<
  ResponseType<
    Pick<
      SalesFiguresResponseOutput,
      "commission" | "commissionByPerson" | "commissionSummary"
    >
  >
> {
  const days = {
    from: range.from.toISOString().slice(0, 10),
    to: new Date(range.to.getTime() - 1).toISOString().slice(0, 10),
  };
  const report = await CommissionReportRepository.calculate(
    { companyId, from: new Date(days.from), to: new Date(days.to) },
    userId,
    logger,
    locale,
  );
  if (!report.success) {
    return report;
  }
  const { salespeople, totalsByCurrency, ownOnly, reportCompanyName } =
    report.data;
  const { t: translate } = commissionTranslation.scopedT(locale);
  const link = {
    tool: "sales-commissions",
    label: translate("report.title"),
    data: { companyId, ...days },
  };
  const rows = salespeople.map((person) => ({
    key: `${person.salespersonUserId ?? "unattributed"}:${person.currency}`,
    cells: {
      name: person.salespersonUserId
        ? (person.salespersonName ?? person.salespersonUserId)
        : translate("report.unattributed"),
      invoiced: person.invoicedNet,
      invoices: person.invoiceCount,
      credited: person.creditedNet,
      credits: person.creditNoteCount,
      base: person.commissionBase,
      rate: person.ratePercent === null ? null : person.ratePercent / 100,
      plan:
        person.ratePercent === null
          ? translate("report.noPlan")
          : person.planIsDefault
            ? translate("plan.companyDefault")
            : null,
      basis: person.basis ? translate(person.basis) : null,
      commission: person.commission,
      currency: person.currency,
    },
    ...(person.salespersonUserId && !ownOnly
      ? {
          link: {
            tool: "sales-commission-plan",
            data: {
              companyId,
              salespersonUserId: person.salespersonUserId,
              action: PlanAction.SAVE,
              basis: CommissionBasis.INVOICED,
            },
          },
        }
      : {}),
  }));
  const [base] = moneyColumns("base", translate("fields.commissionBase"));
  const [invoiced] = moneyColumns("invoiced", translate("fields.invoicedNet"));
  const [credited] = moneyColumns("credited", translate("fields.creditedNet"));
  const amounts = [
    base,
    ...moneyColumns("commission", translate("fields.commission")),
  ];
  const earnedRows = rows.flatMap(({ key, cells }) =>
    key.startsWith("unattributed:")
      ? []
      : [
          {
            key,
            cells: {
              name: cells.name,
              base: cells.base,
              commission: cells.commission,
              currency: cells.currency,
            },
          },
        ],
  );
  const { unattributedCount, withoutPlanCount } = report.data;
  const items: NonNullable<
    SalesFiguresResponseOutput["commissionWarnings"]
  >["items"] = [];
  if (unattributedCount > 0) {
    items.push({
      key: "unattributed",
      label: translate("report.unattributedNote", { count: unattributedCount }),
      state: "warning",
    });
  }
  if (withoutPlanCount > 0) {
    items.push({
      key: "missing-plan",
      label: translate("report.withoutPlanNote", { count: withoutPlanCount }),
      state: "warning",
    });
  }
  return success({
    commission: moneyFigure(
      totalsByCurrency.map((row) => ({
        currency: row.currency,
        amount: row.commission,
      })),
      currency,
      { range, link },
    ),
    commissionWarnings: { kind: "status", range: coveredDays(range), items },
    commissionSummary: {
      kind: "records",
      range: coveredDays(range),
      note: reportCompanyName,
      columns: [textColumn("code", translate("fields.currency")), ...amounts],
      rows: totalsByCurrency.map((row) => ({
        key: row.currency,
        cells: { ...row, code: row.currency },
      })),
      filteredTotal: totalsByCurrency.length,
      nextCursor: null,
    },
    commissionByPerson: {
      kind: "groups",
      columns: [
        textColumn("name", t("get.columns.salesperson")),
        { ...base, label: t("get.columns.sales") },
        ...moneyColumns("commission", t("get.figures.commission.label")),
      ],
      range: coveredDays(range),
      rows: earnedRows,
      filteredTotal: earnedRows.length,
      nextCursor: null,
      link,
    },
    commissionAttribution: {
      kind: "records",
      columns: [
        textColumn("name", t("get.columns.salesperson")),
        invoiced,
        numberColumn("invoices", translate("fields.invoiceCount")),
        credited,
        numberColumn("credits", translate("fields.creditNoteCount")),
        numberColumn("rate", translate("fields.ratePercent"), {
          kind: "ratio",
        }),
        textColumn("plan", translate("fields.plan")),
        textColumn("basis", translate("fields.basis")),
        ...amounts,
      ],
      rows,
      filteredTotal: rows.length,
      nextCursor: null,
      range: { from: range.from.toISOString(), to: range.to.toISOString() },
      link,
    },
  });
}
