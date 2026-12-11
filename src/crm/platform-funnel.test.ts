import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";

import { InvoiceStatus, PaymentStatus } from "@/payment/enum";

import { platformFunnel } from "./platform-funnel";

const pg = new PGlite();
const reader = drizzle(pg);
const seller = crypto.randomUUID();
const shop = crypto.randomUUID();
const returning = crypto.randomUUID();
const fresh = crypto.randomUUID();
const waiting = crypto.randomUUID();
const quitter = crypto.randomUUID();
const S = PaymentStatus;

beforeAll(async () => {
  await pg.exec(`
    create table payment_accounting_offers(id uuid primary key default gen_random_uuid(),company_id uuid,active boolean);
    create table payment_transactions(id uuid primary key default gen_random_uuid(),user_id uuid,status text,created_at timestamp);
    create table users(id uuid primary key,email text,private_name text,public_name text);
    create table contact_partners(id uuid primary key,company_id uuid,name text);
    create table payment_invoices(id uuid primary key default gen_random_uuid(),company_id uuid,user_id uuid,partner_id uuid,invoice_number text,invoice_date date,amount numeric,currency text,status text,metadata jsonb);
    create table payment_accounting_evidence(id uuid primary key,provider text,merchant_id text,source_kind text,external_id text);
    create table payment_accounting_postings(id uuid primary key default gen_random_uuid(),company_id uuid,transaction_id uuid,invoice_id uuid,provider text,merchant_id text,source_kind text,external_id text,currency text,gross_minor bigint,source_date timestamp);
    create table pos_terminals(id uuid primary key,company_id uuid);
    create table pos_sessions(id uuid primary key,terminal_id uuid);
    create table pos_orders(id uuid primary key,session_id uuid,customer_id uuid,status text,order_number text,currency text,total numeric,created_at timestamp);
    create table pos_refunds(id uuid primary key default gen_random_uuid(),order_id uuid,refund_number text,currency text,total numeric,created_at timestamp);
    insert into payment_accounting_offers(company_id,active) values ('${seller}',true);
    insert into payment_transactions(user_id,status,created_at) values
      ('${returning}','${S.SUCCEEDED}','2026-02-01'),
      ('${returning}','${S.SUCCEEDED}','2026-11-02'),
      ('${fresh}','${S.FAILED}','2026-11-03'),
      ('${fresh}','${S.SUCCEEDED}','2026-11-04'),
      ('${waiting}','${S.PENDING}','2026-11-05'),
      ('${quitter}','${S.EXPIRED}','2026-11-06'),
      ('${quitter}','${S.FAILED}','2026-11-07');
    insert into payment_invoices(company_id,invoice_number,invoice_date,amount,currency,status,metadata) values
      ('${seller}','INV-9','2026-11-04',20,'EUR','${InvoiceStatus.PAID}','{}');
  `);
});
afterAll(() => pg.close());

test("the website funnel of a period comes from the payments themselves", async () => {
  expect(
    await platformFunnel(reader, seller, "2026-11-01", "2026-12-01"),
  ).toEqual({
    checkoutsStarted: 4,
    newCustomers: 1,
    openCheckouts: 1,
    abandonedCheckouts: 1,
    // A manual invoice is no website sale.
    websiteRevenue: [],
  });
  expect(await platformFunnel(reader, shop, "2026-11-01", "2026-12-01")).toBe(
    null,
  );
});
