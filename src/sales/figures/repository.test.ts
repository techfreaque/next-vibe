import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { JournalEntryStatus, JournalSourceType } from "@/chart-of-accounts/enum";
import { CompanyMemberRole } from "@/companies/enum";
import { OpportunityStatus } from "@/crm/enum";
import { EstimateStatus, InvoiceStatus } from "@/payment/enum";

import { SalesInvoiceStatus, SalesOrderStatus } from "../enum";
import type { SalesFiguresResponseOutput } from "./definition";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));
const company = crypto.randomUUID();
const other = crypto.randomUUID();
const viewer = crypto.randomUUID();
const partner = crypto.randomUUID();
const stage = crypto.randomUUID();
const otherStage = crypto.randomUUID();
const logger = createEndpointLogger(false, defaultLocale);

const S = SalesOrderStatus;
const I = SalesInvoiceStatus;
const E = EstimateStatus;

beforeAll(async () => {
  await pg.exec(`
    create table companies(id uuid primary key,is_active boolean,name text,currency text);
    create table company_members(id uuid,company_id uuid,user_id uuid,role text,is_active boolean,invited_by_user_id uuid,joined_at timestamp,created_at timestamp,updated_at timestamp);
    create table contact_partners(id uuid,company_id uuid,name text);
    create table sales_orders(id uuid default gen_random_uuid(),company_id uuid,partner_id uuid,order_number text,status text,invoice_status text,currency text,total numeric,confirmed_at timestamp,order_date timestamp not null,created_at timestamp default now());
    create table crm_stages(id uuid primary key,company_id uuid,name text,name_key text);
    create table crm_opportunities(id uuid primary key default gen_random_uuid(),company_id uuid,title text,partner_id uuid,company_name text,contact_name text,stage_id uuid,currency text,expected_revenue numeric,estimate_id uuid,expected_close_date date,status text,created_at timestamp default now());
    create table payment_estimates(id uuid default gen_random_uuid(),company_id uuid,partner_id uuid,estimate_number text,status text,customer_name text,currency text,total numeric,created_at timestamp default now());
    create table users(id uuid primary key,email text,private_name text,public_name text);
    alter table contact_partners add column user_id uuid;
    create table payment_invoices(id uuid primary key default gen_random_uuid(),company_id uuid,user_id uuid,partner_id uuid,invoice_number text,invoice_date date,amount numeric,currency text,status text,metadata jsonb);
    create table payment_transactions(id uuid primary key,user_id uuid,status text,created_at timestamp default now());
    create table payment_accounting_evidence(id uuid primary key,provider text,merchant_id text,source_kind text,external_id text);
    create table payment_accounting_postings(id uuid primary key default gen_random_uuid(),company_id uuid,transaction_id uuid,invoice_id uuid,provider text,merchant_id text,source_kind text,external_id text,currency text,gross_minor bigint,source_date timestamp);
    create table pos_terminals(id uuid primary key,company_id uuid);
    create table pos_sessions(id uuid primary key,terminal_id uuid);
    create table pos_orders(id uuid primary key,session_id uuid,customer_id uuid,status text,order_number text,currency text,total numeric,created_at timestamp);
    create table pos_refunds(id uuid primary key default gen_random_uuid(),order_id uuid,refund_number text,currency text,total numeric,created_at timestamp);
    alter table payment_invoices add column journal_entry_id uuid;
    alter table pos_orders add column journal_entry_id uuid;
    alter table pos_refunds add column journal_entry_id uuid;
    create table journal_entries(id uuid primary key, company_id uuid, source_id uuid, source_type text, status text, date timestamp, reversal_of_id uuid);
    create table payment_invoice_lines(invoice_id uuid, product_id uuid, line_total numeric, tax_amount numeric, quantity numeric default 1);
    create table pos_order_items(id uuid primary key, order_id uuid, product_id uuid, line_total numeric, tax_amount numeric, quantity numeric default 1);
    create table pos_refund_lines(refund_id uuid, order_item_id uuid, line_total numeric, tax_amount numeric, quantity numeric default 1);
    create table warehouses(id uuid primary key, company_id uuid);
    create table stock_movements(source_id uuid, source_type text, type text, warehouse_id uuid, product_id uuid, quantity numeric, unit_cost numeric);
    create table catalog_products(id uuid primary key, company_id uuid, name text, currency text, purchase_price numeric);
    insert into payment_invoices(company_id,partner_id,invoice_number,invoice_date,amount,currency,status,metadata) values
      ('${company}','${partner}','INV-1',current_date,150,'EUR','${InvoiceStatus.PAID}','{}'),
      ('${company}','${partner}','INV-2',(date_trunc('year',now()) - interval '1 day')::date,40,'EUR','${InvoiceStatus.PAID}','{}'),
      ('${other}','${partner}','INV-1',current_date,9000,'EUR','${InvoiceStatus.PAID}','{}');
    insert into companies values ('${company}',true,'Mill','PLN'),('${other}',true,'Other','EUR');
    insert into company_members(company_id,user_id,role,is_active) values ('${company}','${viewer}','${CompanyMemberRole.VIEWER}',true);
    insert into contact_partners values ('${partner}','${company}','Linden');
    insert into sales_orders(company_id,partner_id,order_number,status,invoice_status,currency,total,confirmed_at,order_date,created_at) values
      ('${company}','${partner}','SO-1','${S.CONFIRMED}','${I.TO_INVOICE}','EUR',100,now(),now() - interval '60 days',now() - interval '1 hour'),
      ('${company}','${partner}','SO-2','${S.DELIVERED}','${I.INVOICED}','EUR',50,now(),now() - interval '2 hours',now() - interval '2 hours'),
      ('${company}','${partner}','SO-3','${S.DRAFT}','${I.NOTHING}','EUR',999,null,'2026-11-03T00:00:00Z',now() - interval '3 hours'),
      ('${company}','${partner}','SO-4','${S.CANCELLED}','${I.TO_INVOICE}','EUR',10,now(),now() - interval '4 hours',now() - interval '4 hours'),
      ('${company}','${partner}','SO-5','${S.PARTIALLY_DELIVERED}','${I.PARTIALLY_INVOICED}','USD',70,date_trunc('month',now()) - interval '1 day',now() - interval '40 days',now() - interval '40 days'),
      ('${other}','${partner}','SO-X','${S.CONFIRMED}','${I.TO_INVOICE}','EUR',9000,now(),now(),now());
    insert into crm_stages values ('${stage}','${company}','First talk',null),('${otherStage}','${other}','First talk',null);
    insert into crm_opportunities(company_id,title,partner_id,stage_id,currency,expected_revenue,expected_close_date,status) values
      ('${company}','Later request','${partner}','${stage}','EUR',300,'2027-02-01','${OpportunityStatus.OPEN}'),
      ('${company}','Next request','${partner}','${stage}','EUR',null,'2027-01-05','${OpportunityStatus.OPEN}'),
      ('${company}','Won request','${partner}','${stage}','EUR',400,'2027-01-01','${OpportunityStatus.WON}'),
      ('${other}','Foreign request',null,'${otherStage}','EUR',500,'2027-01-01','${OpportunityStatus.OPEN}');
    insert into payment_estimates(company_id,partner_id,estimate_number,status,customer_name,currency,total,created_at) values
      ('${company}',null,'EST-1','${E.DRAFT}','Walk-in','EUR',200,now() - interval '30 minutes'),
      ('${company}','${partner}','EST-2','${E.SENT}',null,'USD',30,now() - interval '5 hours'),
      ('${company}','${partner}','EST-3','${E.ACCEPTED}',null,'EUR',500,now() - interval '50 days'),
      ('${other}',null,'EST-X','${E.SENT}','Other','EUR',1000,now());
  `);
});
afterAll(() => pg.close());

