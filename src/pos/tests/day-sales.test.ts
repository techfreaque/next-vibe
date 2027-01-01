import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import { CompanyMemberRole } from "@/companies/enum";
import { PosOrderStatus, PosPaymentMethod, PosSessionStatus } from "../enum";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));
const user = crypto.randomUUID(),
  company = crypto.randomUUID(),
  other = crypto.randomUUID();
const logger = createEndpointLogger(false, defaultLocale);
beforeAll(async () => {
  await pg.exec(`
 create table companies(id uuid primary key, name text, currency text, country text, is_active boolean);
 create table company_members(user_id uuid,company_id uuid,is_active boolean,role text,id uuid,invited_by_user_id uuid,joined_at timestamp,created_at timestamp,updated_at timestamp);
 create table pos_terminals(id uuid primary key, company_id uuid,name text,location text,currency text,is_active boolean);
 create table pos_sessions(id uuid primary key,terminal_id uuid,status text,opening_float numeric(12,4) default 0);
 create table pos_orders(session_id uuid,currency text,status text,total numeric(12,4),updated_at timestamp,created_at timestamp,id uuid default gen_random_uuid(),order_number text default 'SALE-001');
 create table pos_order_items(id uuid primary key default gen_random_uuid(),order_id uuid,description text,created_at timestamp default now());
 create table pos_payments(order_id uuid,method text,amount numeric(12,4),change numeric(12,4));
 create table pos_refunds(id uuid primary key default gen_random_uuid(),order_id uuid,currency text,total numeric(12,4),created_at timestamp,session_id uuid,method text);
 `);
  await pg.query(
    "insert into companies (id, name, currency, is_active) values ($1,'Shop','EUR',true),($2,'Other','EUR',true)",
    [company, other],
  );
  await pg.query("insert into company_members(user_id,company_id,is_active,role) values ($1,$2,true,$3)", [
    user,
    company,
    CompanyMemberRole.VIEWER,
  ]);
  for (const [companyId, currency, total] of [
    [company, "EUR", "7.2500"],
    [company, "USD", "15.1251"],
    [other, "EUR", "88.0000"],
  ]) {
    const shop = crypto.randomUUID(),
      session = crypto.randomUUID();
    await pg.query(
      "insert into pos_terminals values ($1,$2,'Till',null,$3,true)",
      [shop, companyId, currency],
    );
    await pg.query("insert into pos_sessions values ($1,$2,$3)", [
      session,
      shop,
      PosSessionStatus.CLOSED,
    ]);
    await pg.query(
      "insert into pos_orders values ($1,$2,$3,$4,current_timestamp,current_date-1),($1,$2,$3,99,current_date-1,current_date-1),($1,$2,$5,64,now(),now())",
      [
        session,
        currency,
        PosOrderStatus.COMPLETED,
        total,
        PosOrderStatus.VOIDED,
      ],
    );
  }
  // One refund today on a Shop EUR sale, one in USD, one yesterday, one for the other company.
  await pg.exec(`
    insert into pos_refunds(order_id,currency,total,created_at)
    select o.id, o.currency, 2.5, t.at
    from pos_orders o
    join pos_sessions s on s.id = o.session_id
    join pos_terminals p on p.id = s.terminal_id
    cross join (values (now()), (current_date - 1)) as t(at)
    where o.status = '${PosOrderStatus.COMPLETED}' and o.total = 7.25
    union all
    select o.id, o.currency, 3.1251, now()
    from pos_orders o
    where o.total = 15.1251
    union all
    select o.id, o.currency, 9, now()
    from pos_orders o
    where o.total = 88;
    insert into pos_order_items(order_id,description)
    select id,'Ceramic mug' from pos_orders where total = 7.25`);
}, 120_000);
afterAll(() => pg.close());
test("today's completed sales include closed drawers and remain separate by company and currency", async () => {
  const { PosFiguresRepository } = await import("../figures/repository");
  const read = (
    companyId: string,
  ): ReturnType<typeof PosFiguresRepository.read> =>
    PosFiguresRepository.read(user, { companyId }, logger, defaultLocale);
  expect(await read(company)).toMatchObject({
    success: true,
    data: {
      grossSales: {
        current: { value: 7.25 },
        unit: { currency: "EUR" },
        more: [{ value: 15.1251, unit: { currency: "USD" } }],
        note: "2 sales",
      },
      refunds: {
        current: { value: 2.5 },
        more: [{ value: 3.1251 }],
        note: "2 refunds",
      },
      netSales: { current: { value: 4.75 }, more: [{ value: 12 }] },
      openTills: { current: { value: 0 }, note: "2 active of 2" },
      tills: { filteredTotal: 2 },
    },
  });
  expect((await read(other)).success).toBe(false);
});

test("finds the full receipt number regardless of case within the selected UTC day and permitted tills", async () => {
  const { PosOrderListRepository } = await import("../order/list/repository");
  const completedOn = new Date().toISOString().slice(0, 10);
  const found = await PosOrderListRepository.listOrders(
    { receiptNumber: "#sale-001", completedOn },
    user,
    logger,
    defaultLocale,
  );
  expect(found.success).toBe(true);
  if (!found.success) return;
  expect(found.data.count).toBe(2);
  expect(
    found.data.orders.map((row) => row.total).toSorted((a, b) => a - b),
  ).toEqual([7.25, 15.1251]);
  expect(found.data.orders.find((row) => row.total === 7.25)).toMatchObject({
    products: "Ceramic mug",
    refundedTotal: 5,
  });
  expect(
    found.data.orders.every((row) =>
      row.completedAt?.toISOString().startsWith(completedOn),
    ),
  ).toBe(true);
  for (const receiptNumber of [
    "001",
    "SALE-00",
    "SALE-%",
    "SALE-00_",
    "SALE\\-001",
  ]) {
    const missing = await PosOrderListRepository.listOrders(
      { receiptNumber, completedOn },
      user,
      logger,
      defaultLocale,
    );
    expect(missing.success).toBe(true);
    if (missing.success) {
      expect(missing.data).toMatchObject({ count: 0, orders: [], totals: [] });
    }
  }
});

test("the tills table shows the open drawer balance after cash change and cash refunds", async () => {
  const { PosFiguresRepository } = await import("../figures/repository");
  const sessionId = crypto.randomUUID();
  const orderId = crypto.randomUUID();
  await pg.query(
    `insert into pos_sessions(id,terminal_id,status,opening_float)
     select $1,id,$2,30 from pos_terminals where company_id = $3 and currency = 'EUR'`,
    [sessionId, PosSessionStatus.OPEN, company],
  );
  await pg.query(
    "insert into pos_orders(id,session_id,currency,status,total) values ($1,$2,'EUR',$3,15)",
    [orderId, sessionId, PosOrderStatus.COMPLETED],
  );
  await pg.query("insert into pos_payments values ($1,$2,20,5),($1,$3,4,0)", [
    orderId,
    PosPaymentMethod.CASH,
    PosPaymentMethod.CARD,
  ]);
  await pg.query(
    "insert into pos_refunds(order_id,session_id,method,currency,total) values ($1,$2,$3,'EUR',3),($1,$2,$4,'EUR',2)",
    [orderId, sessionId, PosPaymentMethod.CASH, PosPaymentMethod.CARD],
  );
  const result = await PosFiguresRepository.read(user, { companyId: company, figures: ["tills"] }, logger, defaultLocale);
  expect(result).toMatchObject({
    success: true,
    data: {
      tills: { rows: [
        { cells: { currency: "EUR", expectedCash: 42 } },
        { cells: { currency: "USD", expectedCash: null } },
      ] },
    },
  });
});
