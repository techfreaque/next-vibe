import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { InvoiceStatus } from "../../../enum";
import { generateInvoiceViewToken } from "../../token";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));
const company = crypto.randomUUID();
const openId = crypto.randomUUID();
const voidId = crypto.randomUUID();
const logger = createEndpointLogger(false, defaultLocale);

beforeAll(async () => {
  await pg.exec(`
 create table companies(id uuid primary key,name text,email text,country text);
 create table company_payment_settings(company_id uuid primary key,bank_account_holder text,bank_iban text,bank_bic text);
 create table payment_invoices(id uuid primary key default gen_random_uuid(),partner_id uuid,payment_terms_id uuid,user_id uuid,company_id uuid,provider_invoice_id text,invoice_number text,invoice_sequence_number int,amount numeric(10,2),currency text,status text,invoice_url text,invoice_pdf text,due_date timestamp,paid_at timestamp,callback_token text,notes text,journal_entry_id uuid,metadata jsonb,created_at timestamp default now(),updated_at timestamp);
 create table payment_invoice_lines(id uuid default gen_random_uuid(),invoice_id uuid,description text,product_id uuid,revenue_account_id uuid,dimension_id uuid,quantity numeric(12,4),unit_price numeric(12,4),tax_rate numeric(12,4),tax_amount numeric(12,4),line_total numeric(12,4),sort_order int,created_at timestamp,updated_at timestamp);
 insert into companies values ('${company}','Seller GmbH','billing@seller.example.com','DE');
 insert into company_payment_settings values ('${company}','Seller GmbH','DE89370400440532013000','COBADEFFXXX');
 insert into payment_invoices(id,company_id,provider_invoice_id,invoice_number,amount,currency,status,notes,invoice_url) values
   ('${openId}','${company}','AR-1','INV-1',119,'EUR','${InvoiceStatus.OPEN}','Thanks','https://pay.example.com/1'),
   ('${voidId}','${company}','AR-2','INV-2',119,'EUR','${InvoiceStatus.VOID}','Thanks','https://pay.example.com/2');
 insert into payment_invoice_lines(invoice_id,description,quantity,unit_price,tax_rate,tax_amount,line_total,sort_order) values
   ('${openId}','Consulting',1,100,0.19,19,119,0),('${voidId}','Consulting',1,100,0.19,19,119,0);
 `);
});
afterAll(() => pg.close());

test("a void invoice link shows the invoice as no longer valid, without lines or payment details", async () => {
  const { InvoicePublicViewRepository } = await import("./repository");
  const view = (invoiceId: string) =>
    InvoicePublicViewRepository.getPublicInvoice(
      { invoiceId },
      { token: generateInvoiceViewToken(invoiceId) },
      logger,
    );
  const open = await view(openId);
  expect(open.success && open.data).toMatchObject({
    status: InvoiceStatus.OPEN,
    notes: "Thanks",
    paymentUrl: "https://pay.example.com/1",
    bankIban: "DE89370400440532013000",
  });
  expect(open.success && open.data.lines).toHaveLength(1);

  const voided = await view(voidId);
  expect(voided.success && voided.data).toMatchObject({
    status: InvoiceStatus.VOID,
    companyName: "Seller GmbH",
    notes: null,
    paymentUrl: null,
    bankIban: null,
    bankBic: null,
    qrSvg: null,
    lines: [],
  });
});