const salesFiguresModule = import("./repository");

async function read(
  figures: string[] | undefined,
  data: { companyId?: string; range?: { from: Date; to: Date } } = {},
): Promise<SalesFiguresResponseOutput> {
  const { SalesFiguresRepository } = await salesFiguresModule;
  const result = await SalesFiguresRepository.read(
    viewer,
    { figures, ...data },
    logger,
    defaultLocale,
  );
  expect(result.success).toBe(true);
  return result.success ? result.data : {};
}

const numbers = (
  records: SalesFiguresResponseOutput["latestDocuments"],
): string[] =>
  (records?.rows ?? []).map((row) => String(row.cells["number"]));

test("counts and money stay within the member's company", async () => {
  const figures = await read(undefined);
  expect(figures.openQuotes?.current.value).toBe(2);
  expect(figures.ordersToShip?.current.value).toBe(2);
  expect(figures.ordersToInvoice?.current.value).toBe(2);
  expect(figures.confirmedOrders?.current.value).toBe(2);
  // Two currencies are never added up.
  expect(figures.quotedAmount).toMatchObject({
    current: { value: 200 },
    unit: { currency: "EUR" },
    more: [{ value: 30, unit: { currency: "USD" } }],
  });
  expect(figures.soldAmount?.current.value).toBe(150);
});

