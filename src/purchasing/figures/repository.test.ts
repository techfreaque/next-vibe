import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CompanyMemberRole } from "@/companies/enum";
import { AccountType, JournalEntryStatus } from "@/chart-of-accounts/enum";
import { BillStatus } from "@/payment/enum";
import { CONTACT_PARTNERS_TEST_DDL } from "@/contacts/partner/contact-partners-ddl";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));
const company = crypto.randomUUID();
const other = crypto.randomUUID();
const viewer = crypto.randomUUID();
const vendor = crypto.randomUUID();
const order = crypto.randomUUID();
const openUsd = crypto.randomUUID();
const bill = crypto.randomUUID();
const expense = crypto.randomUUID();
const entry = crypto.randomUUID();
const paidLine = crypto.randomUUID();
const logger = createEndpointLogger(false, defaultLocale);

beforeAll(async () => {
  await pg.exec(`
    create table companies(id uuid primary key,is_active boolean,name text,currency text,country text);
    create table company_members(id uuid,company_id uuid,user_id uuid,role text,is_active boolean,invited_by_user_id uuid,joined_at timestamp,created_at timestamp,updated_at timestamp);
    ${CONTACT_PARTNERS_TEST_DDL}
    create table purchase_orders(id uuid default gen_random_uuid(), company_id uuid, vendor_id uuid, po_number text, status text,currency text,expected_delivery_date timestamp,total numeric,created_at timestamp default now());
    create table purchase_order_lines(po_id uuid, quantity numeric,quantity_received numeric,line_total numeric);
    create table payment_bills(id uuid default gen_random_uuid(),company_id uuid,status text,paid_at timestamp,currency text,total numeric,vendor_id uuid,supplier_name text default 'Mill',bill_number text,bill_date timestamp default now(),created_at timestamp default now(),metadata jsonb);
    create table account_nodes(id uuid,company_id uuid,type text,subtype text);
    create table journal_entries(id uuid,status text,reversed_by_id uuid,reversal_of_id uuid);
    create table bank_statement_lines(id uuid,company_id uuid,booked_date date,amount numeric,currency text,counterparty text,description text,supplier_bill_id uuid);
    create table bank_statement_line_splits(bank_statement_line_id uuid,company_id uuid,target_type text,bill_id uuid,account_id uuid,created_journal_entry_id uuid);
    insert into companies (id,is_active,name,currency) values ('${company}',true,'Mill','PLN'),('${other}',true,'Other','EUR');
    insert into company_members(company_id,user_id,role,is_active) values ('${company}','${viewer}','${CompanyMemberRole.VIEWER}',true);
    insert into contact_partners(id,company_id,name,is_active,bank_counterparty_names,is_vendor) values ('${vendor}','${company}','Mill',true,'["mill paper"]',true);
    insert into account_nodes values ('${expense}','${company}','${AccountType.EXPENSE}',null);
    insert into journal_entries values ('${entry}','${JournalEntryStatus.POSTED}',null,null);
    insert into payment_bills(id,company_id,status,paid_at,currency,total,vendor_id,bill_number,metadata) values
      ('${bill}','${company}','${BillStatus.PAID}',null,'USD',10,'${vendor}','R-1',jsonb_build_object('settledByExistingBooking',jsonb_build_object('bankStatementLineId','${paidLine}')));
    insert into bank_statement_lines values
      ('${paidLine}','${company}',current_date,-9.2,'EUR','MILL PAPER INC','card',null),
      (gen_random_uuid(),'${company}',current_date,-30,'EUR','PayPal','Ihr Einkauf bei Mill Paper',null),
      (gen_random_uuid(),'${company}',current_date,-50,'EUR','Someone else','rent',null),
      (gen_random_uuid(),'${other}',current_date,-70,'EUR','MILL PAPER INC','card',null);
    insert into bank_statement_line_splits select id,company_id,'account',null,'${expense}','${entry}' from bank_statement_lines where company_id='${company}';
    insert into purchase_orders(id,company_id,vendor_id,po_number,status,currency,expected_delivery_date,total) values
      ('${order}','${company}','${vendor}','PO-1','enums.poStatus.partiallyReceived','EUR',current_date,36.9),
      ('${openUsd}','${company}','${vendor}','PO-2','enums.poStatus.sent','USD',current_date + 7,46);
    insert into purchase_orders(company_id,status,currency,expected_delivery_date,total) values
      ('${company}','enums.poStatus.draft','EUR',current_date,1000),('${other}','enums.poStatus.confirmed','EUR',current_date,9000);
    insert into purchase_order_lines values ('${order}',3,1,36.9),('${openUsd}',2,0,46);
    insert into payment_bills(company_id,status,paid_at,currency,total) values ('${company}','${BillStatus.PAID}',now(),'EUR',11.19),('${company}','${BillStatus.APPROVED}',now(),'EUR',12),('${other}','${BillStatus.PAID}',now(),'EUR',100),('${company}','${BillStatus.PAID}',date_trunc('month',now())-interval '1 day','EUR',7);
  `);
});
afterAll(() => pg.close());

const read = async (companyId: string) => {
  const { PurchasingFiguresRepository } = await import("./repository");
  return PurchasingFiguresRepository.read(
    viewer,
    {
      companyId,
      figures: [
        "paidToSuppliers",
        "paymentsWithoutBill",
        "topSuppliers",
        "draftOrders",
        "confirmedOrders",
        "ordersToReceive",
        "lateDeliveries",
        "activeSuppliers",
        "openOrderValue",
        "upcomingDeliveries",
      ],
    },
    logger,
    defaultLocale,
  );
};

test("open value, spend and delivery dates stay within company, currency and period", async () => {
  const result = await read(company);
  expect(result).toMatchObject({
    success: true,
    data: {
      draftOrders: { current: { value: 1 } },
      confirmedOrders: { current: { value: 0 } },
      ordersToReceive: { current: { value: 2 }, note: "1 due in the next 7 days" },
      lateDeliveries: { current: { value: 0 } },
      activeSuppliers: { current: { value: 1 } },
      // Only what has not arrived yet, never added up across currencies.
      openOrderValue: {
        current: { value: 24.6 },
        unit: { currency: "EUR" },
        more: [{ value: 46, unit: { currency: "USD" } }],
      },
      upcomingDeliveries: {
        filteredTotal: 2,
        rows: [
          { cells: { order: "PO-1", supplier: "Mill", total: 24.6 } },
          { cells: { order: "PO-2", total: 46 } },
        ],
      },
      // The payment named in the booking text counts for the supplier too; the
      // rent line and the other company's line do not.
      paidToSuppliers: { current: { value: 39.2 }, note: "2 payments" },
      paymentsWithoutBill: { current: { value: 1 } },
      topSuppliers: {
        rows: [
          {
            key: vendor,
            cells: {
              supplier: "Mill",
              paid: 39.2,
              currency: "EUR",
              billed: 10,
              billedCurrency: "USD",
              bills: 1,
              withoutBill: 1,
            },
          },
        ],
      },
    },
  });
});

test("another company stays closed", async () => {
  expect((await read(other)).success).toBe(false);
});
