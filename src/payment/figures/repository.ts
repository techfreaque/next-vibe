/**
 * Reads the billing figures of one company. Only the figures asked for are
 * queried, so a dashboard pays for what it shows.
 */

import "server-only";

import {
  and,
  count,
  desc,
  eq,
  gte,
  inArray,
  isNull,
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
import type { SenseLink } from "next-vibe/dataflow/views/contracts/schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";

import { companies } from "@/companies/db";
import { CompanyAuthRepository } from "@/companies/repository";
import { contactPartners } from "@/contacts/db";
import {
  getBillPaymentsSubquery,
  getInvoiceOpenBalanceParts,
} from "@/finance/document-balance";
import { canManageCompanyDocuments } from "@/finance/document-company-scope";
import { documentRowTone } from "@/finance/document-status";

import { UNPAID_BILL } from "../bill/shared/unpaid";
import { paymentBills, paymentEstimates, paymentInvoices } from "../db";
import { BillStatus, EstimateStatus, InvoiceStatus } from "../enum";
import { scopedTranslation as paymentTranslation } from "../i18n";
import {
  deriveInvoiceDisplayStatus,
  InvoiceDisplayStatus,
} from "../invoice/list/display-status";
import { scopedTranslation as invoiceListTranslation } from "../invoice/list/i18n";
import { RecurringStatus } from "../invoice/recurring/enum";
import { RECURRING_INVOICES_ALIAS } from "../invoice/recurring/list/layout";
import {
  recurringBillingRows,
  recurringTotals,
} from "../invoice/recurring/shared/billing-rows";
import { CREDIT_CONTROL_FIGURES, readCreditControl } from "./credit-control";
import type {
  PaymentFiguresRequestOutput,
  PaymentFiguresResponseOutput,
} from "./definition";
import { type PaymentFiguresT, scopedTranslation } from "./i18n";

const RECENT_LIMIT = 5;
const RECENT_BILLS_LIMIT = 8;

interface Scope {
  companyId: string;
  currency: string;
  canWrite: boolean;
  /** For figures about a period: the asked one, or this month. */
  range: { from: Date; to: Date };
  /** Start of today: due before it means overdue. */
  today: Date;
  locale: CountryLanguage;
  t: PaymentFiguresT;
}

type Records = NonNullable<PaymentFiguresResponseOutput["recentInvoices"]>;

export class PaymentFiguresRepository {
  static async read(
    user: Pick<JwtPrivatePayloadType, "id" | "roles">,
    data: PaymentFiguresRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PaymentFiguresResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const access = await CompanyAuthRepository.openCompany(
      user.id,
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
    const wants = (...names: (keyof PaymentFiguresResponseOutput)[]): boolean =>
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
        canWrite: canManageCompanyDocuments(role),
        range: data.range ?? sensePeriodRange("this-month"),
        today,
        locale,
        t,
      };
      const [
        receivables,
        unpaidBills,
        billsToPay,
        billsReceived,
        billsSettled,
        draftInvoices,
        sentQuotes,
        recentInvoices,
        recentQuotes,
        recentBills,
        recurring,
        creditControl,
      ] = await Promise.all([
        wants("openInvoices", "overdueInvoices") ? readReceivables(scope) : {},
        wants("unpaidBills") ? readUnpaidBills(scope) : undefined,
        wants("billsToPay") ? readBillsToPay(scope) : undefined,
        wants("billsReceived") ? readBillsReceived(scope) : undefined,
        wants("billsSettled") ? readBillsSettled(scope) : undefined,
        wants("draftInvoices") ? readDraftInvoices(scope) : undefined,
        wants("sentQuotes") ? readSentQuotes(scope) : undefined,
        wants("recentInvoices") ? readRecentInvoices(scope) : undefined,
        wants("recentQuotes") ? readRecentQuotes(scope) : undefined,
        wants("recentBills") ? readRecentBills(scope) : undefined,
        wants(
          "recurringMonthly",
          "recurringRunning",
          "recurringDueSoon",
          "recurringOverdue",
        )
          ? readRecurring(scope, {
              includeSubscriptions: user.roles.includes(UserRole.ADMIN),
              search: data.recurringSearch,
            })
          : {},
        wants(...CREDIT_CONTROL_FIGURES)
          ? readCreditControl(data, companyId, user.id, logger, locale)
          : success({}),
      ]);
      if (!creditControl.success) {
        return creditControl;
      }
      return success({
        ...receivables,
        unpaidBills,
        billsToPay,
        billsReceived,
        billsSettled,
        draftInvoices,
        sentQuotes,
        recentInvoices,
        recentQuotes,
        recentBills,
        ...recurring,
        ...creditControl.data,
      });
    } catch (error) {
      logger.error("Failed to read billing figures", parseError(error));
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

function listLink(
  tool: string,
  label: string,
  companyId: string,
  filter?: { status: string } | { unpaid: true },
): SenseLink {
  return { tool, label, data: { companyId, ...filter } };
}

function documentNote(documents: number, t: PaymentFiguresT): string {
  return documents === 1
    ? t("get.documents.one")
    : t("get.documents.many", { count: documents });
}

function sumOf<TRow>(
  rows: readonly TRow[],
  pick: (row: TRow) => number,
): number {
  return rows.reduce((sum, row) => sum + pick(row), 0);
}

function billsDatedIn(
  companyId: string,
  range: Scope["range"],
): SQL | undefined {
  return and(
    eq(paymentBills.companyId, companyId),
    gte(paymentBills.billDate, range.from),
    lt(paymentBills.billDate, range.to),
  );
}

async function readReceivables({
  companyId,
  currency,
  today,
  t,
}: Scope): Promise<
  Pick<PaymentFiguresResponseOutput, "openInvoices" | "overdueInvoices">
> {
  const { payments, credits, paymentJoin, creditJoin, openAmount } =
    getInvoiceOpenBalanceParts(db, companyId);
  const overdue = sql`filter (where ${paymentInvoices.dueDate} < ${today})`;
  const rows = await db
    .select({
      currency: paymentInvoices.currency,
      open: sql`coalesce(sum(${openAmount}), 0)`.mapWith(Number),
      openCount: count(),
      overdue: sql`coalesce(sum(${openAmount}) ${overdue}, 0)`.mapWith(Number),
      overdueCount: sql`count(*) ${overdue}`.mapWith(Number),
    })
    .from(paymentInvoices)
    .leftJoin(payments, paymentJoin)
    .leftJoin(credits, creditJoin)
    .where(
      and(
        eq(paymentInvoices.companyId, companyId),
        eq(paymentInvoices.status, InvoiceStatus.OPEN),
        sql`${openAmount} > 0`,
      ),
    )
    .groupBy(paymentInvoices.currency);
  const label = t("get.links.invoices");
  return {
    openInvoices: moneyFigure(
      rows.map((row) => ({ currency: row.currency, amount: row.open })),
      currency,
      {
        note: documentNote(
          sumOf(rows, (row) => row.openCount),
          t,
        ),
        link: listLink("payment-invoice-list", label, companyId, {
          status: InvoiceStatus.OPEN,
        }),
      },
    ),
    overdueInvoices: moneyFigure(
      rows.map((row) => ({ currency: row.currency, amount: row.overdue })),
      currency,
      {
        note: documentNote(
          sumOf(rows, (row) => row.overdueCount),
          t,
        ),
        link: listLink("payment-invoice-list", label, companyId, {
          status: "overdue",
        }),
      },
    ),
  };
}

async function readUnpaidBills({
  companyId,
  currency,
  t,
}: Scope): Promise<PaymentFiguresResponseOutput["unpaidBills"]> {
  const rows = await db
    .select({
      currency: paymentBills.currency,
      count: count(),
      amount: sql`coalesce(sum(${paymentBills.total}), 0)`.mapWith(Number),
    })
    .from(paymentBills)
    .where(
      and(
        eq(paymentBills.companyId, companyId),
        inArray(paymentBills.status, UNPAID_BILL),
      ),
    )
    .groupBy(paymentBills.currency);
  return moneyFigure(rows, currency, {
    note: documentNote(
      sumOf(rows, (row) => row.count),
      t,
    ),
    link: listLink("payment-bill-list", t("get.links.bills"), companyId, {
      unpaid: true,
    }),
  });
}

/** Own schedules, and the subscriptions for the platform's admins. */
async function readRecurring(
  { companyId, currency, t }: Scope,
  filter: { includeSubscriptions: boolean; search?: string },
): Promise<
  Pick<
    PaymentFiguresResponseOutput,
    | "recurringMonthly"
    | "recurringRunning"
    | "recurringDueSoon"
    | "recurringOverdue"
  >
> {
  const now = new Date();
  const totals = await recurringTotals(
    recurringBillingRows({ companyId, now, ...filter }),
    now,
  );
  const link = (status?: string): SenseLink =>
    listLink(
      RECURRING_INVOICES_ALIAS,
      t("get.links.recurring"),
      companyId,
      status ? { status } : undefined,
    );
  return {
    recurringMonthly: moneyFigure(totals.monthly, currency, { link: link() }),
    recurringRunning: countFigure(totals.running, {
      link: link(RecurringStatus.ACTIVE),
    }),
    recurringDueSoon: countFigure(totals.dueSoon, {
      link: link(RecurringStatus.ACTIVE),
    }),
    recurringOverdue: countFigure(totals.overdue, {
      link: link(RecurringStatus.OVERDUE),
      better: "lower",
    }),
  };
}

/** Approved bills less what was already paid or credited. */
async function readBillsToPay({
  companyId,
  currency,
  t,
}: Scope): Promise<PaymentFiguresResponseOutput["billsToPay"]> {
  const payments = getBillPaymentsSubquery(db, companyId);
  const open = sql`greatest(0, ${paymentBills.total} - coalesce(${payments.paid}, 0))`;
  const rows = await db
    .select({
      currency: paymentBills.currency,
      count: count(),
      amount: sql`coalesce(sum(${open}), 0)`.mapWith(Number),
    })
    .from(paymentBills)
    .leftJoin(
      payments,
      and(
        sql`${payments.billId}::text = ${paymentBills.id}::text`,
        eq(payments.currency, paymentBills.currency),
      ),
    )
    .where(
      and(
        eq(paymentBills.companyId, companyId),
        eq(paymentBills.status, BillStatus.APPROVED),
        isNull(paymentBills.paidAt),
        sql`${open} > 0`,
      ),
    )
    .groupBy(paymentBills.currency);
  return moneyFigure(rows, currency, {
    note: documentNote(
      sumOf(rows, (row) => row.count),
      t,
    ),
    link: listLink("coa-payables-aging", t("get.links.bills"), companyId),
  });
}

async function readBillsReceived({
  companyId,
  range,
  t,
}: Scope): Promise<PaymentFiguresResponseOutput["billsReceived"]> {
  const [row] = await db
    .select({ count: count() })
    .from(paymentBills)
    .where(billsDatedIn(companyId, range));
  return countFigure(row?.count ?? 0, {
    link: listLink("payment-bill-list", t("get.links.bills"), companyId),
    range,
  });
}

async function readBillsSettled({
  companyId,
  currency,
  range,
  t,
}: Scope): Promise<PaymentFiguresResponseOutput["billsSettled"]> {
  const rows = await db
    .select({
      currency: paymentBills.currency,
      count: count(),
      amount: sql`coalesce(sum(${paymentBills.total}), 0)`.mapWith(Number),
    })
    .from(paymentBills)
    .where(
      and(
        eq(paymentBills.companyId, companyId),
        eq(paymentBills.status, BillStatus.PAID),
        gte(paymentBills.paidAt, range.from),
        lt(paymentBills.paidAt, range.to),
      ),
    )
    .groupBy(paymentBills.currency);
  return moneyFigure(rows, currency, {
    note: documentNote(
      sumOf(rows, (row) => row.count),
      t,
    ),
    link: listLink("payment-bill-list", t("get.links.bills"), companyId),
    range,
  });
}

async function readDraftInvoices({
  companyId,
  t,
}: Scope): Promise<PaymentFiguresResponseOutput["draftInvoices"]> {
  const [row] = await db
    .select({ count: count() })
    .from(paymentInvoices)
    .where(
      and(
        eq(paymentInvoices.companyId, companyId),
        eq(paymentInvoices.status, InvoiceStatus.DRAFT),
      ),
    );
  return countFigure(row?.count ?? 0, {
    note: t("get.figures.draftInvoices.note"),
    link: listLink("payment-invoice-list", t("get.links.invoices"), companyId, {
      status: InvoiceStatus.DRAFT,
    }),
  });
}

async function readSentQuotes({
  companyId,
  locale,
  t,
}: Scope): Promise<PaymentFiguresResponseOutput["sentQuotes"]> {
  const rows = await db
    .select({
      status: paymentEstimates.status,
      currency: paymentEstimates.currency,
      count: count(),
      amount: sql`coalesce(sum(${paymentEstimates.total}), 0)`.mapWith(Number),
    })
    .from(paymentEstimates)
    .where(
      and(
        eq(paymentEstimates.companyId, companyId),
        inArray(paymentEstimates.status, [
          EstimateStatus.SENT,
          EstimateStatus.DRAFT,
        ]),
      ),
    )
    .groupBy(paymentEstimates.status, paymentEstimates.currency);
  const sent = rows.filter((row) => row.status === EstimateStatus.SENT);
  const drafts = sumOf(
    rows.filter((row) => row.status === EstimateStatus.DRAFT),
    (row) => row.count,
  );
  return countFigure(
    sumOf(sent, (row) => row.count),
    {
      note: [
        ...sent.map((row) => formatMoney(row.amount, row.currency, locale)),
        drafts === 1
          ? t("get.drafts.one")
          : t("get.drafts.many", { count: drafts }),
      ].join(" · "),
      link: listLink(
        "payment-estimate-list",
        t("get.links.quotes"),
        companyId,
        { status: EstimateStatus.SENT },
      ),
    },
  );
}

function metadataText(key: string): SQL {
  return sql`case when jsonb_typeof(${paymentInvoices.metadata}->${key}::text) = 'string'
    then ${paymentInvoices.metadata}->>${key}::text end`;
}

async function readRecentInvoices({
  companyId,
  today,
  locale,
  t,
}: Scope): Promise<Records> {
  const { payments, credits, paymentJoin, creditJoin, amountPaid, openAmount } =
    getInvoiceOpenBalanceParts(db, companyId);
  const where = eq(paymentInvoices.companyId, companyId);
  const [rows, [total]] = await Promise.all([
    db
      .select({
        id: paymentInvoices.id,
        number: paymentInvoices.invoiceNumber,
        sequence: paymentInvoices.invoiceSequenceNumber,
        customer: sql<string | null>`coalesce(
          nullif(btrim(${contactPartners.name}), ''),
          nullif(btrim(${users.publicName}), ''),
          nullif(btrim(${users.privateName}), ''),
          nullif(btrim(${metadataText("customerName")}), '')
        )`,
        currency: paymentInvoices.currency,
        status: paymentInvoices.status,
        amount: paymentInvoices.amount,
        amountPaid,
        openAmount,
        dueDate: paymentInvoices.dueDate,
      })
      .from(paymentInvoices)
      .leftJoin(payments, paymentJoin)
      .leftJoin(credits, creditJoin)
      .leftJoin(
        contactPartners,
        and(
          eq(contactPartners.id, paymentInvoices.partnerId),
          eq(contactPartners.companyId, paymentInvoices.companyId),
        ),
      )
      .leftJoin(users, sql`${users.id}::text = ${metadataText("customerId")}`)
      .where(where)
      .orderBy(desc(paymentInvoices.createdAt), desc(paymentInvoices.id))
      .limit(RECENT_LIMIT),
    db.select({ value: count() }).from(paymentInvoices).where(where),
  ]);
  const { t: listT } = invoiceListTranslation.scopedT(locale);
  return {
    kind: "records",
    columns: [
      textColumn("customer", t("get.columns.customer")),
      textColumn("number", t("get.columns.number")),
      dateColumn("due", t("get.columns.due")),
      statusColumn("status", t("get.columns.status")),
      ...moneyColumns("total", t("get.columns.total")),
      {
        id: "open",
        type: "number",
        nullable: true,
        label: t("get.columns.open"),
        currencyColumn: "currency",
      },
    ],
    filteredTotal: total?.value ?? 0,
    nextCursor: null,
    link: listLink("payment-invoice-list", t("get.links.invoices"), companyId),
    rows: rows.map((row) => {
      const amountDue =
        row.status === InvoiceStatus.OPEN
          ? Math.max(0, Number(row.openAmount))
          : 0;
      const shown = deriveInvoiceDisplayStatus({
        status: row.status,
        amount: row.amount,
        amountPaid: Number(row.amountPaid),
        amountDue,
        isOverdue: amountDue > 0 && row.dueDate !== null && row.dueDate < today,
      });
      return {
        key: row.id,
        tone: documentRowTone(row.status, {
          overdue: shown === InvoiceDisplayStatus.OVERDUE,
          partialPayment: shown === InvoiceDisplayStatus.PARTLY_PAID,
        }),
        cells: {
          customer: row.customer ?? t("get.noCustomer"),
          number:
            row.number ??
            (row.sequence === null
              ? t("get.unnumbered")
              : `#${String(row.sequence)}`),
          due: row.dueDate?.toISOString() ?? null,
          status: listT(shown),
          currency: row.currency,
          total: Number(row.amount),
          open: amountDue,
        },
        link: {
          tool: "payment-invoice-get",
          urlPathParams: { invoiceId: row.id },
        },
      };
    }),
  };
}

/** The step a quote is waiting for; the others wait for the customer. */
function quoteStep(
  id: string,
  status: string,
  t: PaymentFiguresT,
): SenseLink | undefined {
  if (status === EstimateStatus.ACCEPTED) {
    return {
      tool: "payment_estimate_estimateId_convert-to-invoice_POST",
      label: t("get.actions.makeInvoice"),
      urlPathParams: { estimateId: id },
      overlay: true,
      created: {
        tool: "payment-invoice-get",
        param: "invoiceId",
        idPath: ["invoiceId"],
      },
    };
  }
  return status === EstimateStatus.DRAFT
    ? {
        tool: "payment_estimate_estimateId_send_POST",
        label: t("get.actions.send"),
        urlPathParams: { estimateId: id },
        overlay: true,
      }
    : undefined;
}

async function readRecentQuotes({
  companyId,
  canWrite,
  locale,
  t,
}: Scope): Promise<Records> {
  const where = eq(paymentEstimates.companyId, companyId);
  const [rows, [total]] = await Promise.all([
    db
      .select({
        id: paymentEstimates.id,
        number: paymentEstimates.estimateNumber,
        customer: paymentEstimates.customerName,
        status: paymentEstimates.status,
        currency: paymentEstimates.currency,
        total: paymentEstimates.total,
        validUntil: paymentEstimates.validUntil,
      })
      .from(paymentEstimates)
      .where(where)
      .orderBy(desc(paymentEstimates.createdAt))
      .limit(RECENT_LIMIT),
    db.select({ value: count() }).from(paymentEstimates).where(where),
  ]);
  const { t: paymentT } = paymentTranslation.scopedT(locale);
  return {
    kind: "records",
    columns: [
      textColumn("customer", t("get.columns.customer")),
      textColumn("number", t("get.columns.number")),
      dateColumn("validUntil", t("get.columns.validUntil")),
      statusColumn("status", t("get.columns.status")),
      ...moneyColumns("total", t("get.columns.total")),
    ],
    filteredTotal: total?.value ?? 0,
    nextCursor: null,
    link: listLink("payment-estimate-list", t("get.links.quotes"), companyId),
    rows: rows.map((row) => {
      const step = canWrite ? quoteStep(row.id, row.status, t) : undefined;
      return {
        key: row.id,
        tone: documentRowTone(row.status),
        cells: {
          customer: row.customer ?? t("get.noCustomer"),
          number: row.number,
          validUntil: row.validUntil?.toISOString() ?? null,
          status: paymentT(row.status),
          currency: row.currency,
          total: row.total,
        },
        link: {
          tool: "payment-estimate-get",
          urlPathParams: { estimateId: row.id },
        },
        ...(step ? { actions: [step] } : {}),
      };
    }),
  };
}

async function readRecentBills({
  companyId,
  range,
  locale,
  t,
}: Scope): Promise<Records> {
  const where = billsDatedIn(companyId, range);
  const [rows, [total]] = await Promise.all([
    db
      .select({
        id: paymentBills.id,
        number: paymentBills.billNumber,
        supplier: sql<string>`coalesce(${contactPartners.name}, ${paymentBills.supplierName})`,
        date: paymentBills.billDate,
        status: paymentBills.status,
        currency: paymentBills.currency,
        total: paymentBills.total,
      })
      .from(paymentBills)
      .leftJoin(
        contactPartners,
        and(
          eq(contactPartners.id, paymentBills.vendorId),
          eq(contactPartners.companyId, paymentBills.companyId),
        ),
      )
      .where(where)
      .orderBy(desc(paymentBills.billDate), desc(paymentBills.createdAt))
      .limit(RECENT_BILLS_LIMIT),
    db.select({ value: count() }).from(paymentBills).where(where),
  ]);
  const { t: paymentT } = paymentTranslation.scopedT(locale);
  return {
    kind: "records",
    columns: [
      dateColumn("date", t("get.columns.date")),
      textColumn("supplier", t("get.columns.supplier")),
      textColumn("number", t("get.columns.number")),
      statusColumn("status", t("get.columns.status")),
      ...moneyColumns("total", t("get.columns.total")),
    ],
    filteredTotal: total?.value ?? 0,
    nextCursor: null,
    link: listLink("payment-bill-list", t("get.links.bills"), companyId),
    range: { from: range.from.toISOString(), to: range.to.toISOString() },
    rows: rows.map((row) => ({
      key: row.id,
      tone: documentRowTone(row.status),
      cells: {
        date: row.date.toISOString(),
        supplier: row.supplier,
        number: row.number,
        status: paymentT(row.status),
        currency: row.currency,
        total: row.total,
      },
      link: { tool: "payment-bill-get", urlPathParams: { billId: row.id } },
    })),
  };
}