test("sales by month hold the count and the total of the asked period", async () => {
  const year = new Date().getUTCFullYear();
  const { salesByMonth } = await read(["salesByMonth"], {
    range: {
      from: new Date(Date.UTC(year, 0, 1)),
      to: new Date(Date.UTC(year + 1, 0, 1)),
    },
  });
  // Last year's invoice stays out of this year's months.
  const at = `${new Date().toISOString().slice(0, 7)}-01T00:00:00.000Z`;
  expect(salesByMonth?.lines).toMatchObject([
    { key: "count", points: [{ at, value: 1 }] },
    { key: "EUR", points: [{ at, value: 150 }] },
  ]);
});

test("lists show the oldest work first and the newest documents first", async () => {
  const figures = await read(undefined);
  expect(numbers(figures.latestDocuments)).toEqual([
    "EST-1",
    "SO-1",
    "SO-2",
    "SO-3",
    "SO-4",
    "EST-2",
    "SO-5",
    "EST-3",
  ]);
  expect(figures.latestDocuments?.rows[0]?.cells["customer"]).toBe("Walk-in");
  expect(figures.latestDocuments?.rows[1]?.cells["customer"]).toBe("Linden");
  // SO-1 was entered after SO-5 but ordered earlier, so its creation date must
  // not decide.
  expect(numbers(figures.orderToInvoiceList)).toEqual(["SO-1", "SO-5"]);
  expect(numbers(figures.draftOrderList)).toEqual(["SO-3"]);
  expect(figures.requestList).toMatchObject({
    filteredTotal: 2,
    rows: [
      { cells: { title: "Next request", stage: "First talk", total: null } },
      { cells: { title: "Later request", stage: "First talk", total: 300 } },
    ],
  });
});

test("a viewer gets no invoice button", async () => {
  const { orderToInvoiceList } = await read(["orderToInvoiceList"]);
  expect(orderToInvoiceList?.rows.every((row) => !row.actions)).toBe(true);
});

test("only the figures asked for are read", async () => {
  const figures = await read(["openQuotes"]);
  expect(figures.openQuotes).toBeDefined();
  expect(figures.latestDocuments).toBeUndefined();
  expect(figures.salesByMonth).toBeUndefined();
});

test("another company is refused", async () => {
  const { SalesFiguresRepository } = await salesFiguresModule;
  const result = await SalesFiguresRepository.read(
    viewer,
    { companyId: other },
    logger,
    defaultLocale,
  );
  expect(result.success).toBe(false);
});

