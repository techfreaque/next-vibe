import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CompanyMemberRole } from "@/companies/enum";
import { BillStatus } from "@/payment/enum";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));
const company = crypto.randomUUID(),
  vendor = crypto.randomUUID(),
  user = crypto.randomUUID(),
  member = crypto.randomUUID();
const logger = createEndpointLogger(false, defaultLocale);

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE companies(id uuid PRIMARY KEY,is_active boolean NOT NULL DEFAULT true);
    CREATE TABLE company_members(id uuid,company_id uuid,user_id uuid,role text,is_active boolean,invited_by_user_id uuid,joined_at timestamp,created_at timestamp,updated_at timestamp);
    CREATE TABLE purchasing_vendors(id uuid PRIMARY KEY,company_id uuid,name text,vat_number text,default_payment_terms_days int,partner_id uuid);
    CREATE TABLE purchase_orders(id uuid PRIMARY KEY,company_id uuid,vendor_id uuid,po_number text,status text,currency text,bill_id uuid,subtotal numeric,tax_amount numeric,total numeric,updated_at timestamp);
    CREATE TABLE purchase_order_lines(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),po_id uuid,description text,product_id uuid,quantity numeric,unit_price numeric,tax_rate numeric,tax_amount numeric,line_total numeric,quantity_received numeric NOT NULL DEFAULT 0,quantity_billed numeric NOT NULL DEFAULT 0,sort_order int);
    CREATE TABLE payment_bills(id uuid PRIMARY KEY,company_id uuid,supplier_name text,supplier_vat_number text,vendor_id uuid,purchase_order_id uuid,bill_number text,bill_date timestamp,due_date timestamp,currency text,status text,subtotal numeric,tax_amount numeric,total numeric,notes text,journal_entry_id uuid,paid_at timestamp,metadata jsonb,created_at timestamp,updated_at timestamp);
    CREATE TABLE payment_bill_lines(id uuid DEFAULT gen_random_uuid(),bill_id uuid,description text CHECK(description <> 'broken'), product_id uuid,purchase_order_line_id uuid,expense_account_id uuid,quantity numeric,unit_price numeric,tax_rate numeric,tax_amount numeric,line_total numeric,sort_order int,created_at timestamp,updated_at timestamp, dimension_id uuid);
    CREATE TABLE contact_partners(id uuid PRIMARY KEY,company_id uuid,customer_payment_terms_id uuid,vendor_payment_terms_id uuid);
    CREATE TABLE payment_terms(id uuid PRIMARY KEY,company_id uuid,name text,name_key text,note text,is_active boolean NOT NULL DEFAULT true,created_at timestamp NOT NULL DEFAULT now(),updated_at timestamp NOT NULL DEFAULT now());
    CREATE TABLE payment_term_lines(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),term_id uuid,sequence int NOT NULL DEFAULT 0,percent numeric NOT NULL,days int NOT NULL DEFAULT 0,end_of_month boolean NOT NULL DEFAULT false,discount_percent numeric,discount_days int,created_at timestamp NOT NULL DEFAULT now(),updated_at timestamp NOT NULL DEFAULT now());
    INSERT INTO companies(id) VALUES ('${company}');
    INSERT INTO company_members(company_id,user_id,role,is_active) VALUES ('${company}','${user}','${CompanyMemberRole.ACCOUNTANT}',true),('${company}','${member}','${CompanyMemberRole.MEMBER}',true);
    INSERT INTO purchasing_vendors VALUES ('${vendor}','${company}','Office supply',null,14);
  `);
});
afterAll(() => pg.close());

async function order(
  status: string,
  currency: string,
  description = "Stock",
  received = 2,
): Promise<string> {
  const id = crypto.randomUUID();
  await pg.query(
    "INSERT INTO purchase_orders VALUES ($1,$2,$3,'PO-17',$4,$5,null,100,23,123,now())",
    [id, company, vendor, status, currency],
  );
  await pg.query(
    "INSERT INTO purchase_order_lines(po_id,description,quantity,unit_price,tax_rate,tax_amount,line_total,quantity_received,sort_order) VALUES ($1,$2,2,50,0.23,23,123,$3,0)",
    [id, description, received],
  );
  return id;
}
test("concurrent conversion creates one received bill, preserves agreed line amounts and supplier terms", async () => {
  const { OrderConvertToBillRepository } = await import("./repository");
  const id = await order("enums.poStatus.received", "EUR");
  const convert = (): ReturnType<
    typeof OrderConvertToBillRepository.convertToBill
  > => OrderConvertToBillRepository.convertToBill(id, user, logger);
  // Converting creates a supplier bill, which takes the ACCOUNTANT role.
  const byMember = await OrderConvertToBillRepository.convertToBill(
    id,
    member,
    logger,
  );
  expect(byMember.success).toBe(false);
  expect(!byMember.success && byMember.errorType.errorCode).toBe(403);
  const results = await Promise.all([convert(), convert()]);
  expect(results.filter((r) => r.success)).toHaveLength(1);
  const { rows } = await pg.query(
    `SELECT b.bill_number,b.status,b.journal_entry_id,b.total::text,l.tax_amount::text,extract(day from b.due_date-b.bill_date)::int AS days
    FROM purchase_orders o JOIN payment_bills b ON b.id=o.bill_id JOIN payment_bill_lines l ON l.bill_id=b.id WHERE o.id=$1`,
    [id],
  );
  expect(rows).toEqual([
    {
      bill_number: "PO-17",
      status: BillStatus.RECEIVED,
      journal_entry_id: null,
      total: "123",
      tax_amount: "23",
      days: 14,
    },
  ]);
  expect(
    (
      await pg.query(
        "SELECT o.status,b.vendor_id,b.purchase_order_id,l.quantity_billed::int AS billed FROM purchase_orders o JOIN payment_bills b ON b.id=o.bill_id JOIN purchase_order_lines l ON l.po_id=o.id WHERE o.id=$1",
        [id],
      )
    ).rows,
  ).toEqual([
    { status: "enums.poStatus.billed", vendor_id: vendor, purchase_order_id: id, billed: 2 },
  ]);
});
test("a partial receipt bills only the received share, the rest follows on a second bill", async () => {
  const { OrderConvertToBillRepository } = await import("./repository");
  const id = await order("enums.poStatus.partiallyReceived", "EUR", "Stock", 1);
  const first = await OrderConvertToBillRepository.convertToBill(
    id,
    user,
    logger,
  );
  expect(first.success && first.data.result.fullyBilled).toBe(false);
  expect(
    (await OrderConvertToBillRepository.convertToBill(id, user, logger))
      .success,
  ).toBe(false);
  await pg.query(
    "UPDATE purchase_order_lines SET quantity_received=2 WHERE po_id=$1",
    [id],
  );
  await pg.query("UPDATE purchase_orders SET status='enums.poStatus.received' WHERE id=$1", [
    id,
  ]);
  const second = await OrderConvertToBillRepository.convertToBill(
    id,
    user,
    logger,
  );
  expect(second.success && second.data.result.fullyBilled).toBe(true);
  const { rows } = await pg.query(
    "SELECT b.bill_number,l.quantity::int AS qty,l.line_total::text AS total,l.tax_amount::text AS tax FROM payment_bills b JOIN payment_bill_lines l ON l.bill_id=b.id WHERE b.purchase_order_id=$1 ORDER BY b.bill_number",
    [id],
  );
  expect(rows).toEqual([
    { bill_number: "PO-17", qty: 1, total: "61.5", tax: "11.5" },
    { bill_number: "PO-17-2", qty: 1, total: "61.5", tax: "11.5" },
  ]);
  expect(
    (await pg.query("SELECT status FROM purchase_orders WHERE id=$1", [id]))
      .rows,
  ).toEqual([{ status: "enums.poStatus.billed" }]);
});
test("rejects an unreceived order and unsupported currency, rolls back a failed line insert", async () => {
  const { OrderConvertToBillRepository } = await import("./repository");
  for (const id of [
    await order("enums.poStatus.draft", "EUR"),
    await order("enums.poStatus.sent", "EUR", "Stock", 0),
    await order("enums.poStatus.partiallyReceived", "EUR", "Stock", 0),
    await order("enums.poStatus.received", "CZK"),
    await order("enums.poStatus.received", "EUR", "broken"),
  ]) {
    const result = await OrderConvertToBillRepository.convertToBill(
      id,
      user,
      logger,
    );
    expect(result.success).toBe(false);
    const bills = await pg.query(
      "SELECT id FROM payment_bills WHERE metadata->>'purchaseOrderId'=$1",
      [id],
    );
    expect(bills.rows).toHaveLength(0);
    const po = await pg.query(
      "SELECT bill_id FROM purchase_orders WHERE id=$1",
      [id],
    );
    expect(po.rows).toEqual([{ bill_id: null }]);
  }
});

test("the vendor contact's payment terms set the due date of a converted bill", async () => {
  const { OrderConvertToBillRepository } = await import("./repository");
  const termsVendor = crypto.randomUUID();
  const partner = crypto.randomUUID();
  const term = crypto.randomUUID();
  await pg.exec(`
    INSERT INTO payment_terms(id,company_id,name) VALUES ('${term}','${company}','45 days');
    INSERT INTO payment_term_lines(term_id,percent,days) VALUES ('${term}',100,45);
    INSERT INTO contact_partners VALUES ('${partner}','${company}',null,'${term}');
    INSERT INTO purchasing_vendors VALUES ('${termsVendor}','${company}','Terms supplier',null,14,'${partner}');
  `);
  const id = crypto.randomUUID();
  await pg.query(
    "INSERT INTO purchase_orders VALUES ($1,$2,$3,'PO-45','enums.poStatus.received','EUR',null,100,23,123,now())",
    [id, company, termsVendor],
  );
  await pg.query(
    "INSERT INTO purchase_order_lines(po_id,description,quantity,unit_price,tax_rate,tax_amount,line_total,quantity_received,sort_order) VALUES ($1,'Stock',2,50,0.23,23,123,2,0)",
    [id],
  );
  const result = await OrderConvertToBillRepository.convertToBill(
    id,
    user,
    logger,
  );
  expect(result.success ? true : result.message).toBe(true);
  const { rows } = await pg.query<{ days: number }>(
    "SELECT (b.due_date::date - b.bill_date::date) AS days FROM purchase_orders o JOIN payment_bills b ON b.id=o.bill_id WHERE o.id=$1",
    [id],
  );
  // 45 days from the contact's term, not the vendor's 14 plain days.
  expect(rows).toEqual([{ days: 45 }]);
});
