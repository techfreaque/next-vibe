/**
 * Reads the purchasing figures of one company. Only the figures asked for are
 * queried, so a dashboard pays for what it shows.
 */

import "server-only";

import {
  and,
  asc,
  count,
  desc,
  eq,
  inArray,
  lt,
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
  statusColumn,
  textColumn,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import { sensePeriodRange } from "next-vibe/dataflow/dashboard/schema";
import type {
  SenseColumn,
  SenseLink,
} from "next-vibe/dataflow/views/contracts/schema";
import type { EndpointLogger } from "next-vibe/logger/types";

import { companies } from "@/companies/db";
import { CompanyAuthRepository } from "@/companies/repository";
import { contactPartners } from "@/contacts/db";
import { PartnerRoleFilter } from "@/contacts/enum";
import { CONTACTS_PARTNER_LIST_ALIAS } from "@/contacts/partner/list/constants";

import { purchaseOrderLines, purchaseOrders } from "../db";
import { PurchaseOrderStatus } from "../enum";
import { scopedTranslation as purchasingTranslation } from "../i18n";
import { PURCHASING_ORDERS_ALIAS } from "../order/list/constants";
import { VendorRating } from "../sourcing/enum";
import { scopedTranslation as sourcingTranslation } from "../sourcing/i18n";
import type { VendorPerformanceResponse } from "../sourcing/vendor-performance/definition";
import { VendorPerformanceRepository } from "../sourcing/vendor-performance/repository";
import { PURCHASING_VENDORS_ALIAS } from "../vendor/list/constants";
import { loadVendorSpend, type VendorSpendSummary } from "../vendor/spend";
import { moneySortValue } from "../vendor/spend-display";
import type {
  PurchasingFiguresRequestOutput,
  PurchasingFiguresResponseOutput,
} from "./definition";
import { type PurchasingFiguresT, scopedTranslation } from "./i18n";

const TOP_LIMIT = 8;
const DELIVERY_LIMIT = 6;
const DAY = 86_400_000;

interface Scope {
  companyId: string;
  currency: string;
  /** For figures about a period: the asked one, or this month. */
  range: { from: Date; to: Date };
  /** Start of today: expected before it means late. */
  today: Date;
  locale: CountryLanguage;
  t: PurchasingFiguresT;
}

type Figures = PurchasingFiguresResponseOutput;
type SupplierRow = NonNullable<Figures["topSuppliers"]>["rows"][number];

export class PurchasingFiguresRepository {
  static async read(
    userId: string,
    data: PurchasingFiguresRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<Figures>> {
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
    const { companyId } = access.data;
    const wants = (...names: (keyof Figures)[]): boolean =>
      wantsFigure(data.figures, ...names);
    try {
      const [company] = await db
        .select({ currency: companies.currency })
        .from(companies)
        .where(eq(companies.id, companyId))
        .limit(1);
      const today = new Date();
      today.setUTCHours(0, 0, 0, 0);
      const scope: Scope = {
        companyId,
        currency: company?.currency ?? "EUR",
        range: data.range ?? sensePeriodRange("this-month"),
        today,
        locale,
        t,
      };
      const [
        spend,
        orders,
        activeSuppliers,
        openOrderValue,
        upcomingDeliveries,
        reliability,
      ] = await Promise.all([
        wants("paidToSuppliers", "paymentsWithoutBill", "topSuppliers")
          ? readSpend(scope, wants("topSuppliers"))
          : {},
        wants(
          "draftOrders",
          "confirmedOrders",
          "ordersToReceive",
          "lateDeliveries",
        )
          ? readOrderCounts(scope)
          : {},
        wants("activeSuppliers") ? readActiveSuppliers(scope) : undefined,
        wants("openOrderValue") ? readOpenOrderValue(scope) : undefined,
        wants("upcomingDeliveries") ? readUpcomingDeliveries(scope) : undefined,
        wants("supplierReliability")
          ? readReliability(scope, userId, logger)
          : success(undefined),
      ]);
      if (!reliability.success) {
        return reliability;
      }
      return success({
        ...spend,
        ...orders,
        activeSuppliers,
        openOrderValue,
        upcomingDeliveries,
        supplierReliability: reliability.data,
      });
    } catch (error) {
      logger.error("Failed to read purchasing figures", parseError(error));
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

function ordersLink(
  { companyId, t }: Scope,
  filter?: { status: string } | { overdue: true },
): SenseLink {
  return {
    tool: PURCHASING_ORDERS_ALIAS,
    label: t("get.links.orders"),
    data: { companyId, ...filter },
  };
}

/** The supplier list that shows payments and missing bills per supplier. */
function supplierSpendLink({ companyId, t }: Scope): SenseLink {
  return {
    tool: PURCHASING_VENDORS_ALIAS,
    label: t("get.links.suppliers"),
    data: { companyId },
  };
}

// ─── Payments to suppliers ───────────────────────────────────────────────────

async function readSpend(
  scope: Scope,
  withSuppliers: boolean,
): Promise<
  Pick<Figures, "paidToSuppliers" | "paymentsWithoutBill" | "topSuppliers">
> {
  const { companyId, currency, range, t } = scope;
  const { byVendor, payments } = await loadVendorSpend({
    companyIds: [companyId],
    period: { from: range.from, until: range.to },
  });
  const paid = new Map<string, number>();
  for (const payment of payments) {
    paid.set(
      payment.currency,
      (paid.get(payment.currency) ?? 0) + payment.amount,
    );
  }
  const link = supplierSpendLink(scope);
  return {
    paidToSuppliers: moneyFigure(
      [...paid].map(([code, amount]) => ({ currency: code, amount })),
      currency,
      {
        note:
          payments.length === 1
            ? t("get.payments.one")
            : t("get.payments.many", { count: payments.length }),
        link,
        range,
      },
    ),
    paymentsWithoutBill: countFigure(
      payments.filter((payment) => !payment.billId).length,
      { link, range },
    ),
    topSuppliers: withSuppliers
      ? await topSuppliers(scope, [...byVendor.values()])
      : undefined,
  };
}

async function topSuppliers(
  scope: Scope,
  suppliers: VendorSpendSummary[],
): Promise<Figures["topSuppliers"]> {
  const { companyId, range, t } = scope;
  const top = suppliers
    .toSorted(
      (a, b) =>
        moneySortValue(b.paidFromBank) - moneySortValue(a.paidFromBank) ||
        moneySortValue(b.billTotals) - moneySortValue(a.billTotals),
    )
    .slice(0, TOP_LIMIT);
  const names = top.length
    ? await db
        .select({ id: contactPartners.id, name: contactPartners.name })
        .from(contactPartners)
        .where(
          and(
            eq(contactPartners.companyId, companyId),
            inArray(
              contactPartners.id,
              top.map((row) => row.vendorId),
            ),
          ),
        )
    : [];
  const nameById = new Map(names.map((row) => [row.id, row.name]));
  return {
    kind: "groups",
    columns: [
      textColumn("supplier", t("get.columns.supplier")),
      ...moneyColumns("paid", t("get.columns.paid")),
      {
        id: "billed",
        type: "number",
        nullable: true,
        label: t("get.columns.billed"),
        currencyColumn: "billedCurrency",
      },
      { id: "billedCurrency", type: "text", nullable: true },
      {
        id: "bills",
        type: "number",
        nullable: true,
        label: t("get.columns.bills"),
      },
      {
        id: "withoutBill",
        type: "number",
        nullable: true,
        label: t("get.columns.withoutBill"),
      },
    ],
    filteredTotal: suppliers.length,
    nextCursor: null,
    link: supplierSpendLink(scope),
    range: { from: range.from.toISOString(), to: range.to.toISOString() },
    rows: top.flatMap((row) =>
      supplierRows(row, nameById.get(row.vendorId) ?? row.vendorId),
    ),
  };
}

/** One row, and one more for each further currency: they are never added up. */
function supplierRows(row: VendorSpendSummary, name: string): SupplierRow[] {
  const lines =
    row.paidFromBank.length > row.billTotals.length
      ? row.paidFromBank
      : row.billTotals;
  return [...lines.keys()].map((index) => {
    const paid = row.paidFromBank[index];
    const billed = row.billTotals[index];
    return {
      key: index === 0 ? row.vendorId : `${row.vendorId}-${index}`,
      cells: {
        supplier: name,
        paid: paid?.amount ?? null,
        currency: paid?.currency ?? null,
        billed: billed?.amount ?? null,
        billedCurrency: billed?.currency ?? null,
        bills: index === 0 ? row.billCount : null,
        withoutBill: index === 0 ? row.paymentsWithoutBill : null,
      },
      link: {
        tool: "purchasing-vendor-get",
        urlPathParams: { vendorId: row.vendorId },
      },
    };
  });
}

async function readActiveSuppliers({
  companyId,
  t,
}: Scope): Promise<Figures["activeSuppliers"]> {
  const [row] = await db
    .select({ count: count() })
    .from(contactPartners)
    .where(
      and(
        eq(contactPartners.companyId, companyId),
        eq(contactPartners.isVendor, true),
        eq(contactPartners.isActive, true),
      ),
    );
  return countFigure(row?.count ?? 0, {
    link: {
      tool: CONTACTS_PARTNER_LIST_ALIAS,
      label: t("get.links.suppliers"),
      data: { companyId, role: PartnerRoleFilter.VENDOR },
    },
  });
}

// ─── Purchase orders ─────────────────────────────────────────────────────────

/** With the supplier, and not everything has arrived. */
function toReceive(companyId: string): SQL | undefined {
  return and(
    eq(purchaseOrders.companyId, companyId),
    inArray(purchaseOrders.status, [
      PurchaseOrderStatus.SENT,
      PurchaseOrderStatus.CONFIRMED,
      PurchaseOrderStatus.PARTIALLY_RECEIVED,
    ]),
  );
}

function countWhere(condition: SQL | undefined): SQL<number> {
  return sql`count(*) filter (where ${condition})`.mapWith(Number);
}

async function readOrderCounts(
  scope: Scope,
): Promise<
  Pick<
    Figures,
    "draftOrders" | "confirmedOrders" | "ordersToReceive" | "lateDeliveries"
  >
> {
  const { companyId, today, t } = scope;
  const open = toReceive(companyId);
  const expected = purchaseOrders.expectedDeliveryDate;
  const nextWeek = new Date(today.getTime() + 7 * DAY);
  const [row] = await db
    .select({
      draft: countWhere(eq(purchaseOrders.status, PurchaseOrderStatus.DRAFT)),
      confirmed: countWhere(
        eq(purchaseOrders.status, PurchaseOrderStatus.CONFIRMED),
      ),
      toReceive: countWhere(open),
      late: countWhere(and(open, lt(expected, today))),
      dueSoon: countWhere(
        and(open, sql`${expected} >= ${today}`, lt(expected, nextWeek)),
      ),
    })
    .from(purchaseOrders)
    .where(eq(purchaseOrders.companyId, companyId));
  const dueSoon = row?.dueSoon ?? 0;
  return {
    draftOrders: countFigure(row?.draft ?? 0, {
      link: ordersLink(scope, { status: PurchaseOrderStatus.DRAFT }),
    }),
    confirmedOrders: countFigure(row?.confirmed ?? 0, {
      link: ordersLink(scope, { status: PurchaseOrderStatus.CONFIRMED }),
    }),
    ordersToReceive: countFigure(row?.toReceive ?? 0, {
      ...(dueSoon > 0
        ? {
            note:
              dueSoon === 1
                ? t("get.dueSoon.one")
                : t("get.dueSoon.many", { count: dueSoon }),
          }
        : {}),
      link: ordersLink(scope),
    }),
    lateDeliveries: countFigure(row?.late ?? 0, {
      link: ordersLink(scope, { overdue: true }),
    }),
  };
}

async function readOpenOrderValue(
  scope: Scope,
): Promise<Figures["openOrderValue"]> {
  const rows = await db
    .select({
      currency: purchaseOrders.currency,
      amount:
        sql`coalesce(sum(round(${purchaseOrderLines.lineTotal} * greatest(0, ${purchaseOrderLines.quantity} - ${purchaseOrderLines.quantityReceived}) / nullif(${purchaseOrderLines.quantity}, 0), 4)), 0)`.mapWith(
          Number,
        ),
    })
    .from(purchaseOrders)
    .innerJoin(
      purchaseOrderLines,
      eq(purchaseOrderLines.poId, purchaseOrders.id),
    )
    .where(toReceive(scope.companyId))
    .groupBy(purchaseOrders.currency);
  return moneyFigure(rows, scope.currency, { link: ordersLink(scope) });
}

async function readUpcomingDeliveries(
  scope: Scope,
): Promise<Figures["upcomingDeliveries"]> {
  const { companyId, today, locale, t } = scope;
  const { t: purchasingT } = purchasingTranslation.scopedT(locale);
  const where = toReceive(companyId);
  const [rows, [total]] = await Promise.all([
    db
      .select({
        id: purchaseOrders.id,
        number: purchaseOrders.poNumber,
        supplier: contactPartners.name,
        expected: purchaseOrders.expectedDeliveryDate,
        status: purchaseOrders.status,
        currency: purchaseOrders.currency,
        total: purchaseOrders.total,
      })
      .from(purchaseOrders)
      .leftJoin(
        contactPartners,
        and(
          eq(contactPartners.id, purchaseOrders.vendorId),
          eq(contactPartners.companyId, purchaseOrders.companyId),
        ),
      )
      .where(where)
      .orderBy(
        asc(purchaseOrders.expectedDeliveryDate),
        desc(purchaseOrders.createdAt),
        asc(purchaseOrders.id),
      )
      .limit(DELIVERY_LIMIT),
    db.select({ value: count() }).from(purchaseOrders).where(where),
  ]);
  return {
    kind: "records",
    columns: [
      textColumn("order", t("get.columns.order")),
      textColumn("supplier", t("get.columns.supplier")),
      dateColumn("expected", t("get.columns.expected")),
      statusColumn("status", purchasingT("spend.colStatus")),
      ...moneyColumns("total", t("get.columns.total")),
    ],
    filteredTotal: total?.value ?? 0,
    nextCursor: null,
    link: ordersLink(scope),
    rows: rows.map((row) => {
      const late = row.expected !== null && row.expected < today;
      return {
        key: row.id,
        tone: late ? "critical" : undefined,
        cells: {
          status: late ? t("get.late") : purchasingT(row.status),
          order: row.number,
          supplier: row.supplier,
          expected: row.expected?.toISOString() ?? null,
          currency: row.currency,
          total: row.total,
        },
        link: {
          tool: "purchasing_order_poId_get_GET",
          urlPathParams: { poId: row.id },
        },
      };
    }),
  };
}

/** The supplier rating as a table, the least reliable first. */
async function readReliability(
  { companyId, locale, t }: Scope,
  userId: string,
  logger: EndpointLogger,
): Promise<ResponseType<Figures["supplierReliability"]>> {
  const report = await VendorPerformanceRepository.evaluate(
    { companyId },
    userId,
    logger,
    locale,
  );
  if (!report.success) {
    return report;
  }
  const { t: sourcingT } = sourcingTranslation.scopedT(locale);
  const rated = report.data.vendors
    .filter(({ orders }) => orders > 0)
    .toSorted((a, b) => (a.score ?? 0) - (b.score ?? 0));
  const share = (id: "onTimeRate" | "fillRate"): SenseColumn => ({
    id,
    type: "number",
    nullable: true,
    label: sourcingT(`fields.${id}`),
    unit: { kind: "ratio" },
  });
  return success({
    kind: "groups",
    columns: [
      textColumn("supplier", t("get.columns.supplier")),
      share("onTimeRate"),
      share("fillRate"),
      statusColumn("rating", sourcingT("fields.rating")),
    ],
    rows: rated.slice(0, TOP_LIMIT).map((row) => ({
      key: row.vendorId,
      cells: {
        supplier: row.vendorName,
        onTimeRate: row.onTimeRate,
        fillRate: row.fillRate,
        rating: sourcingT(row.rating),
      },
      tone: ratingTone(row.rating),
    })),
    filteredTotal: rated.length,
    nextCursor: null,
    link: {
      tool: "purchasing-vendor-performance",
      label: sourcingT("performance.title"),
      data: { companyId },
    },
  });
}

function ratingTone(
  rating: VendorPerformanceResponse["vendors"][number]["rating"],
): SupplierRow["tone"] {
  switch (rating) {
    case VendorRating.GOOD:
      return "good";
    case VendorRating.WATCH:
      return "warning";
    case VendorRating.AT_RISK:
      return "critical";
    default:
      return undefined;
  }
}
