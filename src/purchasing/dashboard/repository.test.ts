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

test("partial order value, settled bills and delivery dates stay within company, currency and UTC periods", async () => {
  const { PurchasingDashboardRepository } = await import("./repository");
  const result = await PurchasingDashboardRepository.getDashboard(
    viewer,
    { companyId: company },
    logger,
  );
  expect(result.success).toBe(true);
  if (!result.success) return;
  expect(result.data).toMatchObject({
    draftCount: 1,
    awaitingReceiptCount: 2,
    activeVendorCount: 1,
    dueThisWeekCount: 1,
    moneyByCurrency: [
      { currency: "EUR", openValue: 24.6, settledBills: 11.19 },
      { currency: "PLN", openValue: 0, settledBills: 0 },
      { currency: "USD", openValue: 46, settledBills: 0 },
    ],
  });
  expect(result.data.deliveries?.map((row) => row.number)).toEqual([
    "PO-1",
    "PO-2",
  ]);
  expect(result.data.deliveries?.[0].supplier).toBe("Mill");
  // Supplier spend: the bank payment named in the booking text counts for
  // the vendor too; the rent line and the other company's line do not.
  expect(result.data.spendYear).toEqual([{ currency: "EUR", amount: 39.2 }]);
  expect(result.data.bankPaymentCountYear).toBe(2);
  expect(result.data.paymentsWithoutBillYear).toBe(1);
  expect(result.data.topVendors).toEqual([
    {
      vendorId: vendor,
      name: "Mill",
      paid: [{ currency: "EUR", amount: 39.2 }],
      billed: [{ currency: "USD", amount: 10 }],
      billCount: 1,
      paymentsWithoutBill: 1,
    },
  ]);
  expect(result.data.recentBills?.map((row) => row.number)).toContain("R-1");
  expect(
    (
      await PurchasingDashboardRepository.getDashboard(
        viewer,
        { companyId: other },
        logger,
      )
    ).success,
  ).toBe(false);
});