test("product revenue ranks by currency and follows posted sales and credits", async () => {
  const notebook = crypto.randomUUID();
  const pencil = crypto.randomUUID();
  const foreignProduct = crypto.randomUUID();
  const order = crypto.randomUUID();
  const tillLine = crypto.randomUUID();
  const tillPosting = crypto.randomUUID();
  const refund = crypto.randomUUID();
  const refundPosting = crypto.randomUUID();
  const posted = JournalEntryStatus.POSTED;
  const invoiceSource = JournalSourceType.AR_INVOICE;
  const tillSource = JournalSourceType.POS_ORDER;
  await pg.exec(`
    insert into catalog_products values
      ('${notebook}','${company}','Notebook','EUR'),
      ('${pencil}','${company}','Pencil','EUR'),
      ('${foreignProduct}','${other}','Foreign','EUR');
    insert into pos_orders(id, currency, journal_entry_id)
      values ('${order}','EUR','${tillPosting}');
    insert into pos_order_items(id, order_id, product_id, line_total, tax_amount) values
      ('${tillLine}','${order}','${notebook}',120,20);
    insert into pos_refunds(id, order_id, currency, journal_entry_id)
      values ('${refund}','${order}','EUR','${refundPosting}');
    insert into pos_refund_lines(refund_id, order_item_id, line_total, tax_amount) values ('${refund}','${tillLine}',24,4);
    insert into journal_entries values
      ('${tillPosting}','${company}','${order}','${tillSource}','${posted}','2024-06-02',null),
      ('${refundPosting}','${company}','${order}','${tillSource}','${posted}','2024-06-03',null);
    with cases as (
      select gen_random_uuid() as invoice, gen_random_uuid() as entry, *
      from (values
        ('${notebook}'::uuid,'${company}'::uuid,'EUR',60,10,'2024-06-01'::timestamp,'${posted}'),
        ('${pencil}','${company}','EUR',48,8,'2024-06-01','${posted}'),
        ('${notebook}','${company}','EUR',-12,-2,'2024-06-02','${posted}'),
        ('${notebook}','${company}','USD',72,12,'2024-06-02','${posted}'),
        (null,'${company}','EUR',-6,-1,'2024-06-02','${posted}'),
        ('${notebook}','${company}','EUR',120,20,'2024-07-01','${posted}'),
        ('${notebook}','${company}','EUR',120,20,'2024-06-02','${JournalEntryStatus.DRAFT}'),
        ('${notebook}','${other}','EUR',120,20,'2024-06-02','${posted}'),
        ('${foreignProduct}','${company}','EUR',120,20,'2024-06-02','${posted}')
      ) as input(product, company_id, currency, gross, tax, posted_at, status)
    ), docs as (
      insert into payment_invoices(id, company_id, invoice_date, currency, amount, journal_entry_id)
        select invoice, company_id, '2024-05-01', currency, gross, entry from cases
    ), entries as (
      insert into journal_entries
        select entry, company_id, invoice, '${invoiceSource}', status, posted_at, null from cases
    )
    insert into payment_invoice_lines
      select invoice, product, gross, tax from cases;
    with duplicate as (
      insert into payment_invoices(company_id, invoice_date, currency, amount, journal_entry_id)
        values ('${company}', '2024-06-02', 'EUR', 120, '${tillPosting}') returning id
    )
    insert into payment_invoice_lines
      select id, '${notebook}', 120, 20 from duplicate;
  `);
  const range = {
    from: new Date("2024-06-01T00:00:00Z"),
    to: new Date("2024-07-01T00:00:00Z"),
  };
  const { productRevenue, productProfit } = await read(["productRevenue", "productProfit"], { range });
  expect(productProfit?.note).toContain("No product can be ranked yet.");
  expect(productRevenue?.range).toEqual({
    from: range.from.toISOString(),
    to: range.to.toISOString(),
  });
  expect(productRevenue?.rows.map(({ cells }) => ({
    product: cells.product,
    rank: cells.rank,
    currency: cells.currency,
    amount: Number(cells.amount),
  }))).toEqual([
    { product: "Notebook", rank: 1, currency: "EUR", amount: 120 },
    { product: "Pencil", rank: 2, currency: "EUR", amount: 40 },
    { product: "Credits without a product", rank: null, currency: "EUR", amount: -5 },
    { product: "Notebook", rank: 1, currency: "USD", amount: 60 },
  ]);
});

