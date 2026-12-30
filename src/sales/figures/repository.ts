/**
 * Reads the sales figures of one company. Only the figures asked for are
 * queried, so a dashboard pays for what it shows.
 */

import "server-only";

import {
  and,
  asc,
  count,
  desc,
  eq,
  gte,
  inArray,
  lt,
  ne,
  type SQL,
  sql,
} from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import {
  countFigure,
  dateColumn,
  moneyColumns,
  moneyFigure,
  moneyUnit,
  monthPoint,
  statusColumn,
  textColumn,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import { sensePeriodRange } from "next-vibe/dataflow/dashboard/schema";
import type { SenseLink } from "next-vibe/dataflow/views/contracts/schema";
import type { EndpointLogger } from "next-vibe/logger/types";

import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { contactPartners } from "@/contacts/db";
import { crmOpportunities, crmStages } from "@/crm/db";
import { OpportunityStatus } from "@/crm/enum";
import { scopedTranslation as crmTranslation } from "@/crm/i18n";
import { stageDisplayName } from "@/crm/stage/shared/stages";
import { canManageCompanyDocuments } from "@/finance/document-company-scope";
import { paymentEstimates } from "@/payment/db";
import { EstimateStatus } from "@/payment/enum";

import { salesOrders } from "../db";
import { SalesInvoiceStatus, SalesOrderStatus } from "../enum";
import { scopedTranslation as salesTranslation } from "../i18n";
import { salesByMonth, type SalesMonth } from "../sale/shared/register";
import { readCommission } from "./commission";
import type {
  SalesFiguresRequestOutput,
  SalesFiguresResponseOutput,
} from "./definition";
import { type SalesFiguresT, scopedTranslation } from "./i18n";
import { readProductProfit } from "./product-profit";
import { readProductRevenue } from "./product-revenue";

const QUEUE_LIMIT = 5;
const RECENT_LIMIT = 8;

interface Scope {
  companyId: string;
  /** Currency of the company, for a figure without any amount. */
  currency: string;
  canInvoice: boolean;
  range: { from: Date; to: Date };
  locale: CountryLanguage;
  t: SalesFiguresT;
}

type Records = NonNullable<SalesFiguresResponseOutput["latestDocuments"]>;

const OPEN_QUOTE = inArray(paymentEstimates.status, [
  EstimateStatus.DRAFT,
  EstimateStatus.SENT,
]);
const TO_SHIP = inArray(salesOrders.status, [
  SalesOrderStatus.CONFIRMED,
  SalesOrderStatus.PARTIALLY_DELIVERED,
]);
const TO_INVOICE = and(
  inArray(salesOrders.invoiceStatus, [
    SalesInvoiceStatus.TO_INVOICE,
    SalesInvoiceStatus.PARTIALLY_INVOICED,
  ]),
  ne(salesOrders.status, SalesOrderStatus.CANCELLED),
);
const DRAFT = eq(salesOrders.status, SalesOrderStatus.DRAFT);

export class SalesFiguresRepository {
  static async read(
    userId: string,
    data: SalesFiguresRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<SalesFiguresResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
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
    const { companyId, role } = access.data;
    const wants = (...names: (keyof SalesFiguresResponseOutput)[]): boolean =>
      wantsFigure(data.figures, ...names);
    try {
      const [company] = await db
        .select({ currency: companies.currency })
        .from(companies)
        .where(eq(companies.id, companyId))
        .limit(1);
      const scope: Scope = {
        companyId,
        currency: company?.currency ?? "EUR",
        canInvoice: canManageCompanyDocuments(role),
        range: data.range ?? sensePeriodRange("this-month"),
        locale,
        t,
      };
      const [
        quotes,
        orders,
        months,
        requestList,
        draftOrderList,
        orderToInvoiceList,
        latestDocuments,
        commission,
        productRevenue,
        productProfit,
      ] = await Promise.all([
        wants("openQuotes", "quotedAmount") ? readQuotes(scope) : {},
        wants("ordersToShip", "ordersToInvoice", "confirmedOrders")
          ? readOrders(scope)
          : {},
        wants("soldAmount", "salesByMonth") ? readSales(scope) : {},
        wants("requestList") ? readRequests(scope) : undefined,
        wants("draftOrderList") ? readOrderQueue(scope, DRAFT) : undefined,
        wants("orderToInvoiceList")
          ? readOrderQueue(scope, TO_INVOICE, scope.canInvoice)
          : undefined,
        wants("latestDocuments") ? readLatest(scope) : undefined,
        // A viewer may not see what others earn.
        wants(
          "commission",
          "commissionByPerson",
          "commissionSummary",
          "commissionAttribution",
          "commissionWarnings",
        ) && role !== CompanyMemberRole.VIEWER
          ? readCommission(scope, userId, logger)
          : success({}),
        wants("productRevenue") ? readProductRevenue(scope) : undefined,
        wants("productProfit")
          ? readProductProfit({
              ...scope,
              canEditPurchasePrice:
                role === CompanyMemberRole.OWNER ||
                role === CompanyMemberRole.ADMIN,
            })
          : undefined,
      ]);
      if (!commission.success) {
        return commission;
      }
      return success({
        ...quotes,
        ...orders,
        ...months,
        requestList,
        draftOrderList,
        orderToInvoiceList,
        latestDocuments,
        ...commission.data,
        productRevenue,
        productProfit,
      });
    } catch (error) {
      logger.error("Failed to read sales figures", parseError(error));
      return fail({
        message: t("get.errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

async function readQuotes({
  companyId,
  currency,
  t,
}: Scope): Promise<
  Pick<SalesFiguresResponseOutput, "openQuotes" | "quotedAmount">
> {
  const rows = await db
    .select({
      currency: paymentEstimates.currency,
      count: count(),
      amount: sql`coalesce(sum(${paymentEstimates.total}),0)`.mapWith(Number),
    })
    .from(paymentEstimates)
    .where(and(eq(paymentEstimates.companyId, companyId), OPEN_QUOTE))
    .groupBy(paymentEstimates.currency);
  const link: SenseLink = {
    tool: "payment-estimate-list",
    label: t("get.links.quotes"),
    data: { companyId },
  };
  return {
    openQuotes: countFigure(
      rows.reduce((sum, row) => sum + row.count, 0),
      { link },
    ),
    quotedAmount: moneyFigure(rows, currency, { link }),
  };
}

function countWhere(condition: SQL | undefined): SQL<number> {
  return sql`count(*) filter (where ${condition})`.mapWith(Number);
}

async function readOrders({
  companyId,
  range,
  t,
}: Scope): Promise<
  Pick<
    SalesFiguresResponseOutput,
    "ordersToShip" | "ordersToInvoice" | "confirmedOrders"
  >
> {
  const confirmed = and(
    inArray(salesOrders.status, [
      SalesOrderStatus.CONFIRMED,
      SalesOrderStatus.PARTIALLY_DELIVERED,
      SalesOrderStatus.DELIVERED,
    ]),
    gte(salesOrders.confirmedAt, range.from),
    lt(salesOrders.confirmedAt, range.to),
  );
  const [row] = await db
    .select({
      toShip: countWhere(TO_SHIP),
      toInvoice: countWhere(TO_INVOICE),
      confirmed: countWhere(confirmed),
    })
    .from(salesOrders)
    .where(eq(salesOrders.companyId, companyId));
  const link: SenseLink = {
    tool: "sales-orders",
    label: t("get.links.orders"),
    data: { companyId },
  };
  return {
    ordersToShip: countFigure(row?.toShip ?? 0, { link }),
    ordersToInvoice: countFigure(row?.toInvoice ?? 0, { link }),
    confirmedOrders: countFigure(row?.confirmed ?? 0, { link, range }),
  };
}

function sumMonths(
  months: readonly SalesMonth[],
  field: "count" | "total",
): number {
  return months.reduce((total, month) => total + month[field], 0);
}

/** Every channel's net sales from the register: invoiced or paid, not ordered. */
async function readSales({
  companyId,
  currency,
  range,
  t,
}: Scope): Promise<
  Pick<SalesFiguresResponseOutput, "soldAmount" | "salesByMonth">
> {
  const rows = await salesByMonth(db, {
    companyId,
    from: range.from.toISOString().slice(0, 10),
    until: range.to.toISOString().slice(0, 10),
  });
  const link: SenseLink = {
    tool: "sales-register",
    label: t("get.links.sales"),
    data: { companyId },
  };
  const currencies = [...new Set(rows.map((row) => row.currency))].toSorted();
  const months = [...new Set(rows.map((row) => row.month))].toSorted();
  return {
    soldAmount: moneyFigure(
      currencies.map((code) => ({
        currency: code,
        amount: sumMonths(
          rows.filter((row) => row.currency === code),
          "total",
        ),
      })),
      currency,
      { link, range },
    ),
    salesByMonth: {
      kind: "series",
      granularity: "month",
      range: { from: range.from.toISOString(), to: range.to.toISOString() },
      link,
      lines:
        months.length === 0
          ? []
          : [
              {
                key: "count",
                label: t("get.columns.sales"),
                unit: { kind: "count" },
                points: months.map((month) =>
                  monthPoint(
                    month,
                    sumMonths(
                      rows.filter((row) => row.month === month),
                      "count",
                    ),
                  ),
                ),
              },
              ...currencies.map((code) => ({
                key: code,
                label:
                  currencies.length > 1
                    ? `${t("get.columns.total")} ${code}`
                    : t("get.columns.total"),
                unit: moneyUnit(code),
                points: rows
                  .filter((row) => row.currency === code)
                  .map((row) => monthPoint(row.month, row.total)),
              })),
            ],
    },
  };
}

async function readRequests({ companyId, locale, t }: Scope): Promise<Records> {
  const where = and(
    eq(crmOpportunities.companyId, companyId),
    eq(crmOpportunities.status, OpportunityStatus.OPEN),
  );
  const [rows, [total]] = await Promise.all([
    db
      .select({
        id: crmOpportunities.id,
        title: crmOpportunities.title,
        customer: sql<
          string | null
        >`coalesce(${contactPartners.name}, ${crmOpportunities.companyName}, ${crmOpportunities.contactName})`,
        name: crmStages.name,
        nameKey: crmStages.nameKey,
        currency: crmOpportunities.currency,
        value: crmOpportunities.expectedRevenue,
        estimateId: crmOpportunities.estimateId,
      })
      .from(crmOpportunities)
      .innerJoin(
        crmStages,
        and(
          eq(crmStages.id, crmOpportunities.stageId),
          eq(crmStages.companyId, companyId),
        ),
      )
      .leftJoin(
        contactPartners,
        and(
          eq(contactPartners.id, crmOpportunities.partnerId),
          eq(contactPartners.companyId, companyId),
        ),
      )
      .where(where)
      .orderBy(
        asc(crmOpportunities.expectedCloseDate),
        asc(crmOpportunities.createdAt),
        asc(crmOpportunities.id),
      )
      .limit(QUEUE_LIMIT),
    db.select({ value: count() }).from(crmOpportunities).where(where),
  ]);
  const { t: crmT } = crmTranslation.scopedT(locale);
  return {
    kind: "records",
    columns: [
      textColumn("title", t("get.columns.request")),
      textColumn("customer", t("get.columns.customer")),
      statusColumn("stage", t("get.columns.stage")),
      ...moneyColumns("total", t("get.columns.value")),
    ],
    filteredTotal: total?.value ?? 0,
    nextCursor: null,
    link: {
      tool: "crm-pipeline",
      label: t("get.links.requests"),
      data: { companyId },
    },
    rows: rows.map((row) => ({
      key: row.id,
      cells: {
        title: row.title,
        customer: row.customer,
        stage: stageDisplayName(row, crmT),
        currency: row.currency,
        total: row.value === null ? null : Number(row.value),
      },
      link: {
        tool: "crm-opportunity",
        urlPathParams: { opportunityId: row.id },
      },
      ...(row.estimateId
        ? {
            actions: [
              {
                tool: "payment-estimate-get",
                label: t("get.kinds.quote"),
                urlPathParams: { estimateId: row.estimateId },
              },
            ],
          }
        : {}),
    })),
  };
}

/** The orders waiting longest, oldest order date first. */
async function readOrderQueue(
  { companyId, locale, t }: Scope,
  condition: SQL | undefined,
  canInvoice = false,
): Promise<Records> {
  const where = and(eq(salesOrders.companyId, companyId), condition);
  const [rows, [total]] = await Promise.all([
    db
      .select({
        id: salesOrders.id,
        number: salesOrders.orderNumber,
        customer: contactPartners.name,
        currency: salesOrders.currency,
        total: salesOrders.total,
        date: salesOrders.orderDate,
        invoiceStatus: salesOrders.invoiceStatus,
      })
      .from(salesOrders)
      .innerJoin(
        contactPartners,
        and(
          eq(contactPartners.id, salesOrders.partnerId),
          eq(contactPartners.companyId, companyId),
        ),
      )
      .where(where)
      .orderBy(asc(salesOrders.orderDate), asc(salesOrders.id))
      .limit(QUEUE_LIMIT),
    db.select({ value: count() }).from(salesOrders).where(where),
  ]);
  const { t: salesT } = salesTranslation.scopedT(locale);
  return {
    kind: "records",
    columns: [
      textColumn("customer", t("get.columns.customer")),
      textColumn("number", t("get.columns.number")),
      dateColumn("date", t("get.columns.date")),
      statusColumn("status", t("get.columns.status")),
      ...moneyColumns("total", t("get.columns.total")),
    ],
    filteredTotal: total?.value ?? 0,
    nextCursor: null,
    link: {
      tool: "sales-orders",
      label: t("get.links.orders"),
      data: { companyId },
    },
    rows: rows.map((row) => ({
      key: row.id,
      tone: canInvoice ? ("warning" as const) : ("quiet" as const),
      cells: {
        customer: row.customer,
        number: row.number,
        date: row.date.toISOString(),
        status: salesT(row.invoiceStatus),
        currency: row.currency,
        total: row.total,
      },
      link: { tool: "sales-order", urlPathParams: { orderId: row.id } },
      ...(canInvoice
        ? {
            actions: [
              {
                tool: "sales-order-invoice",
                label: salesT("orderInvoice.titleShort"),
                urlPathParams: { orderId: row.id },
                created: {
                  tool: "payment-invoice-get",
                  param: "invoiceId",
                  idPath: ["invoice", "invoiceId"],
                },
              },
            ],
          }
        : {}),
    })),
  };
}

async function readLatest({ companyId, t }: Scope): Promise<Records> {
  const [orders, quotes] = await Promise.all([
    db
      .select({
        id: salesOrders.id,
        number: salesOrders.orderNumber,
        customer: contactPartners.name,
        createdAt: salesOrders.createdAt,
        currency: salesOrders.currency,
        total: salesOrders.total,
      })
      .from(salesOrders)
      .leftJoin(contactPartners, eq(contactPartners.id, salesOrders.partnerId))
      .where(eq(salesOrders.companyId, companyId))
      .orderBy(desc(salesOrders.createdAt), desc(salesOrders.id))
      .limit(RECENT_LIMIT),
    db
      .select({
        id: paymentEstimates.id,
        number: paymentEstimates.estimateNumber,
        customer: sql<
          string | null
        >`coalesce(${contactPartners.name}, ${paymentEstimates.customerName})`,
        createdAt: paymentEstimates.createdAt,
        currency: paymentEstimates.currency,
        total: paymentEstimates.total,
      })
      .from(paymentEstimates)
      .leftJoin(
        contactPartners,
        eq(contactPartners.id, paymentEstimates.partnerId),
      )
      .where(eq(paymentEstimates.companyId, companyId))
      .orderBy(desc(paymentEstimates.createdAt), desc(paymentEstimates.id))
      .limit(RECENT_LIMIT),
  ]);
  const rows = [
    ...orders.map((row) => ({
      ...row,
      kind: t("get.kinds.order"),
      link: { tool: "sales-order", urlPathParams: { orderId: row.id } },
    })),
    ...quotes.map((row) => ({
      ...row,
      kind: t("get.kinds.quote"),
      link: {
        tool: "payment-estimate-get",
        urlPathParams: { estimateId: row.id },
      },
    })),
  ]
    .toSorted((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, RECENT_LIMIT);
  return {
    kind: "records",
    columns: [
      textColumn("number", t("get.columns.number")),
      textColumn("kind", t("get.columns.kind")),
      textColumn("customer", t("get.columns.customer")),
      dateColumn("date", t("get.columns.date")),
      ...moneyColumns("total", t("get.columns.total")),
    ],
    filteredTotal: rows.length,
    nextCursor: null,
    rows: rows.map((row) => ({
      key: row.id,
      cells: {
        number: row.number,
        kind: row.kind,
        customer: row.customer,
        date: row.createdAt.toISOString(),
        currency: row.currency,
        total: row.total,
      },
      link: row.link,
    })),
  };
}
