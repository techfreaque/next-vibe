/**
 * Billing state of timesheet hours.
 * An entry is invoiced while its invoice exists and is not VOID. A voided or
 * deleted invoice releases its entries so the hours can be billed again;
 * every read and write of hours calls releaseVoidedEntries first.
 */

import "server-only";

import { and, eq, gte, inArray, isNotNull, lt, ne, or, sql } from "drizzle-orm";
import type { db } from "next-vibe/database";

import { companies } from "@/companies/db";
import { hrEmployees } from "@/hr/db";
import { paymentInvoiceLines, paymentInvoices } from "@/payment/db";
import { InvoiceStatus } from "@/payment/enum";

import { projects, timesheetEntries } from "../db";
import { ProjectBillingMode } from "../enum";

type Writer = Pick<typeof db, "select" | "update">;
type Reader = Pick<typeof db, "select" | "selectDistinct">;

export interface BillingWindow {
  from?: Date;
  to?: Date;
}

/** Clear the invoice link of entries whose invoice is VOID or gone. */
export async function releaseVoidedEntries(
  writer: Writer,
  companyId: string,
): Promise<number> {
  const released = await writer
    .update(timesheetEntries)
    .set({
      invoiceId: null,
      invoiceLineId: null,
      invoicedAt: null,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(timesheetEntries.companyId, companyId),
        isNotNull(timesheetEntries.invoiceId),
        sql`not exists (select 1 from ${paymentInvoices} where ${paymentInvoices.id} = ${timesheetEntries.invoiceId} and ${paymentInvoices.status} <> ${InvoiceStatus.VOID})`,
      ),
    )
    .returning({ id: timesheetEntries.id });
  return released.length;
}

