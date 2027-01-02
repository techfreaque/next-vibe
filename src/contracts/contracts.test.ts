import { applyTestMigrations } from "next-vibe/tooling/testing/testing-suite/test-database";
/**
 * Contracts: lifecycle, milestones, document links, price checks against
 * invoices and bills, profitability and the daily expiry run, on isolated
 * PGlite with the real migration SQL for the contract tables.
 */

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  success,
} from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CompanyMemberRole } from "@/companies/enum";
import { CONTACT_PARTNERS_TEST_DDL } from "@/contacts/partner/contact-partners-ddl";
import { NotificationType } from "@/notifications/enum";
import { BillStatus, InvoiceStatus } from "@/payment/enum";

import {
  ContractAction,
  ContractKind,
  ContractStatus,
  ExpiryState,
  MilestoneAction,
  MilestoneStatus,
  PriceDeviation,
} from "./enum";
import { addMonths, comparePrices, expiryFacts, expiryStep } from "./shared/logic";

const pg = new PGlite();
const testDb = drizzle(pg);
mock.module("next-vibe/database", () => ({ db: testDb }));

// Milestone billing goes through the invoice create repository in the app;
// here it writes the draft row directly (the posting rules have their own tests).
let invoiceSeq = 100;
mock.module("@/payment/invoice/create/repository", () => ({
  InvoiceCreateRepository: {
    createInvoice: async (
      _userId: string,
      data: {
        companyId: string;
        partnerId?: string;
        currency?: string;
        lineItems: {
          description: string;
          quantity: number;
          unitPrice: number;
        }[];
      },
    ) => {
      const id = crypto.randomUUID();
      invoiceSeq += 1;
      const net = data.lineItems.reduce(
        (sum, line) => sum + line.quantity * line.unitPrice,
        0,
      );
      await pg.query(
        `insert into payment_invoices(id, company_id, partner_id, invoice_number, invoice_date, status, currency, amount)
         values ($1, $2, $3, $4, current_date, $5, $6, $7)`,
        [
          id,
          data.companyId,
          data.partnerId ?? null,
          `INV-${invoiceSeq}`,
          InvoiceStatus.DRAFT,
          data.currency ?? "EUR",
          net,
        ],
      );
      return success({ invoice: { id } });
    },
  },
}));
mock.module("@/projects/project/[projectId]/invoice/repository", () => ({
  defaultTaxRate: async () => 20,
}));

const company = crypto.randomUUID();
const otherCompany = crypto.randomUUID();
const owner = crypto.randomUUID();
const member = crypto.randomUUID();
const viewer = crypto.randomUUID();
const customer = crypto.randomUUID();
const otherCustomer = crypto.randomUUID();
const supplier = crypto.randomUUID();
const product = crypto.randomUUID();
const logger = createEndpointLogger(false, defaultLocale);
const locale = defaultLocale;

