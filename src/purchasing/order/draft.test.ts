import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import type {
  OrderCreateRequestOutput,
  OrderCreateResponseOutput,
} from "./create/definition";
import { CompanyMemberRole } from "@/companies/enum";
import { CONTACT_PARTNERS_TEST_DDL } from "@/contacts/partner/contact-partners-ddl";
const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));
const company = crypto.randomUUID(),
  user = crypto.randomUUID(),
  vendor = crypto.randomUUID(),
  otherVendor = crypto.randomUUID(),
  plainContact = crypto.randomUUID();
const logger = createEndpointLogger(false, defaultLocale);
beforeAll(async () => {
  await pg.exec(`create table companies(id uuid primary key,is_active boolean);
 create table company_members(id uuid,company_id uuid,user_id uuid,role text,is_active boolean,invited_by_user_id uuid,joined_at timestamp,created_at timestamp,updated_at timestamp);
 ${CONTACT_PARTNERS_TEST_DDL}
 create table warehouses(id uuid primary key,company_id uuid,is_active boolean);
 create table catalog_products(id uuid primary key,company_id uuid,owner_user_id uuid);
 create table purchase_orders(id uuid primary key default gen_random_uuid(),company_id uuid,vendor_id uuid,po_number text,status text,currency text,expected_delivery_date timestamp,delivery_warehouse_id uuid,notes text,subtotal numeric,tax_amount numeric,total numeric,bill_id uuid,created_by_user_id uuid,confirmed_at timestamp,received_at timestamp,created_at timestamp default now(),updated_at timestamp default now(),unique(company_id,po_number));
 create table purchase_order_lines(id uuid primary key default gen_random_uuid(),po_id uuid,description text check(description <> 'invalid line'),product_id uuid,quantity numeric,unit_price numeric,tax_rate numeric,tax_amount numeric,line_total numeric,sort_order int,quantity_received numeric,quantity_billed numeric NOT NULL DEFAULT 0,created_at timestamp,updated_at timestamp);
 insert into companies values ('${company}',true);
 insert into company_members(company_id,user_id,role,is_active) values ('${company}','${user}','${CompanyMemberRole.MEMBER}',true);
 insert into contact_partners(id,company_id,name,is_active,is_vendor) values ('${vendor}','${company}','Vendor',true,true),('${otherVendor}',gen_random_uuid(),'Other vendor',true,true),('${plainContact}','${company}','Contact',true,false);`);
});
afterAll(() => pg.close());
async function create(
  lines?: OrderCreateRequestOutput["lines"],
  vendorId = vendor,
): Promise<ResponseType<OrderCreateResponseOutput>> {
  const { OrderCreateRepository } = await import("./create/repository");
  return OrderCreateRepository.createOrder(
    user,
    {
      companyId: company,
      vendorId,
      currency: "EUR",
      notes: undefined,
      expectedDeliveryDate: undefined,
      deliveryWarehouseId: undefined,
      lines,
    },
    logger,
  );
}
test("creates unique order numbers under concurrency and refuses foreign references", async () => {
  const [first, second] = await Promise.all([create(), create()]);
  expect(first.success && second.success).toBe(true);
  if (!first.success || !second.success) {
    return;
  }
  expect(first.data.result.poNumber).not.toBe(second.data.result.poNumber);
  const { OrderUpdateRepository } = await import("./[poId]/update/repository");
  const updated = await OrderUpdateRepository.updateOrder(
    first.data.result.id,
    user,
    {
      vendorId: otherVendor,
      lines: undefined,
      notes: undefined,
      currency: undefined,
      expectedDeliveryDate: undefined,
      deliveryWarehouseId: undefined,
    },
    logger,
  );
  expect(updated.success).toBe(false);
});
test("saves an order with its lines in one go, or not at all", async () => {
  const line = { productId: undefined, quantity: 10, taxRate: 0.19 };
  const created = await create([
    { ...line, description: "Toner black", unitPrice: 37.9 },
    { ...line, description: "Freight", quantity: 1, unitPrice: 15, taxRate: 0 },
  ]);
  expect(created.success && created.data.result).toMatchObject({
    subtotal: 394,
    taxAmount: 72.01,
    total: 466.01,
  });
  const orders = async (): Promise<number> =>
    (await pg.query("select id from purchase_orders")).rows.length;
  const before = await orders();
  const refused = await create([
    { ...line, description: "Toner cyan", unitPrice: 44 },
    { ...line, description: "Paper", unitPrice: undefined },
  ]);
  expect(refused.success).toBe(false);
  expect(refused.success ? "" : refused.message).toContain("Paper");
  expect(await orders()).toBe(before);
});
test("ordering from a contact makes it a supplier", async () => {
  expect((await create(undefined, plainContact)).success).toBe(true);
  const { rows } = await pg.query<{ is_vendor: boolean }>(
    "select is_vendor from contact_partners where id=$1",
    [plainContact],
  );
  expect(rows).toEqual([{ is_vendor: true }]);
});
test("replacement rollback preserves the prior draft, rounded totals and send lock", async () => {
  const created = await create();
  expect(created.success).toBe(true);
  if (!created.success) {
    return;
  }
  const id = created.data.result.id;
  const { OrderLineAddRepository } = await import("./line/add/repository");
  const add = (
    quantity: number,
  ): ReturnType<typeof OrderLineAddRepository.addLine> =>
    OrderLineAddRepository.addLine(
      id,
      user,
      {
        itemDescription: "Fabric",
        productId: undefined,
        quantity,
        unitPrice: 0.015,
        taxRate: 0.25,
      },
      logger,
    );
  const added = await add(0.01);
  expect(added.success && added.data.result).toMatchObject({
    subtotal: 0.0002,
    taxAmount: 0.0001,
    total: 0.0003,
  });
  const { OrderUpdateRepository } = await import("./[poId]/update/repository");
  const failed = await OrderUpdateRepository.updateOrder(
    id,
    user,
    {
      vendorId: undefined,
      lines: [
        {
          description: "invalid line",
          productId: undefined,
          quantity: 1,
          unitPrice: 10,
          taxRate: 0,
          sortOrder: undefined,
        },
      ],
      notes: undefined,
      currency: undefined,
      expectedDeliveryDate: undefined,
      deliveryWarehouseId: undefined,
    },
    logger,
  );
  expect(failed.success).toBe(false);
  expect(
    (
      await pg.query(
        "SELECT description FROM purchase_order_lines WHERE po_id=$1",
        [id],
      )
    ).rows,
  ).toEqual([{ description: "Fabric" }]);
  const { OrderSendRepository } = await import("./[poId]/send/repository");
  const sent = await Promise.all([
    OrderSendRepository.sendOrder(id, user, logger),
    OrderSendRepository.sendOrder(id, user, logger),
  ]);
  expect(sent.filter((result) => result.success)).toHaveLength(1);
  expect((await add(1)).success).toBe(false);
  const { OrderCancelRepository } = await import("./[poId]/cancel/repository");
  const { OrderConfirmRepository } =
    await import("./[poId]/confirm/repository");
  const settled = await Promise.all([
    OrderCancelRepository.cancelOrder(id, user, logger),
    OrderConfirmRepository.confirmOrder(id, user, logger),
  ]);
  expect(settled.filter((result) => result.success)).toHaveLength(1);
});
