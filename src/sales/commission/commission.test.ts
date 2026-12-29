import { applyTestMigrations } from "next-vibe/tooling/testing/testing-suite/test-database";
/**
 * Sales commissions on a database: attribution from the CRM opportunity
 * owner, else the sales order creator; credit notes reducing the original
 * seller in their own period; invoiced vs paid basis; the company default
 * plan; drafts and voids left out; members seeing only their own rows; and
 * plan changes limited to company admins and members.
 */

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CompanyMemberRole } from "@/companies/enum";
import { InvoiceStatus } from "@/payment/enum";

import { AttributionSource, CommissionBasis, PlanAction } from "./enum";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));

const logger = createEndpointLogger(false, defaultLocale);
const companyId = crypto.randomUUID();
const jana = crypto.randomUUID();
const petr = crypto.randomUUID();
const admin = crypto.randomUUID();
const outsider = crypto.randomUUID();
const inv = {
  a: crypto.randomUUID(),
  b: crypto.randomUUID(),
  c: crypto.randomUUID(),
  d: crypto.randomUUID(),
  e: crypto.randomUUID(),
  f: crypto.randomUUID(),
  cn: crypto.randomUUID(),
};
const estimateId = crypto.randomUUID();
const orderB = crypto.randomUUID();
const orderC = crypto.randomUUID();