test("gross profit requires every product document to have a matched cost in the company's currency", async () => {
  const marker = crypto.randomUUID();
  const cashOrder = crypto.randomUUID();
  const orderPosting = crypto.randomUUID();
  const refund = crypto.randomUUID();
  const refundPosting = crypto.randomUUID();
  const orderItem = crypto.randomUUID();
  const missing = crypto.randomUUID();
  const partialOrder = crypto.randomUUID();
  const partialPosting = crypto.randomUUID();
  const foreignMoneyOrder = crypto.randomUUID();
  const foreignMoneyPosting = crypto.randomUUID();
  const warehouse = crypto.randomUUID();
  const posted = JournalEntryStatus.POSTED;
  const tillSource = JournalSourceType.POS_ORDER;
  await pg.exec(`
    insert into catalog_products values
      ('${marker}','${company}','Marker','PLN'),
      ('${missing}','${company}','Partly costed','PLN');
    insert into warehouses values ('${warehouse}','${company}');
    insert into pos_orders(id, currency, journal_entry_id) values
      ('${cashOrder}','PLN','${orderPosting}'),
      ('${partialOrder}','PLN','${partialPosting}'),
      ('${foreignMoneyOrder}','EUR','${foreignMoneyPosting}');
    insert into pos_order_items(id, order_id, product_id, line_total, tax_amount) values
      ('${orderItem}','${cashOrder}','${marker}',72,12),
      (gen_random_uuid(),'${cashOrder}','${marker}',48,8),
      (gen_random_uuid(),'${cashOrder}','${missing}',36,6),
      (gen_random_uuid(),'${partialOrder}','${missing}',36,6),
      (gen_random_uuid(),'${foreignMoneyOrder}','${marker}',60,10);
    insert into pos_refunds(id, order_id, currency, journal_entry_id)
      values ('${refund}','${cashOrder}','PLN','${refundPosting}');
    insert into pos_refund_lines(refund_id, order_item_id, line_total, tax_amount)
      values ('${refund}','${orderItem}',24,4);
    insert into journal_entries values
      ('${orderPosting}','${company}','${cashOrder}','${tillSource}','${posted}','2024-08-02',null),
      ('${refundPosting}','${company}','${cashOrder}','${tillSource}','${posted}','2024-08-03',null),
      ('${partialPosting}','${company}','${partialOrder}','${tillSource}','${posted}','2024-08-04',null),
      ('${foreignMoneyPosting}','${company}','${foreignMoneyOrder}','${tillSource}','${posted}','2024-08-04',null);
    insert into stock_movements values
      ('${cashOrder}','POS_ORDER','ISSUE','${warehouse}','${marker}',-2,25),
      ('${refund}','POS_REFUND','RETURN','${warehouse}','${marker}',1,25),
      ('${cashOrder}','POS_ORDER','ISSUE','${warehouse}','${missing}',-1,12),
      ('${partialOrder}','POS_ORDER','ISSUE','${warehouse}','${missing}',-1,null),
      ('${foreignMoneyOrder}','POS_ORDER','ISSUE','${warehouse}','${marker}',-1,25);
  `);
  const { productProfit, productRevenue } = await read(
    ["productProfit", "productRevenue"],
    { range: { from: new Date("2024-08-01"), to: new Date("2024-09-01") } },
  );
  expect(productProfit?.rows.map(({ cells }) => cells)).toMatchObject([
    { product: "Marker", currency: "PLN", sales: "80", grossProfit: "55.0000", knownCost: "25.0000", rank: 1, missing: 0 },
    { product: "Marker", currency: "EUR", sales: "50", grossProfit: null, knownCost: null, rank: null, missing: 1 },
    { product: "Partly costed", currency: "PLN", sales: "60", grossProfit: null, knownCost: "12.0000", rank: null, missing: 1 },
  ]);
  expect(productRevenue?.rows.map(({ cells }) => cells.amount)).toEqual(["50", "80", "60"]);

  await pg.query("update catalog_products set purchase_price = 4 where id = $1", [missing]);
  const estimated = await read(
    ["productProfit"],
    { range: { from: new Date("2024-08-01"), to: new Date("2024-09-01") } },
  );
  expect(estimated.productProfit?.rows.map(({ cells }) => cells)).toMatchObject([
    { product: "Marker", grossProfit: "55.0000", rank: 1, basis: "Recorded costs" },
    { product: "Partly costed", grossProfit: "44.0000", rank: 2, basis: "Estimated", missing: 0 },
    { product: "Marker", currency: "EUR", grossProfit: null, rank: null, basis: "Sale in a different currency" },
  ]);
  expect(estimated.productProfit?.rows.every(({ actions }) => !actions)).toBe(true);
});
