import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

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

const { SalesFiguresRepository } = await import("./repository");

async function read(
  figures: string[] | undefined,
  data: { companyId?: string; range?: { from: Date; to: Date } } = {},
): Promise<SalesFiguresResponseOutput> {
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
  const result = await SalesFiguresRepository.read(
    viewer,
    { companyId: other },
    logger,
    defaultLocale,
  );
  expect(result.success).toBe(false);
});