function invoice(
  id: string,
  number: string,
  date: string,
  status: string,
  gross: number,
  tax: number,
  options: { paidAt?: string; originalInvoiceId?: string } = {},
): string {
  const metadata = options.originalInvoiceId
    ? `'{"originalInvoiceId":"${options.originalInvoiceId}"}'`
    : "null";
  return `
    INSERT INTO payment_invoices (id, company_id, invoice_number, invoice_date, status, paid_at, currency, amount, metadata)
      VALUES ('${id}', '${companyId}', '${number}', '${date}', '${status}',
        ${options.paidAt ? `'${options.paidAt}'` : "null"}, 'EUR', ${gross}, ${metadata});
    INSERT INTO payment_invoice_lines (invoice_id, line_total, tax_amount)
      VALUES ('${id}', ${gross}, ${tax});`;
}

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE users (id uuid PRIMARY KEY, private_name text NOT NULL);
    CREATE TABLE companies (
      id uuid PRIMARY KEY, name text NOT NULL, currency text, is_active boolean DEFAULT true
    );
    CREATE TABLE company_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL, user_id uuid NOT NULL,
      role text NOT NULL, is_active boolean DEFAULT true, invited_by_user_id uuid, joined_at timestamp,
      created_at timestamp DEFAULT now(), updated_at timestamp DEFAULT now()
    );
    CREATE TABLE payment_invoices (
      id uuid PRIMARY KEY, company_id uuid, invoice_number text, invoice_date date NOT NULL,
      status text NOT NULL, paid_at timestamp, currency text NOT NULL, amount numeric(10,2) NOT NULL,
      metadata jsonb
    );
    CREATE TABLE payment_invoice_lines (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), invoice_id uuid NOT NULL,
      line_total numeric NOT NULL, tax_amount numeric NOT NULL
    );
    CREATE TABLE payment_estimates (
      id uuid PRIMARY KEY, company_id uuid NOT NULL, invoice_id uuid
    );
    CREATE TABLE crm_opportunities (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), company_id uuid NOT NULL,
      owner_user_id uuid, estimate_id uuid, won_at timestamp, created_at timestamp DEFAULT now()
    );
    CREATE TABLE sales_orders (
      id uuid PRIMARY KEY, company_id uuid NOT NULL, estimate_id uuid,
      created_by_user_id uuid NOT NULL
    );
    CREATE TABLE sales_order_invoices (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(), order_id uuid NOT NULL,
      invoice_id uuid NOT NULL, created_at timestamp DEFAULT now()
    );
    INSERT INTO users VALUES ('${jana}', 'Jana'), ('${petr}', 'Petr'), ('${admin}', 'Admin'), ('${outsider}', 'Out');
    INSERT INTO companies (id, name, currency) VALUES ('${companyId}', 'Shop s.r.o.', 'EUR');
    INSERT INTO company_members (company_id, user_id, role) VALUES
      ('${companyId}', '${jana}', '${CompanyMemberRole.MEMBER}'),
      ('${companyId}', '${petr}', '${CompanyMemberRole.MEMBER}'),
      ('${companyId}', '${admin}', '${CompanyMemberRole.ADMIN}');
    -- A: quote won by Jana in the CRM, invoiced in November (net 1,000).
    ${invoice(inv.a, "A", "2026-11-05", InvoiceStatus.OPEN, 1200, 200)}
    INSERT INTO payment_estimates VALUES ('${estimateId}', '${companyId}', '${inv.a}');
    INSERT INTO crm_opportunities (company_id, owner_user_id, estimate_id, won_at)
      VALUES ('${companyId}', '${jana}', '${estimateId}', '2026-11-04');
    -- B: Petr's order, invoiced in November but paid in December.
    ${invoice(inv.b, "B", "2026-11-10", InvoiceStatus.PAID, 600, 100, { paidAt: "2026-12-02 09:00" })}
    -- C: Petr's order, invoiced in October, paid in November (net 2,000).
    ${invoice(inv.c, "C", "2026-10-20", InvoiceStatus.PAID, 2400, 400, { paidAt: "2026-11-03 09:00" })}
    INSERT INTO sales_orders VALUES ('${orderB}', '${companyId}', null, '${petr}'), ('${orderC}', '${companyId}', null, '${petr}');
    INSERT INTO sales_order_invoices (order_id, invoice_id) VALUES ('${orderB}', '${inv.b}'), ('${orderC}', '${inv.c}');
    -- Credit note on A in November (net -250): reduces Jana.
    ${invoice(inv.cn, "CN-1", "2026-11-15", InvoiceStatus.OPEN, -300, -50, { originalInvoiceId: inv.a })}
    -- D: nobody sold it; E void and F draft never count.
    ${invoice(inv.d, "D", "2026-11-20", InvoiceStatus.OPEN, 480, 80)}
    ${invoice(inv.e, "E", "2026-11-21", InvoiceStatus.VOID, 999, 0)}
    ${invoice(inv.f, "F", "2026-11-22", InvoiceStatus.DRAFT, 999, 0)}
  `);
  await applyTestMigrations(
    pg,
    "20261211163741_commission_plans_nonprofit_settings",
  );
});

afterAll(async () => {
  await pg.close();
});

describe("commission plans", () => {
  it("lets only company admins set plans, for members only", async () => {
    const { CommissionPlanRepository } = await import("./plan/repository");
    const asMember = await CommissionPlanRepository.save(
      {
        companyId,
        action: PlanAction.SAVE,
        ratePercent: 50,
        basis: CommissionBasis.INVOICED,
      },
      jana,
      logger,
      defaultLocale,
    );
    expect(asMember.success).toBe(false);
    if (!asMember.success) {
      expect(asMember.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }
    const foreign = await CommissionPlanRepository.save(
      {
        companyId,
        salespersonUserId: outsider,
        action: PlanAction.SAVE,
        ratePercent: 5,
        basis: CommissionBasis.INVOICED,
      },
      admin,
      logger,
      defaultLocale,
    );
    expect(foreign.success).toBe(false);

    const janaPlan = await CommissionPlanRepository.save(
      {
        companyId,
        salespersonUserId: jana,
        action: PlanAction.SAVE,
        ratePercent: 10,
        basis: CommissionBasis.INVOICED,
      },
      admin,
      logger,
      defaultLocale,
    );
    expect(janaPlan.success).toBe(true);
    // Saving the default twice keeps one row (NULLS NOT DISTINCT).
    for (const rate of [4, 5]) {
      await CommissionPlanRepository.save(
        {
          companyId,
          action: PlanAction.SAVE,
          ratePercent: rate,
          basis: CommissionBasis.PAID,
        },
        admin,
        logger,
        defaultLocale,
      );
    }
    const temp = await CommissionPlanRepository.save(
      {
        companyId,
        salespersonUserId: petr,
        action: PlanAction.SAVE,
        ratePercent: 30,
        basis: CommissionBasis.INVOICED,
      },
      admin,
      logger,
      defaultLocale,
    );
    expect(temp.success && temp.data.plans).toHaveLength(3);
    const removed = await CommissionPlanRepository.save(
      {
        companyId,
        salespersonUserId: petr,
        action: PlanAction.REMOVE,
        basis: CommissionBasis.INVOICED,
      },
      admin,
      logger,
      defaultLocale,
    );
    expect(removed.success).toBe(true);
    if (removed.success) {
      expect(
        removed.data.plans.map((p) => [
          p.salespersonName,
          p.ratePercent,
          p.basis,
        ]),
      ).toEqual([
        ["Jana", 10, CommissionBasis.INVOICED],
        [null, 5, CommissionBasis.PAID],
      ]);
    }
  });
});

describe("commission report", () => {
  it("gives dashboards the same totals, without sales nobody made", async () => {
    const { readCommission } = await import("../figures/commission");
    const { scopedTranslation } = await import("../figures/i18n");
    const figures = await readCommission(
      {
        companyId,
        currency: "EUR",
        range: { from: new Date("2026-11-01"), to: new Date("2026-12-01") },
        locale: defaultLocale,
        t: scopedTranslation.scopedT(defaultLocale).t,
      },
      admin,
      logger,
    );
    if (!figures.success) {
      expect.unreachable(figures.message);
    }
    const { commission, commissionByPerson } = figures.data;
    expect(commission).toMatchObject({
      unit: { currency: "EUR" },
      current: { value: 175 },
      link: { data: { companyId, from: "2026-11-01", to: "2026-11-30" } },
    });
    expect(commissionByPerson?.rows.map(({ cells }) => cells)).toEqual([
      { name: "Jana", base: 750, commission: 75, currency: "EUR" },
      { name: "Petr", base: 2000, commission: 100, currency: "EUR" },
    ]);
  });

  it("attributes, nets credit notes and applies each basis", async () => {
    const { CommissionReportRepository } = await import("./report/repository");
    const report = await CommissionReportRepository.calculate(
      { companyId, from: new Date("2026-11-01"), to: new Date("2026-11-30") },
      admin,
      logger,
      defaultLocale,
    );
    expect(report.success).toBe(true);
    if (!report.success) {
      return;
    }
    const { data } = report;
    expect(data.ownOnly).toBe(false);
    expect(
      data.salespeople.map((p) => ({
        name: p.salespersonName,
        base: p.commissionBase,
        invoiced: p.invoicedNet,
        credited: p.creditedNet,
        rate: p.ratePercent,
        isDefault: p.planIsDefault,
        commission: p.commission,
      })),
    ).toEqual([
      // Jana: A 1,000 minus credit note 250, at her own 10 %.
      {
        name: "Jana",
        base: 750,
        invoiced: 1000,
        credited: -250,
        rate: 10,
        isDefault: false,
        commission: 75,
      },
      // Petr: default 5 % on paid basis: only C (paid in November).
      {
        name: "Petr",
        base: 2000,
        invoiced: 2000,
        credited: 0,
        rate: 5,
        isDefault: true,
        commission: 100,
      },
      // D has no salesperson: shown, but earns nothing.
      {
        name: null,
        base: 400,
        invoiced: 400,
        credited: 0,
        rate: null,
        isDefault: false,
        commission: 0,
      },
    ]);
    expect(data.totalsByCurrency).toEqual([
      { currency: "EUR", base: 3150, commission: 175 },
    ]);
    expect(data.unattributedCount).toBe(1);
    const sources = Object.fromEntries(
      data.documents.map((d) => [d.invoiceNumber, d.source]),
    );
    expect(sources).toEqual({
      A: AttributionSource.OPPORTUNITY,
      "CN-1": AttributionSource.OPPORTUNITY,
      C: AttributionSource.SALES_ORDER,
      D: AttributionSource.NONE,
    });
  });

  it("shows a member only their own commission and refuses outsiders", async () => {
    const { CommissionReportRepository } = await import("./report/repository");
    const own = await CommissionReportRepository.calculate(
      { companyId, from: new Date("2026-11-01"), to: new Date("2026-11-30") },
      jana,
      logger,
      defaultLocale,
    );
    expect(own.success).toBe(true);
    if (own.success) {
      expect(own.data.ownOnly).toBe(true);
      expect(own.data.salespeople.map((p) => p.salespersonName)).toEqual([
        "Jana",
      ]);
      expect(own.data.documents).toHaveLength(2);
    }
    const refused = await CommissionReportRepository.calculate(
      { companyId },
      outsider,
      logger,
      defaultLocale,
    );
    expect(refused.success).toBe(false);
  });
});