/** Round to cents. */
export function money(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Round to hundredths of an hour (the stored precision). */
export function hoursOf(value: number): number {
  return Math.round(value * 100) / 100;
}

export interface ProjectFigures {
  hoursLogged: number;
  billableHours: number;
  toInvoiceHours: number;
  toInvoiceAmount: number;
  invoicedHours: number;
  invoicedAmount: number;
  costAmount: number;
  costUnknownHours: number;
}

const ZERO: ProjectFigures = {
  hoursLogged: 0,
  billableHours: 0,
  toInvoiceHours: 0,
  toInvoiceAmount: 0,
  invoicedHours: 0,
  invoicedAmount: 0,
  costAmount: 0,
  costUnknownHours: 0,
};

/**
 * Hours, money to invoice, invoiced net amount and employee cost per project.
 * To invoice = billable, not invoiced hours at the entry rate or the project
 * rate (time and materials only). Invoiced = net of the linked invoice lines.
 */
export async function projectFigures(
  reader: Reader,
  companyId: string,
  projectIds: readonly string[],
  billingRange?: BillingWindow,
): Promise<Map<string, ProjectFigures>> {
  const figures = new Map<string, ProjectFigures>();
  if (projectIds.length === 0) {
    return figures;
  }
  const hourRows = await reader
    .select({
      projectId: timesheetEntries.projectId,
      hoursLogged: sql<string>`coalesce(sum(${timesheetEntries.hours}), 0)`,
      billableHours: sql<string>`coalesce(sum(${timesheetEntries.hours}) filter (where ${timesheetEntries.billable}), 0)`,
      toInvoiceHours: sql<string>`coalesce(sum(${timesheetEntries.hours}) filter (where ${timesheetEntries.billable} and ${timesheetEntries.invoiceId} is null and ${projects.billingMode} = ${ProjectBillingMode.TIME_AND_MATERIALS}), 0)`,
      toInvoiceAmount: sql<string>`coalesce(sum(${timesheetEntries.hours} * coalesce(${timesheetEntries.hourlyRate}, ${projects.hourlyRate}, 0)) filter (where ${timesheetEntries.billable} and ${timesheetEntries.invoiceId} is null and ${projects.billingMode} = ${ProjectBillingMode.TIME_AND_MATERIALS}), 0)`,
      invoicedHours: sql<string>`coalesce(sum(${timesheetEntries.hours}) filter (where ${timesheetEntries.invoiceId} is not null), 0)`,
      // Cost snapshot of the entry; entries from before snapshots existed
      // fall back to the employee's current cost.
      costAmount: sql<string>`coalesce(sum(${timesheetEntries.hours} * coalesce(${timesheetEntries.hourlyCost}, ${hrEmployees.hourlyCost})) filter (where coalesce(${timesheetEntries.hourlyCost}, ${hrEmployees.hourlyCost}) is not null), 0)`,
      costUnknownHours: sql<string>`coalesce(sum(${timesheetEntries.hours}) filter (where coalesce(${timesheetEntries.hourlyCost}, ${hrEmployees.hourlyCost}) is null), 0)`,
    })
    .from(timesheetEntries)
    .innerJoin(projects, eq(projects.id, timesheetEntries.projectId))
    .innerJoin(hrEmployees, eq(hrEmployees.id, timesheetEntries.employeeId))
    .where(
      and(
        eq(timesheetEntries.companyId, companyId),
        inArray(timesheetEntries.projectId, [...projectIds]),
        billingRange?.from
          ? gte(
              timesheetEntries.entryDate,
              billingRange.from.toISOString().slice(0, 10),
            )
          : undefined,
        billingRange?.to
          ? lt(
              timesheetEntries.entryDate,
              billingRange.to.toISOString().slice(0, 10),
            )
          : undefined,
      ),
    )
    .groupBy(timesheetEntries.projectId);
  for (const row of hourRows) {
    figures.set(row.projectId, {
      ...ZERO,
      hoursLogged: hoursOf(Number(row.hoursLogged)),
      billableHours: hoursOf(Number(row.billableHours)),
      toInvoiceHours: hoursOf(Number(row.toInvoiceHours)),
      toInvoiceAmount: money(Number(row.toInvoiceAmount)),
      invoicedHours: hoursOf(Number(row.invoicedHours)),
      costAmount: money(Number(row.costAmount)),
      costUnknownHours: hoursOf(Number(row.costUnknownHours)),
    });
  }
  // One invoice line can carry several entries: sum each line once.
  const billedLines = reader
    .selectDistinct({
      projectId: timesheetEntries.projectId,
      lineId: timesheetEntries.invoiceLineId,
    })
    .from(timesheetEntries)
    .where(
      and(
        eq(timesheetEntries.companyId, companyId),
        inArray(timesheetEntries.projectId, [...projectIds]),
        billingRange?.from
          ? gte(
              timesheetEntries.entryDate,
              billingRange.from.toISOString().slice(0, 10),
            )
          : undefined,
        billingRange?.to
          ? lt(
              timesheetEntries.entryDate,
              billingRange.to.toISOString().slice(0, 10),
            )
          : undefined,
        isNotNull(timesheetEntries.invoiceLineId),
      ),
    )
    .as("billed_lines");
  const invoicedRows = await reader
    .select({
      projectId: billedLines.projectId,
      net: sql<string>`coalesce(sum(${paymentInvoiceLines.lineTotal} - ${paymentInvoiceLines.taxAmount}), 0)`,
    })
    .from(billedLines)
    .innerJoin(
      paymentInvoiceLines,
      eq(paymentInvoiceLines.id, billedLines.lineId),
    )
    .innerJoin(
      paymentInvoices,
      eq(paymentInvoices.id, paymentInvoiceLines.invoiceId),
    )
    .where(ne(paymentInvoices.status, InvoiceStatus.VOID))
    .groupBy(billedLines.projectId);
  for (const row of invoicedRows) {
    const current = figures.get(row.projectId) ?? { ...ZERO };
    current.invoicedAmount = money(Number(row.net));
    figures.set(row.projectId, current);
  }
  return figures;
}

export function figuresFor(
  figures: Map<string, ProjectFigures>,
  projectId: string,
): ProjectFigures {
  return figures.get(projectId) ?? { ...ZERO };
}

/** Amounts added up per currency, without the currencies that come to zero. */
export function amountsByCurrency(
  rows: readonly { currency: string; amount: number }[],
): { currency: string; amount: number }[] {
  const totals = new Map<string, number>();
  for (const { currency, amount } of rows) {
    totals.set(currency, (totals.get(currency) ?? 0) + amount);
  }
  return [...totals]
    .map(([currency, amount]) => ({ currency, amount: money(amount) }))
    .filter(({ amount }) => amount !== 0)
    .toSorted((a, b) => (a.currency < b.currency ? -1 : 1));
}

/** Invoice statuses that count as earned project revenue. */
const EARNED_STATUSES = [InvoiceStatus.OPEN, InvoiceStatus.PAID] as const;

/**
 * Ids of the invoices that bill each project: invoices linked from its hours
 * and milestone invoices that carry the project id in their metadata.
 */
async function invoicesByProject(
  reader: Reader,
  companyId: string,
  projectIds: readonly string[],
): Promise<Map<string, Set<string>>> {
  const found = new Map<string, Set<string>>();
  if (projectIds.length === 0) {
    return found;
  }
  const milestoneProject = sql<string>`${paymentInvoices.metadata}->>'projectId'`;
  const rows = [
    ...(await reader
      .select({ id: paymentInvoices.id, projectId: milestoneProject })
      .from(paymentInvoices)
      .where(
        and(
          eq(paymentInvoices.companyId, companyId),
          inArray(milestoneProject, [...projectIds]),
        ),
      )),
    ...(await reader
      .selectDistinct({
        id: paymentInvoices.id,
        projectId: timesheetEntries.projectId,
      })
      .from(timesheetEntries)
      .innerJoin(
        paymentInvoices,
        and(
          eq(paymentInvoices.id, timesheetEntries.invoiceId),
          eq(paymentInvoices.companyId, companyId),
        ),
      )
      .where(inArray(timesheetEntries.projectId, [...projectIds]))),
  ];
  for (const { id, projectId } of rows) {
    const ids = found.get(projectId) ?? new Set<string>();
    found.set(projectId, ids.add(id));
  }
  return found;
}

export async function projectInvoiceIds(
  reader: Reader,
  companyId: string,
  projectId: string,
): Promise<string[]> {
  const invoices = await invoicesByProject(reader, companyId, [projectId]);
  return [...(invoices.get(projectId) ?? [])];
}

export interface ProjectRevenue {
  /** Net revenue in the company currency. */
  revenue: number;
  /** Company (functional) currency the revenue is stated in. */
  currency: string;
  /** Foreign-currency documents without a booked rate (left out). */
  unconvertedDocuments: number;
}

/**
 * Earned net revenue per project in the company currency: open and paid
 * invoices of the project minus their posted credit notes. Drafts, void and
 * uncollectible invoices do not count. Foreign-currency documents are
 * translated at the rate booked on their journal entry.
 */
export async function projectRevenues(
  reader: Reader,
  companyId: string,
  projectIds: readonly string[],
  billingRange?: BillingWindow,
): Promise<{ currency: string; projects: Map<string, ProjectRevenue> }> {
  const [company] = await reader
    .select({ currency: companies.currency })
    .from(companies)
    .where(eq(companies.id, companyId))
    .limit(1);
  const currency = company?.currency ?? "EUR";
  const invoices = await invoicesByProject(reader, companyId, projectIds);
  const documents = await earnedDocuments(
    reader,
    companyId,
    currency,
    [...new Set([...invoices.values()].flatMap((ids) => [...ids]))],
    billingRange,
  );
  return {
    currency,
    projects: new Map(
      projectIds.map((projectId) => {
        const ids = invoices.get(projectId);
        return [
          projectId,
          revenueOf(
            documents.filter(({ invoiceId }) => ids?.has(invoiceId)),
            currency,
          ),
        ];
      }),
    ),
  };
}

export async function projectRevenue(
  reader: Reader,
  companyId: string,
  projectId: string,
): Promise<ProjectRevenue> {
  const { currency, projects: revenues } = await projectRevenues(
    reader,
    companyId,
    [projectId],
  );
  return revenues.get(projectId) ?? revenueOf([], currency);
}

/**
 * Earned net revenue of a set of invoices in the company currency: the open
 * and paid ones minus their posted credit notes, each translated at the rate
 * booked on its journal entry. Shared by project and contract profitability.
 */
export async function earnedInvoiceRevenue(
  reader: Reader,
  companyId: string,
  currency: string,
  invoiceIds: readonly string[],
  billingRange?: BillingWindow,
): Promise<ProjectRevenue> {
  return revenueOf(
    await earnedDocuments(
      reader,
      companyId,
      currency,
      invoiceIds,
      billingRange,
    ),
    currency,
  );
}

interface EarnedDocument {
  /** The invoice it counts for: itself, or the one a credit note corrects. */
  invoiceId: string;
  net: string;
  rate: string | null;
}

function revenueOf(
  documents: readonly EarnedDocument[],
  currency: string,
): ProjectRevenue {
  let revenue = 0;
  let unconvertedDocuments = 0;
  for (const doc of documents) {
    if (doc.rate === null) {
      unconvertedDocuments += 1;
      continue;
    }
    revenue += Number(doc.net) * Number(doc.rate);
  }
  return { revenue: money(revenue), currency, unconvertedDocuments };
}

async function earnedDocuments(
  reader: Reader,
  companyId: string,
  currency: string,
  invoiceIds: readonly string[],
  billingRange?: BillingWindow,
): Promise<EarnedDocument[]> {
  if (invoiceIds.length === 0) {
    return [];
  }
  const earned = await reader
    .select({ id: paymentInvoices.id })
    .from(paymentInvoices)
    .where(
      and(
        inArray(paymentInvoices.id, [...invoiceIds]),
        inArray(paymentInvoices.status, [...EARNED_STATUSES]),
      ),
    );
  const earnedIds = earned.map((row) => row.id);
  if (earnedIds.length === 0) {
    return [];
  }
  const documents = await reader
    .select({
      id: paymentInvoices.id,
      originalId: sql<
        string | null
      >`${paymentInvoices.metadata}->>'originalInvoiceId'`,
      // Columns spelled out: drizzle leaves them unqualified in a
      // single-table select, which a correlated subquery would capture.
      net: sql<string>`coalesce((select sum(l.line_total - l.tax_amount) from payment_invoice_lines l where l.invoice_id = payment_invoices.id), 0)`,
      rate: sql<
        string | null
      >`case when payment_invoices.currency = ${currency} then 1 else (select max(j.exchange_rate) from journal_entry_lines j where j.journal_entry_id = payment_invoices.journal_entry_id) end`,
    })
    .from(paymentInvoices)
    .where(
      and(
        eq(paymentInvoices.companyId, companyId),
        billingRange?.from
          ? gte(
              paymentInvoices.invoiceDate,
              billingRange.from.toISOString().slice(0, 10),
            )
          : undefined,
        billingRange?.to
          ? lt(
              paymentInvoices.invoiceDate,
              billingRange.to.toISOString().slice(0, 10),
            )
          : undefined,
        or(
          inArray(paymentInvoices.id, earnedIds),
          and(
            sql`${paymentInvoices.metadata}->>'originalInvoiceId' in (${sql.join(
              earnedIds.map((id) => sql`${id}`),
              sql`, `,
            )})`,
            inArray(paymentInvoices.status, [...EARNED_STATUSES]),
          ),
        ),
      ),
    );
  const own = new Set(earnedIds);
  return documents.map(({ id, originalId, net, rate }) => ({
    invoiceId: own.has(id) ? id : (originalId ?? id),
    net,
    rate,
  }));
}