function day(offset: number): string {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

beforeAll(async () => {
  await pg.exec(`
    create table users(id uuid primary key, private_name text, locale text default 'en-GLOBAL');
    create table companies(id uuid primary key, is_active boolean, currency text, country text);
    create table company_members(id uuid default gen_random_uuid(), company_id uuid, user_id uuid, role text, is_active boolean, invited_by_user_id uuid, joined_at timestamp, created_at timestamp, updated_at timestamp);
    ${CONTACT_PARTNERS_TEST_DDL}
    create table projects(id uuid primary key, company_id uuid, name text);
    create table journal_entry_lines(journal_entry_id uuid, exchange_rate numeric);
    create table payment_invoices(id uuid primary key default gen_random_uuid(), company_id uuid, partner_id uuid, invoice_number text, invoice_date date, status text, currency text, amount numeric(10,2) not null default 0, metadata jsonb, journal_entry_id uuid);
    create table payment_invoice_lines(id uuid primary key default gen_random_uuid(), invoice_id uuid, description text, product_id uuid, quantity numeric, unit_price numeric, tax_amount numeric default 0, line_total numeric);
    create table payment_bills(id uuid primary key default gen_random_uuid(), company_id uuid, vendor_id uuid, bill_number text, bill_date timestamp not null, status text, currency text, subtotal numeric default 0, total numeric default 0, journal_entry_id uuid);
    create table payment_bill_lines(id uuid primary key default gen_random_uuid(), bill_id uuid, description text, product_id uuid, quantity numeric, unit_price numeric);
    create table notifications(id uuid primary key default gen_random_uuid(), user_id uuid not null, type text not null, title text not null, body text, link text, read boolean not null default false, dedupe_key text, metadata jsonb not null default '{}', created_at timestamp not null default now(), unique(user_id, dedupe_key));
    insert into users(id, private_name) values ('${owner}', 'Olga Owner'), ('${member}', 'Mark Member'), ('${viewer}', 'Vera Viewer');
    insert into companies values ('${company}', true, 'eur', 'SK'), ('${otherCompany}', true, 'EUR', 'SK');
    insert into company_members(company_id, user_id, role, is_active) values
      ('${company}', '${owner}', '${CompanyMemberRole.OWNER}', true),
      ('${company}', '${member}', '${CompanyMemberRole.MEMBER}', true),
      ('${company}', '${viewer}', '${CompanyMemberRole.VIEWER}', true);
    insert into contact_partners(id, company_id, name, is_active, is_customer, is_vendor) values
      ('${customer}', '${company}', 'Retail Ltd', true, true, false),
      ('${otherCustomer}', '${company}', 'Other Ltd', true, true, false),
      ('${supplier}', '${company}', 'Supply Co', true, false, true);
  `);
  await applyTestMigrations(pg, "20261211171628_contracts", "20261230023135_jittery_hellion");
});
afterAll(() => pg.close());

describe("contract rules", () => {
  test("notice deadline, reminder window and states", () => {
    const base = {
      status: ContractStatus.ACTIVE,
      endDate: "2027-03-31",
      noticeDays: 31,
      reminderDays: 30,
    };
    expect(expiryFacts(base, "2027-01-01")).toMatchObject({
      state: ExpiryState.RUNNING,
      noticeDeadline: "2027-02-28",
      remindFrom: "2027-01-29",
    });
    expect(expiryFacts(base, "2027-02-10").state).toBe(ExpiryState.ACT_NOW);
    expect(expiryFacts(base, "2027-03-05").state).toBe(
      ExpiryState.NOTICE_PASSED,
    );
    expect(expiryFacts(base, "2027-04-01").state).toBe(ExpiryState.ENDED);
    expect(expiryFacts({ ...base, endDate: null }, "2027-01-01").state).toBe(
      ExpiryState.OPEN_ENDED,
    );
  });

  test("daily step: remind once per term, renew or expire after the end", () => {
    const contract = {
      status: ContractStatus.ACTIVE,
      endDate: "2027-03-31",
      noticeDays: 31,
      reminderDays: 30,
      autoRenew: false,
      renewalMonths: null,
      reminderSentFor: null,
    };
    expect(expiryStep(contract, "2027-01-01").kind).toBe("none");
    expect(expiryStep(contract, "2027-02-10")).toEqual({
      kind: "remind",
      daysToNotice: 18,
      daysToEnd: 49,
    });
    expect(
      expiryStep({ ...contract, reminderSentFor: "2027-03-31" }, "2027-02-10")
        .kind,
    ).toBe("none");
    expect(expiryStep(contract, "2027-04-01").kind).toBe("expire");
    expect(
      expiryStep(
        { ...contract, autoRenew: true, renewalMonths: 12 },
        "2027-04-01",
      ),
    ).toEqual({
      kind: "renew",
      newEndDate: "2028-03-31",
    });
    expect(addMonths("2027-01-31", 1)).toBe("2027-02-28");
    expect(addMonths("2028-01-31", 1)).toBe("2028-02-29");
  });

  test("price comparison by product, by text and within tolerance", () => {
    const agreed = [
      { productId: product, description: "Toner", unitPrice: 50 },
      { productId: null, description: "Support hour", unitPrice: 80 },
    ];
    const found = comparePrices(
      agreed,
      [
        {
          lineId: "a",
          productId: product,
          description: "Toner black",
          quantity: 10,
          unitPrice: 60,
        },
        {
          lineId: "b",
          productId: null,
          description: "  support HOUR ",
          quantity: 5,
          unitPrice: 80.5,
        },
        {
          lineId: "c",
          productId: null,
          description: "Support hour",
          quantity: 2,
          unitPrice: 70,
        },
        {
          lineId: "d",
          productId: crypto.randomUUID(),
          description: "Paper",
          quantity: 1,
          unitPrice: 5,
        },
        {
          lineId: "e",
          productId: null,
          description: "Shipping",
          quantity: 1,
          unitPrice: 9,
        },
      ],
      1,
    );
    expect(found.map((row) => [row.lineId, row.deviation, row.impact])).toEqual(
      [
        ["a", PriceDeviation.ABOVE, 100],
        ["c", PriceDeviation.BELOW, -20],
        ["d", PriceDeviation.NOT_IN_CONTRACT, 0],
      ],
    );
  });
});

describe("contracts on the database", () => {
  let customerContract = "";
  let supplierContract = "";
  let milestoneId = "";

  test("drafting needs a member role and a contact of the company", async () => {
    const { ContractCreateRepository } = await import("./create/repository");
    const input = {
      companyId: company,
      kind: ContractKind.CUSTOMER,
      partnerId: customer,
      title: "Support 2027",
      startDate: day(-60),
      endDate: day(40),
      noticeDays: 30,
      reminderDays: 30,
      autoRenew: false,
      priceTolerancePercent: 0,
      totalValue: 10000,
      monthlyAmount: 1234.56,
      prices: [{ description: "Support hour", unit: "h", unitPrice: 80 }],
      milestones: [{ title: "Setup", dueDate: day(-5), amount: 2000 }],
    };
    const denied = await ContractCreateRepository.create(
      input,
      viewer,
      logger,
      locale,
    );
    expect(denied.success).toBe(false);
    const foreign = await ContractCreateRepository.create(
      { ...input, companyId: otherCompany },
      member,
      logger,
      locale,
    );
    expect(foreign.success).toBe(false);
    const badDates = await ContractCreateRepository.create(
      { ...input, endDate: day(-90) },
      member,
      logger,
      locale,
    );
    expect(badDates.success).toBe(false);
    const created = await ContractCreateRepository.create(
      input,
      member,
      logger,
      locale,
    );
    expect(created.success).toBe(true);
    if (!created.success) {
      return;
    }
    expect(created.data.contractNumber).toMatch(/^CT-\d{4}-0001$/);
    expect(created.data.statusOut).toBe(ContractStatus.DRAFT);
    expect(created.data.monthlyAmountOut).toBe("1234.56");
    expect(created.data.currencyOut).toBe("EUR");
    expect(created.data.noticeDeadline).toBe(day(10));
    customerContract = created.data.contractId;

    const supplierCreated = await ContractCreateRepository.create(
      {
        ...input,
        kind: ContractKind.VENDOR,
        partnerId: supplier,
        title: "Toner supply",
        endDate: day(-1),
        autoRenew: true,
        renewalMonths: 12,
        priceTolerancePercent: 2,
        prices: [{ description: "Toner", unitPrice: 50, productId: product }],
        milestones: [],
      },
      owner,
      logger,
      locale,
    );
    expect(supplierCreated.success).toBe(true);
    if (supplierCreated.success) {
      expect(supplierCreated.data.contractNumber).toMatch(/-0002$/);
      supplierContract = supplierCreated.data.contractId;
    }
  });

  test("searches contract titles and numbers within the chosen company and kind", async () => {
    const { ContractsRepository } = await import("./list/repository");
    const number = await ContractsRepository.list(
      { companyId: company, search: "0002" },
      member,
      logger,
      locale,
    );
    expect(number.success && number.data.contracts.map(({ id }) => id)).toEqual(
      [supplierContract],
    );
    const title = await ContractsRepository.list(
      { companyId: company, search: "support", kind: ContractKind.CUSTOMER },
      member,
      logger,
      locale,
    );
    expect(title.success && title.data.contracts.map(({ id }) => id)).toEqual([
      customerContract,
    ]);
    const otherKind = await ContractsRepository.list(
      { companyId: company, search: "support", kind: ContractKind.VENDOR },
      member,
      logger,
      locale,
    );
    expect(otherKind.success && otherKind.data.contracts).toEqual([]);
    expect(otherKind.success && otherKind.data.selectedCompanyId).toBe(company);
  });

  test("only owners and admins sign; a past end date cannot be signed", async () => {
    const { ContractStatusRepository } =
      await import("./[contractId]/status/repository");
    const byMember = await ContractStatusRepository.change(
      customerContract,
      { action: ContractAction.ACTIVATE },
      member,
      logger,
      locale,
    );
    expect(byMember.success).toBe(false);
    if (!byMember.success) {
      expect(byMember.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
    }
    const signed = await ContractStatusRepository.change(
      customerContract,
      { action: ContractAction.ACTIVATE },
      owner,
      logger,
      locale,
    );
    expect(signed.success && signed.data.status).toBe(ContractStatus.ACTIVE);
    const pastEnd = await ContractStatusRepository.change(
      supplierContract,
      { action: ContractAction.ACTIVATE },
      owner,
      logger,
      locale,
    );
    expect(pastEnd.success).toBe(false);
    // Signed directly in the table to test the expiry run on a lapsed term.
    await pg.query(`update contracts set status = $1 where id = $2`, [
      ContractStatus.ACTIVE,
      supplierContract,
    ]);
  });

  test("links: same customer only, never on two contracts", async () => {
    const own = crypto.randomUUID();
    const foreign = crypto.randomUUID();
    const unlinked = crypto.randomUUID();
    await pg.exec(`
      insert into payment_invoices(id, company_id, partner_id, invoice_number, invoice_date, status, currency, amount) values
        ('${own}', '${company}', '${customer}', 'INV-1', '${day(-10)}', '${InvoiceStatus.OPEN}', 'EUR', 840),
        ('${foreign}', '${company}', '${otherCustomer}', 'INV-2', '${day(-10)}', '${InvoiceStatus.OPEN}', 'EUR', 100),
        ('${unlinked}', '${company}', '${customer}', 'INV-3', '${day(-3)}', '${InvoiceStatus.DRAFT}', 'EUR', 140);
      insert into payment_invoice_lines(invoice_id, description, quantity, unit_price, tax_amount, line_total) values
        ('${own}', 'Support hour', 10, 70, 140, 840),
        ('${foreign}', 'Support hour', 1, 100, 0, 100),
        ('${unlinked}', 'Support hour', 2, 70, 0, 140);
      insert into payment_bills(company_id, vendor_id, bill_number, bill_date, status, currency, subtotal, total) values
        ('${company}', '${supplier}', 'FA-9', now() - interval '20 days', '${BillStatus.APPROVED}', 'EUR', 300, 360);
    `);
    const { ContractDocumentRepository } =
      await import("./[contractId]/documents/repository");
    const wrongPartner = await ContractDocumentRepository.link(
      customerContract,
      { invoiceId: foreign },
      member,
      logger,
      locale,
    );
    expect(wrongPartner.success).toBe(false);
    const linked = await ContractDocumentRepository.link(
      customerContract,
      { invoiceId: own },
      member,
      logger,
      locale,
    );
    expect(linked.success && linked.data.linked).toBe(1);
    const elsewhere = await ContractDocumentRepository.link(
      supplierContract,
      { invoiceId: own },
      owner,
      logger,
      locale,
    );
    expect(elsewhere.success).toBe(false);
    const [bill] = (
      await pg.query<{ id: string }>(
        `select id from payment_bills where bill_number = 'FA-9'`,
      )
    ).rows;
    const cost = await ContractDocumentRepository.link(
      customerContract,
      { billId: bill?.id },
      member,
      logger,
      locale,
    );
    expect(cost.success && cost.data.linked).toBe(2);
  });

  test("price check flags billed-below lines, linked or inside the term", async () => {
    const { PriceCheckRepository } = await import("./price-check/repository");
    const result = await PriceCheckRepository.check(
      { companyId: company },
      member,
      logger,
      locale,
    );
    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }
    const rows = result.data.differences.filter(
      (row) => row.contractId === customerContract,
    );
    expect(
      rows.map((row) => [row.documentNumber, row.linked, row.impact]),
    ).toEqual([
      ["INV-1", true, -100],
      ["INV-3", false, -20],
    ]);
    expect(result.data.underbilled).toBe(120);
  });

  test("price figures inherit report dates and authorize a block's own period", async () => {
    const { ContractFiguresRepository } = await import("./figures/repository");
    const date = new Date(`${day(-10)}T00:00:00.000Z`);
    const range = {
      from: date,
      to: new Date(`${day(-9)}T00:00:00.000Z`),
    };
    const request = {
      companyId: company,
      figures: ["priceCheckUnderbilled", "priceCheckDifferences"],
      range,
    };
    const read = await ContractFiguresRepository.read(request, member, logger, locale);
    expect(read.success && read.data.priceCheckUnderbilled?.current.value).toBe(100);
    expect(read.success && read.data.priceCheckDifferences?.rows).toMatchObject([
      { link: { tool: "contract", urlPathParams: { contractId: customerContract } }, cells: { impact: -100, currency: "EUR" } },
    ]);

    const inherited = await ContractFiguresRepository.read(
      { ...request, priceCheckReportDates: true, priceCheckFrom: day(-3), priceCheckTo: day(-3) },
      member,
      logger,
      locale,
    );
    expect(inherited.success && inherited.data.priceCheckUnderbilled?.current.value).toBe(20);

    const denied = await ContractFiguresRepository.read(request, viewer, logger, locale);
    expect(denied.success).toBe(false);
  });

  test("price differences become audit findings, one per line", async () => {
    const { contractPriceFindings } = await import("./shared/audit");
    const findings = await contractPriceFindings({
      companyId: company,
      periodFrom: day(-365),
      periodTo: day(0),
    });
    const own = findings.filter((row) =>
      row.evidence.contractNumber?.endsWith("-0001"),
    );
    expect(
      own.map((row) => [row.entityType, row.severity, row.evidence.subKinds]),
    ).toEqual([
      ["CUSTOMER_INVOICE", "MEDIUM", ["CONTRACT_PRICE_BELOW"]],
      ["CUSTOMER_INVOICE", "MEDIUM", ["CONTRACT_PRICE_BELOW"]],
    ]);
    expect(own[0]?.evidence).toMatchObject({
      agreedPrice: 80,
      billedPrice: 70,
      amount: -100,
    });
    expect(new Set(own.map((row) => row.fingerprint)).size).toBe(2);
  });

  test("profitability counts earned invoices and linked bills", async () => {
    const { ContractDetailRepository } =
      await import("./[contractId]/repository");
    const detail = await ContractDetailRepository.get(
      customerContract,
      viewer,
      logger,
      locale,
    );
    expect(detail.success).toBe(true);
    if (!detail.success) {
      return;
    }
    // Net of the open invoice (840 - 140 VAT); the draft INV-3 is not linked.
    expect(detail.data.profitability).toMatchObject({
      currency: "EUR",
      revenue: 700,
      billCost: 300,
      totalCost: 300,
      margin: 400,
      remainingValue: 9300,
    });
    expect(detail.data.priceIssues).toHaveLength(2);
    expect(detail.data.revisions.map((row) => row.event)).toEqual([
      "Signed and activated",
      "Contract drafted",
    ]);
    milestoneId = detail.data.milestones[0]?.id ?? "";
    expect(detail.data.milestones[0]?.overdue).toBe(true);

    const other = await ContractDetailRepository.get(
      customerContract,
      crypto.randomUUID(),
      logger,
      locale,
    );
    expect(!other.success && other.errorType).toBe(
      ErrorResponseTypes.NOT_FOUND,
    );
  });

  test("profitability periods separate dated revenue and cost from remaining value", async () => {
    const { ContractFiguresRepository } = await import("./figures/repository");
    const request = {
      companyId: company,
      profitabilityKind: ContractKind.CUSTOMER,
      figures: ["profitabilityRevenue", "profitabilityCost", "profitabilityMargin", "profitabilityContracts"],
      range: {
        from: new Date(`${day(-10)}T00:00:00.000Z`),
        to: new Date(`${day(-9)}T00:00:00.000Z`),
      },
    };
    const dated = await ContractFiguresRepository.read(request, owner, logger, locale);
    expect(dated.success && dated.data.profitabilityRevenue?.current.value).toBe(700);
    expect(dated.success && dated.data.profitabilityCost?.current.value).toBe(0);
    expect(dated.success && dated.data.profitabilityMargin?.current.value).toBe(700);
    expect(dated.success && dated.data.profitabilityContracts?.rows.find((row) => row.key === customerContract)?.cells.remaining).toBe(9300);

    const lifetime = await ContractFiguresRepository.read(
      { ...request, profitabilityAllTime: true },
      owner,
      logger,
      locale,
    );
    expect(lifetime.success && lifetime.data.profitabilityCost?.current.value).toBe(300);
    expect(lifetime.success && lifetime.data.profitabilityMargin?.current.value).toBe(400);

    const denied = await ContractFiguresRepository.read(request, member, logger, locale);
    expect(denied.success).toBe(false);
    const mixed = await ContractFiguresRepository.read(
      { ...request, figures: ["profitabilityRevenue", "priceCheckUnderbilled"] },
      member,
      logger,
      locale,
    );
    expect(mixed.success && mixed.data.profitabilityRevenue).toBeUndefined();
    expect(mixed.success && mixed.data.priceCheckUnderbilled?.current.value).toBe(100);
  });

  test("changing signed terms needs the owner and creates a new version", async () => {
    const { ContractTermsRepository } =
      await import("./[contractId]/terms/repository");
    const byMember = await ContractTermsRepository.change(
      customerContract,
      { prices: [{ description: "Support hour", unitPrice: 70 }] },
      member,
      logger,
      locale,
    );
    expect(byMember.success).toBe(false);
    const changed = await ContractTermsRepository.change(
      customerContract,
      {
        prices: [{ description: "Support hour", unitPrice: 70 }],
        note: "Agreed discount",
        monthlyAmount: null,
      },
      owner,
      logger,
      locale,
    );
    expect(changed.success && changed.data.version).toBe(2);
    const { rows } = await pg.query<{
      snapshot: { monthlyAmount: string; prices: { unitPrice: string }[] };
    }>(
      `select snapshot from contract_revisions where contract_id = $1 and event = 'revisions.termsChanged'`,
      [customerContract],
    );
    expect(rows[0]?.snapshot.prices[0]?.unitPrice).toBe("80.0000");
    expect(rows[0]?.snapshot.monthlyAmount).toBe("1234.56");
    const { rows: updated } = await pg.query<{ monthly_amount: string | null }>(
      "select monthly_amount from contracts where id = $1",
      [customerContract],
    );
    expect(updated[0]?.monthly_amount).toBeNull();
    const { PriceCheckRepository } = await import("./price-check/repository");
    const after = await PriceCheckRepository.check(
      { companyId: company, kind: ContractKind.CUSTOMER },
      member,
      logger,
      locale,
    );
    expect(after.success && after.data.differences).toHaveLength(0);
  });

  test("milestones: done, billed once, supplier side refused", async () => {
    const { MilestoneActionRepository } =
      await import("./[contractId]/milestones/[milestoneId]/repository");
    const done = await MilestoneActionRepository.act(
      customerContract,
      milestoneId,
      { action: MilestoneAction.COMPLETE },
      member,
      logger,
      locale,
    );
    expect(done.success && done.data.status).toBe(MilestoneStatus.DONE);
    const billed = await MilestoneActionRepository.act(
      customerContract,
      milestoneId,
      { action: MilestoneAction.INVOICE },
      member,
      logger,
      locale,
    );
    expect(billed.success && billed.data.status).toBe(MilestoneStatus.INVOICED);
    expect(billed.success && billed.data.invoiceNumber).toMatch(/^INV-1\d\d$/);
    const again = await MilestoneActionRepository.act(
      customerContract,
      milestoneId,
      { action: MilestoneAction.INVOICE },
      member,
      logger,
      locale,
    );
    expect(!again.success && again.errorType).toBe(ErrorResponseTypes.CONFLICT);
    const { rows } = await pg.query<{ total: number }>(
      `select count(*)::int as total from contract_documents where contract_id = $1`,
      [customerContract],
    );
    expect(rows[0]?.total).toBe(3);

    const { MilestoneAddRepository } =
      await import("./[contractId]/milestones/add/repository");
    const added = await MilestoneAddRepository.add(
      supplierContract,
      { title: "Delivery", amount: 500 },
      owner,
      logger,
      locale,
    );
    expect(added.success).toBe(true);
    if (added.success) {
      const refused = await MilestoneActionRepository.act(
        supplierContract,
        added.data.milestoneId,
        { action: MilestoneAction.INVOICE },
        owner,
        logger,
        locale,
      );
      expect(refused.success).toBe(false);
    }
  });

  test("expiry run: reminders once, auto-renewal, expiry, dry run", async () => {
    const { ContractExpiryRepository } = await import("./expiry/repository");
    const dry = await ContractExpiryRepository.run(
      { dryRun: true, companyId: company },
      logger,
      locale,
    );
    expect(dry.success).toBe(true);
    if (dry.success) {
      expect(dry.data.reminded).toBe(1);
      expect(dry.data.renewed).toBe(1);
      expect(dry.data.notifications).toBe(0);
    }
    const first = await ContractExpiryRepository.run(
      { dryRun: false, companyId: company },
      logger,
      locale,
    );
    expect(first.success).toBe(true);
    if (first.success) {
      // Owner and the contract owner (member) are reminded.
      expect(first.data.notifications).toBe(2);
      expect(
        first.data.steps.find((step) => step.outcome === "renew")?.endDate,
      ).toBe(addMonths(day(-1), 12));
    }
    const { rows: notes } = await pg.query<{ type: string; title: string }>(
      `select type, title from notifications order by title`,
    );
    expect(notes.map((row) => row.type)).toEqual([
      NotificationType.CONTRACT_NOTICE,
      NotificationType.CONTRACT_NOTICE,
    ]);
    expect(notes[0]?.title).toContain("Support 2027");
    const second = await ContractExpiryRepository.run(
      { dryRun: false, companyId: company },
      logger,
      locale,
    );
    expect(second.success && second.data.notifications).toBe(0);
    expect(second.success && second.data.renewed).toBe(0);

    // Past its end without renewal: expires.
    const expired = await ContractExpiryRepository.run(
      { dryRun: false, companyId: company, asOf: day(41) },
      logger,
      locale,
    );
    expect(expired.success && expired.data.expired).toBe(1);
    const { rows } = await pg.query<{ status: string }>(
      `select status from contracts where id = $1`,
      [customerContract],
    );
    expect(rows[0]?.status).toBe(ContractStatus.EXPIRED);
  });

  test("a terminated contract ends on the day somebody chose", async () => {
    const { ContractStatusRepository } =
      await import("./[contractId]/status/repository");
    await pg.query(`update contracts set status = $1 where id = $2`, [
      ContractStatus.ACTIVE,
      customerContract,
    ]);
    const ended = await ContractStatusRepository.change(
      customerContract,
      {
        action: ContractAction.TERMINATE,
        effectiveDate: "2026-11-30",
        note: "Moved out",
      },
      owner,
      logger,
      locale,
    );
    expect(ended).toMatchObject({
      success: true,
      data: { status: ContractStatus.TERMINATED, endDate: "2026-11-30" },
    });
  });
});
