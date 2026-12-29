import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, test } from "bun:test";
import { desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";

import { InvoiceStatus, PaymentProvider, PaymentStatus } from "@/payment/enum";
import { PosOrderStatus } from "@/pos/enum";

import { SaleKind, SalesChannel } from "../enum";
import { salesByMonth, salesRegister, salesRegisterWhere } from "./register";

const pg = new PGlite();
const reader = drizzle(pg);
const company = crypto.randomUUID();
const other = crypto.randomUUID();
const buyer = crypto.randomUUID();
const whopBuyer = crypto.randomUUID();
const partner = crypto.randomUUID();
const terminal = crypto.randomUUID();
const session = crypto.randomUUID();
const posOrder = crypto.randomUUID();
const linkedEvidence = crypto.randomUUID();
const openEvidence = crypto.randomUUID();
const invoiceStripe = crypto.randomUUID();
const invoiceWhop = crypto.randomUUID();
const tx = crypto.randomUUID();
const P = PaymentProvider;
const I = InvoiceStatus;

beforeAll(async () => {
  await pg.exec(`
    create table users(id uuid primary key,email text,private_name text,public_name text,is_active boolean default true,is_banned boolean default false,created_at timestamp default now());
    create table contact_partners(id uuid primary key,company_id uuid,name text,user_id uuid);
    create table payment_invoices(id uuid primary key,company_id uuid,user_id uuid,partner_id uuid,invoice_number text,invoice_date date,amount numeric,currency text,status text,metadata jsonb);
    create table payment_transactions(id uuid primary key,user_id uuid,status text,created_at timestamp default now());
    create table payment_accounting_evidence(id uuid primary key,provider text,merchant_id text,source_kind text,external_id text);
    create table payment_accounting_postings(id uuid primary key default gen_random_uuid(),company_id uuid,transaction_id uuid,invoice_id uuid,provider text,merchant_id text,source_kind text,external_id text,currency text,gross_minor bigint,source_date timestamp);
    create table pos_terminals(id uuid primary key,company_id uuid);
    create table pos_sessions(id uuid primary key,terminal_id uuid);
    create table pos_orders(id uuid primary key,session_id uuid,customer_id uuid,status text,order_number text,currency text,total numeric,created_at timestamp);
    create table pos_refunds(id uuid primary key default gen_random_uuid(),order_id uuid,refund_number text,currency text,total numeric,created_at timestamp);

    insert into users(id,email,private_name,public_name) values
      ('${buyer}','a@example.com','Alex Buyer','alex'),
      ('${whopBuyer}','w@example.com','','whopper');
    insert into contact_partners values ('${partner}','${company}','Muster GmbH',null);
    insert into payment_transactions values ('${tx}','${whopBuyer}','${PaymentStatus.SUCCEEDED}','2026-11-20');

    -- Stripe sale with an invoice (website), a manual invoice, a credit note,
    -- a draft that is no sale, and another company's invoice.
    insert into payment_invoices values
      ('${invoiceStripe}','${company}','${buyer}',null,'INV-1','2026-03-14',8,'EUR','${I.PAID}','{"accountingEvidenceId":"${linkedEvidence}"}'),
      (gen_random_uuid(),'${company}',null,'${partner}','INV-2','2026-03-20',100,'EUR','${I.OPEN}','{}'),
      ('${invoiceWhop}','${company}',null,null,'INV-3','2026-11-21',18,'USD','${I.PAID}','{"customerName":"Walk In","accountingEvidenceId":"${crypto.randomUUID()}"}'),
      (gen_random_uuid(),'${company}',null,null,'CN-4','2026-12-02',-18,'USD','${I.OPEN}','{}'),
      (gen_random_uuid(),'${company}',null,null,null,'2026-12-03',50,'EUR','${I.DRAFT}','{}'),
      (gen_random_uuid(),'${other}',null,null,'INV-1','2026-03-14',999,'EUR','${I.PAID}','{}');
    insert into payment_accounting_evidence values
      ('${linkedEvidence}','${P.STRIPE}','m','sale','ch_1'),
      ('${openEvidence}','${P.WHOP}','m','sale','pay_2');
    insert into payment_accounting_postings(company_id,transaction_id,invoice_id,provider,merchant_id,source_kind,external_id,currency,gross_minor,source_date) values
      ('${company}',null,'${invoiceStripe}','${P.STRIPE}','m','sale','ch_1','EUR',800,'2026-03-14 10:00'),
      ('${company}',null,'${invoiceWhop}','${P.WHOP}','m','sale','pay_x','USD',1800,'2026-11-21 10:00'),
      ('${company}','${tx}',null,'${P.WHOP}','m','sale','pay_2','USD',2500,'2026-11-20 09:00'),
      ('${company}',null,null,'${P.WHOP}','m','refund','pay_2','USD',500,'2026-11-25 09:00'),
      ('${company}',null,null,'${P.WHOP}','m','fee','pay_2','USD',90,'2026-11-20 09:00');
    insert into pos_terminals values ('${terminal}','${company}');
    insert into pos_sessions values ('${session}','${terminal}');
    insert into pos_orders values
      ('${posOrder}','${session}','${buyer}','${PosOrderStatus.COMPLETED}','POS-1','EUR',12.5,'2026-03-02 12:00'),
      (gen_random_uuid(),'${session}',null,'${PosOrderStatus.OPEN}','POS-2','EUR',99,'2026-03-03 12:00');
    insert into pos_refunds(order_id,refund_number,currency,total,created_at) values ('${posOrder}','POSR-1','EUR',2.5,'2026-03-04 12:00');
  `);
});
afterAll(() => pg.close());

test("one register over invoices, booked payments and the shop counter", async () => {
  const filter = { companyId: company };
  const rows = salesRegister(reader, filter);
  const result = await reader
    .select()
    .from(rows)
    .where(salesRegisterWhere(rows, filter))
    .orderBy(desc(rows.day), desc(rows.number));
  expect(
    result.map((row) => [
      row.day,
      row.number,
      row.customerName,
      row.channel,
      row.provider,
      row.kind,
      Number(row.total),
    ]),
  ).toEqual([
    ["2026-12-02", "CN-4", null, SalesChannel.INVOICE, null, SaleKind.REFUND, -18],
    [
      "2026-11-25",
      "pay_2",
      null,
      SalesChannel.WEBSITE,
      P.WHOP,
      SaleKind.REFUND,
      -5,
    ],
    [
      "2026-11-21",
      "INV-3",
      "Walk In",
      SalesChannel.WEBSITE,
      P.WHOP,
      SaleKind.SALE,
      18,
    ],
    [
      "2026-11-20",
      "pay_2",
      "whopper",
      SalesChannel.WEBSITE,
      P.WHOP,
      SaleKind.SALE,
      25,
    ],
    [
      "2026-03-20",
      "INV-2",
      "Muster GmbH",
      SalesChannel.INVOICE,
      null,
      SaleKind.SALE,
      100,
    ],
    [
      "2026-03-14",
      "INV-1",
      "Alex Buyer",
      SalesChannel.WEBSITE,
      P.STRIPE,
      SaleKind.SALE,
      8,
    ],
    ["2026-03-04", "POSR-1", "Alex Buyer", SalesChannel.POS, null, SaleKind.REFUND, -2.5],
    ["2026-03-02", "POS-1", "Alex Buyer", SalesChannel.POS, null, SaleKind.SALE, 12.5],
  ]);
});

test("a booked payment whose invoice carries its evidence is listed once", async () => {
  // The Stripe posting is linked by invoice_id; the open Whop sale becomes
  // its own row only while no invoice carries its evidence id.
  await pg.exec(
    `insert into payment_invoices values (gen_random_uuid(),'${company}',null,null,'INV-5','2026-11-20',25,'USD','${I.PAID}','{"accountingEvidenceId":"${openEvidence}"}')`,
  );
  const filter = { companyId: company, channel: SalesChannel.WEBSITE };
  const rows = salesRegister(reader, filter);
  const numbers = (
    await reader
      .select({ number: rows.number, kind: rows.kind })
      .from(rows)
      .where(salesRegisterWhere(rows, filter))
  )
    .filter((row) => row.kind === SaleKind.SALE)
    .map((row) => row.number)
    .toSorted();
  expect(numbers).toEqual(["INV-1", "INV-3", "INV-5"]);
});

test("net sales per month and currency, period and search filters", async () => {
  expect(
    await salesByMonth(reader, {
      companyId: company,
      from: "2026-03-01",
      until: "2026-04-01",
    }),
  ).toEqual([{ month: "2026-03", currency: "EUR", count: 3, total: 118 }]);
  const filter = { companyId: company, search: "muster" };
  const rows = salesRegister(reader, filter);
  expect(
    (
      await reader
        .select({ number: rows.number })
        .from(rows)
        .where(salesRegisterWhere(rows, filter))
    ).map((row) => row.number),
  ).toEqual(["INV-2"]);
});
