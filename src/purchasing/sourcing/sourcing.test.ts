import { applyTestMigrationStatements } from "next-vibe/tooling/testing/testing-suite/test-database";
/**
 * Purchase requests, quote requests, quote comparison, supplier performance
 * and scoring rules on isolated PGlite with the real migration SQL for the
 * sourcing tables.
 */

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CompanyMemberRole } from "@/companies/enum";
import { CONTACT_PARTNERS_TEST_DDL } from "@/contacts/partner/contact-partners-ddl";
import { PurchaseOrderStatus } from "@/purchasing/enum";

import {
  ConvertTarget,
  RequisitionDecision,
  RequisitionStatus,
  RfqStatus,
  VendorRating,
} from "./enum";

const pg = new PGlite();
mock.module("next-vibe/database", () => ({ db: drizzle(pg) }));

const company = crypto.randomUUID();
const requester = crypto.randomUUID();
const approver = crypto.randomUUID();
const viewer = crypto.randomUUID();
const vendorA = crypto.randomUUID();
const vendorB = crypto.randomUUID();
const foreignVendor = crypto.randomUUID();
const product = crypto.randomUUID();
const logger = createEndpointLogger(false, defaultLocale);
const locale = defaultLocale;

function day(offset: number): string {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

beforeAll(async () => {
  await pg.exec(`
    create table users(id uuid primary key, private_name text);
    create table companies(id uuid primary key, is_active boolean, currency text);
    create table company_members(id uuid, company_id uuid, user_id uuid, role text, is_active boolean, invited_by_user_id uuid, joined_at timestamp, created_at timestamp, updated_at timestamp);
    ${CONTACT_PARTNERS_TEST_DDL}
    create table warehouses(id uuid primary key, company_id uuid, is_active boolean);
    create table catalog_products(id uuid primary key, company_id uuid, owner_user_id uuid);
    create table purchase_orders(id uuid primary key default gen_random_uuid(), company_id uuid, vendor_id uuid, po_number text, status text, currency text, expected_delivery_date timestamp, delivery_warehouse_id uuid, notes text, subtotal numeric default 0, tax_amount numeric default 0, total numeric default 0, bill_id uuid, created_by_user_id uuid, confirmed_at timestamp, received_at timestamp, created_at timestamp default now(), updated_at timestamp default now(), unique(company_id, po_number));
    create table purchase_order_lines(id uuid primary key default gen_random_uuid(), po_id uuid, description text, product_id uuid, quantity numeric, unit_price numeric, tax_rate numeric, tax_amount numeric, line_total numeric, sort_order int, quantity_received numeric not null default 0, quantity_billed numeric not null default 0, created_at timestamp default now(), updated_at timestamp default now());
    create table purchase_receipts(id uuid primary key default gen_random_uuid(), po_id uuid, warehouse_id uuid, received_by_user_id uuid, received_at timestamp not null default now());
    create table payment_bills(id uuid primary key default gen_random_uuid(), company_id uuid, vendor_id uuid, bill_date timestamp not null, status text);
    create table payment_bill_lines(id uuid primary key default gen_random_uuid(), bill_id uuid, purchase_order_line_id uuid, unit_price numeric not null default 0);
    create table purchasing_vendor_prices(id uuid primary key default gen_random_uuid(), company_id uuid not null, vendor_id uuid not null, product_id uuid not null, vendor_product_code text, vendor_product_name text, currency text not null default 'EUR', price numeric not null, min_quantity numeric not null default 1, lead_time_days integer not null default 0, is_preferred boolean not null default false, valid_from timestamp, valid_to timestamp, is_active boolean not null default true, created_at timestamp not null default now(), updated_at timestamp not null default now());
    insert into users values ('${requester}', 'Rita Requester'), ('${approver}', 'Adam Approver'), ('${viewer}', 'Vera Viewer');
    insert into companies values ('${company}', true, 'eur');
    insert into company_members(company_id, user_id, role, is_active) values
      ('${company}', '${requester}', '${CompanyMemberRole.MEMBER}', true),
      ('${company}', '${approver}', '${CompanyMemberRole.ADMIN}', true),
      ('${company}', '${viewer}', '${CompanyMemberRole.VIEWER}', true);
    insert into contact_partners(id, company_id, name, is_active, is_vendor) values
      ('${vendorA}', '${company}', 'Alpha Supply', true, true),
      ('${vendorB}', '${company}', 'Beta Trade', true, true),
      ('${foreignVendor}', gen_random_uuid(), 'Elsewhere Ltd', true, true);
    insert into catalog_products values ('${product}', '${company}', null);
  `);
  await applyTestMigrationStatements(
    pg,
    "20261211162538_sourcing_payment_plan",
    (statement) => !statement.includes("payment_bill_schedules"),
  );
});
afterAll(() => pg.close());

async function createRequisition(
  userId: string,
  title: string,
): Promise<{ id: string; number: string }> {
  const { RequisitionCreateRepository } =
    await import("./requisitions/create/repository");
  const created = await RequisitionCreateRepository.create(
    {
      companyId: company,
      title,
      justification: "New hires start next month.",
      neededBy: day(30),
      suggestedVendorId: vendorA,
      lines: [
        {
          description: "Laptop",
          quantity: 2,
          unit: "pc",
          estimatedUnitPrice: 1000,
          productId: product,
        },
        {
          description: "Docking station",
          quantity: 2,
          estimatedUnitPrice: 150,
        },
      ],
    },
    userId,
    logger,
    locale,
  );
  expect(created.success).toBe(true);
  if (!created.success) {
    throw new Error("requisition not created");
  }
  expect(created.data.estimatedTotal).toBe("2300.00");
  expect(created.data.currencyOut).toBe("EUR");
  return {
    id: created.data.requisitionId,
    number: created.data.requisitionNumber,
  };
}

async function decide(
  requisitionId: string,
  userId: string,
  decision: (typeof RequisitionDecision)[keyof typeof RequisitionDecision],
  note?: string,
): Promise<{ success: boolean; errorType?: string }> {
  const { RequisitionDecideRepository } =
    await import("./requisitions/[requisitionId]/decide/repository");
  const result = await RequisitionDecideRepository.decide(
    requisitionId,
    { decision, note },
    userId,
    logger,
    locale,
  );
  return result.success
    ? { success: true }
    : { success: false, errorType: result.errorType.errorKey };
}

test("purchase requests need another approver and turn into a draft order", async () => {
  const own = await createRequisition(approver, "Chairs");
  expect(own.number).toMatch(/^PR-\d{4}-0001$/);
  expect(
    (await decide(own.id, approver, RequisitionDecision.APPROVE)).success,
  ).toBe(false);

  const request = await createRequisition(requester, "Laptops");
  expect(request.number).toMatch(/^PR-\d{4}-0002$/);
  expect(
    (await decide(request.id, requester, RequisitionDecision.APPROVE)).success,
  ).toBe(false);
  expect(
    (await decide(request.id, approver, RequisitionDecision.REJECT)).success,
  ).toBe(false);
  expect(
    (await decide(request.id, approver, RequisitionDecision.APPROVE)).success,
  ).toBe(true);

  const { RequisitionDetailRepository } =
    await import("./requisitions/[requisitionId]/repository");
  const detail = await RequisitionDetailRepository.get(
    request.id,
    requester,
    logger,
    locale,
  );
  expect(detail.success && detail.data.canConvert).toBe(true);
  expect(detail.success && detail.data.requisition.decidedBy).toBe(
    "Adam Approver",
  );

  await pg.query(
    "insert into purchasing_vendor_prices(company_id, vendor_id, product_id, currency, price) values ($1, $2, $3, 'EUR', 900)",
    [company, vendorA, product],
  );
  const { RequisitionConvertRepository } =
    await import("./requisitions/[requisitionId]/convert/repository");
  const viewerTry = await RequisitionConvertRepository.convert(
    request.id,
    { target: ConvertTarget.ORDER },
    viewer,
    logger,
    locale,
  );
  expect(viewerTry.success).toBe(false);
  const converted = await RequisitionConvertRepository.convert(
    request.id,
    { target: ConvertTarget.ORDER },
    requester,
    logger,
    locale,
  );
  expect(converted.success).toBe(true);
  if (!converted.success) {
    return;
  }
  const order = await pg.query<{
    status: string;
    vendor_id: string;
    total: string;
  }>("select status, vendor_id, total from purchase_orders where id = $1", [
    converted.data.documentId,
  ]);
  expect(order.rows[0]).toMatchObject({
    status: PurchaseOrderStatus.DRAFT,
    vendor_id: vendorA,
  });
  expect(Number(order.rows[0]?.total)).toBe(2100);
  const lines = await pg.query<{ description: string; unit_price: string }>(
    "select description, unit_price from purchase_order_lines where po_id = $1 order by sort_order",
    [converted.data.documentId],
  );
  expect(
    lines.rows.map((line) => [line.description, Number(line.unit_price)]),
  ).toEqual([
    ["Laptop", 900],
    ["Docking station", 150],
  ]);
  const after = await pg.query<{ status: string; purchase_order_id: string }>(
    "select status, purchase_order_id from purchase_requisitions where id = $1",
    [request.id],
  );
  expect(after.rows[0]).toEqual({
    status: RequisitionStatus.ORDERED,
    purchase_order_id: converted.data.documentId,
  });
  const again = await RequisitionConvertRepository.convert(
    request.id,
    { target: ConvertTarget.ORDER },
    requester,
    logger,
    locale,
  );
  expect(again.success).toBe(false);

  const { RequisitionsRepository } =
    await import("./requisitions/list/repository");
  const mine = await RequisitionsRepository.list(
    { companyId: company, mine: true },
    requester,
    logger,
    locale,
  );
  expect(
    mine.success && mine.data.requisitions.map((row) => row.title),
  ).toEqual(["Laptops"]);
});

let awardedRfqId = "";

test("quote requests collect answers, rank them and award the best supplier", async () => {
  const request = await createRequisition(requester, "Monitors");
  expect(
    (await decide(request.id, approver, RequisitionDecision.APPROVE)).success,
  ).toBe(true);
  const { RequisitionConvertRepository } =
    await import("./requisitions/[requisitionId]/convert/repository");
  const converted = await RequisitionConvertRepository.convert(
    request.id,
    { target: ConvertTarget.RFQ, responseDue: day(7) },
    requester,
    logger,
    locale,
  );
  expect(converted.success).toBe(true);
  if (!converted.success) {
    return;
  }
  const rfqId = converted.data.documentId;
  awardedRfqId = rfqId;
  expect(converted.data.documentNumber).toMatch(/^RFQ-\d{4}-0001$/);

  const { RfqInviteRepository } =
    await import("./rfqs/[rfqId]/invite/repository");
  expect(
    (
      await RfqInviteRepository.invite(
        rfqId,
        { vendorId: foreignVendor },
        requester,
        logger,
        locale,
      )
    ).success,
  ).toBe(false);
  const invited = await RfqInviteRepository.invite(
    rfqId,
    { vendorId: vendorB },
    requester,
    logger,
    locale,
  );
  expect(invited.success && invited.data.invited).toBe(2);

  const { loadRfqLines } = await import("./rfqs/server");
  const { db } = await import("next-vibe/database");
  const [laptop, dock] = await loadRfqLines(db, rfqId);
  if (!laptop || !dock) {
    throw new Error("rfq lines missing");
  }
  const { RfqQuoteRepository } =
    await import("./rfqs/[rfqId]/quote/repository");
  const quote = (
    vendorId: string,
    prices: Array<{ rfqLineId: string; unitPrice?: number }>,
    leadTimeDays: number,
  ): ReturnType<typeof RfqQuoteRepository.quote> =>
    RfqQuoteRepository.quote(
      rfqId,
      { vendorId, prices, leadTimeDays, validUntil: day(30) },
      requester,
      logger,
      locale,
    );
  expect(
    (
      await quote(
        vendorA,
        [{ rfqLineId: crypto.randomUUID(), unitPrice: 1 }],
        5,
      )
    ).success,
  ).toBe(false);
  const firstA = await quote(
    vendorA,
    [{ rfqLineId: laptop.id, unitPrice: 950 }],
    10,
  );
  expect(firstA.success && firstA.data).toMatchObject({
    quoteTotal: "1900.00",
    quotedLines: 1,
    totalLines: 2,
    revision: 1,
  });
  const secondA = await quote(
    vendorA,
    [
      { rfqLineId: laptop.id, unitPrice: 940 },
      { rfqLineId: dock.id, unitPrice: 140 },
    ],
    10,
  );
  expect(secondA.success && secondA.data.revision).toBe(2);
  expect(secondA.success && secondA.data.quoteTotal).toBe("2160.00");
  const quoteB = await quote(
    vendorB,
    [
      { rfqLineId: laptop.id, unitPrice: 900.5 },
      { rfqLineId: dock.id, unitPrice: 150 },
    ],
    3,
  );
  expect(quoteB.success && quoteB.data.quoteTotal).toBe("2101.00");

  const { RfqCompareRepository } =
    await import("./rfqs/[rfqId]/compare/repository");
  const compared = await RfqCompareRepository.compare(
    rfqId,
    {},
    viewer,
    logger,
    locale,
  );
  expect(compared.success).toBe(true);
  if (!compared.success) {
    return;
  }
  expect(compared.data.canAward).toBe(false);
  expect(compared.data.recommendedVendorId).toBe(vendorB);
  expect(
    compared.data.rankings.map((ranking) => [ranking.vendorName, ranking.rank]),
  ).toEqual([
    ["Beta Trade", 1],
    ["Alpha Supply", 2],
  ]);
  expect(
    compared.data.lines.map((line) => [line.description, line.bestVendorName]),
  ).toEqual([
    ["Laptop", "Beta Trade"],
    ["Docking station", "Alpha Supply"],
  ]);
  const priceOnly = await RfqCompareRepository.compare(
    rfqId,
    { priceWeight: 0, leadTimeWeight: 0, performanceWeight: 0 },
    viewer,
    logger,
    locale,
  );
  expect(priceOnly.success).toBe(false);
  const fastest = await RfqCompareRepository.compare(
    rfqId,
    { priceWeight: 0, leadTimeWeight: 100, performanceWeight: 0 },
    viewer,
    logger,
    locale,
  );
  expect(fastest.success && fastest.data.rankings[0]?.weightedScore).toBe(100);

  const { RfqAwardRepository } =
    await import("./rfqs/[rfqId]/award/repository");
  const awarded = await RfqAwardRepository.award(
    rfqId,
    { vendorId: vendorB, savePrices: true, note: "Cheapest and fastest" },
    requester,
    logger,
    locale,
  );
  expect(awarded.success).toBe(true);
  if (!awarded.success) {
    return;
  }
  expect(awarded.data).toMatchObject({
    vendorName: "Beta Trade",
    total: "2101.00",
    currencyOut: "EUR",
    pricesSaved: 1,
  });
  const order = await pg.query<{ vendor_id: string; total: string }>(
    "select vendor_id, total from purchase_orders where id = $1",
    [awarded.data.purchaseOrderId],
  );
  expect(order.rows[0]?.vendor_id).toBe(vendorB);
  expect(Number(order.rows[0]?.total)).toBe(2101);
  const rfq = await pg.query<{ status: string; awarded_vendor_id: string }>(
    "select status, awarded_vendor_id from purchase_rfqs where id = $1",
    [rfqId],
  );
  expect(rfq.rows[0]).toEqual({
    status: RfqStatus.AWARDED,
    awarded_vendor_id: vendorB,
  });
  const requisition = await pg.query<{ status: string }>(
    "select status from purchase_requisitions where id = $1",
    [request.id],
  );
  expect(requisition.rows[0]?.status).toBe(RequisitionStatus.ORDERED);
  const prices = await pg.query<{ price: string; lead_time_days: number }>(
    "select price, lead_time_days from purchasing_vendor_prices where vendor_id = $1 and product_id = $2",
    [vendorB, product],
  );
  expect(
    prices.rows.map((row) => [Number(row.price), row.lead_time_days]),
  ).toEqual([[900.5, 3]]);
  const twice = await RfqAwardRepository.award(
    rfqId,
    { vendorId: vendorA },
    requester,
    logger,
    locale,
  );
  expect(twice.success).toBe(false);
  expect(!twice.success && twice.errorType.errorKey).toBe(
    ErrorResponseTypes.CONFLICT.errorKey,
  );
});

test("supplier performance scores deliveries, fill, billing and quote answers", async () => {
  expect(awardedRfqId).not.toBe("");
  const lateOrder = crypto.randomUUID();
  const onTimeOrder = crypto.randomUUID();
  const lateLine = crypto.randomUUID();
  const onTimeLine = crypto.randomUUID();
  const bill = crypto.randomUUID();
  await pg.exec(`
    insert into purchase_orders(id, company_id, vendor_id, po_number, status, currency, expected_delivery_date, created_at, confirmed_at, received_at)
      values ('${lateOrder}', '${company}', '${vendorA}', 'PO-T-1', '${PurchaseOrderStatus.PARTIALLY_RECEIVED}', 'EUR', '${day(-20)}', '${day(-30)}', '${day(-30)}', null),
             ('${onTimeOrder}', '${company}', '${vendorA}', 'PO-T-2', '${PurchaseOrderStatus.RECEIVED}', 'EUR', '${day(-10)}', '${day(-14)}', '${day(-14)}', '${day(-10)}');
    insert into purchase_order_lines(id, po_id, description, quantity, unit_price, quantity_received)
      values ('${lateLine}', '${lateOrder}', 'Paper', 10, 5, 8),
             ('${onTimeLine}', '${onTimeOrder}', 'Toner', 5, 40, 5);
    insert into purchase_receipts(po_id, received_by_user_id, received_at)
      values ('${lateOrder}', '${requester}', '${day(-18)}'),
             ('${onTimeOrder}', '${requester}', '${day(-10)}');
    insert into payment_bills(id, company_id, vendor_id, bill_date, status)
      values ('${bill}', '${company}', '${vendorA}', '${day(-5)}', 'enums.billStatus.APPROVED');
    insert into payment_bill_lines(bill_id, purchase_order_line_id, unit_price)
      values ('${bill}', '${lateLine}', 5), ('${bill}', '${onTimeLine}', 44);
  `);
  const { VendorPerformanceRepository } =
    await import("./vendor-performance/repository");
  const evaluated = await VendorPerformanceRepository.evaluate(
    { companyId: company, from: day(-60), to: day(0) },
    viewer,
    logger,
    locale,
  );
  expect(evaluated.success).toBe(true);
  if (!evaluated.success) {
    return;
  }
  expect(evaluated.data.rulesSaved).toBe(false);
  expect(evaluated.data.canEditRules).toBe(false);
  const alpha = evaluated.data.vendors.find((row) => row.vendorId === vendorA);
  expect(alpha).toMatchObject({
    vendorName: "Alpha Supply",
    orders: 2,
    deliveries: 2,
    onTimeRate: 0.5,
    fillRate: 13 / 15,
    billAccuracyRate: 0.5,
    responseRate: 1,
    avgLeadTimeDays: 4,
  });
  // 0.5*40 + 0.8667*30 + 0.5*20 + 1*10 = 66 of 100 -> watch.
  expect(alpha?.score).toBe(66);
  expect(alpha?.rating).toBe(VendorRating.WATCH);
  const beta = evaluated.data.vendors.find((row) => row.vendorId === vendorB);
  expect(beta).toMatchObject({ responseRate: 1, score: 100 });

  const { PurchasingFiguresRepository } =
    await import("../figures/repository");
  const figures = await PurchasingFiguresRepository.read(
    viewer,
    {
      companyId: company,
      figures: ["supplierPerformanceRanking", "supplierPerformanceByMonth"],
      range: {
        from: new Date(day(-60)),
        to: new Date(day(1)),
      },
    },
    logger,
    locale,
  );
  expect(figures.success).toBe(true);
  if (!figures.success) {
    return;
  }
  expect(figures.data.supplierPerformanceRanking?.rows).toEqual(
    evaluated.data.vendors.map(({ vendorId, rating: _rating, ...cells }) =>
      expect.objectContaining({
        key: vendorId,
        cells: expect.objectContaining(cells),
        link: {
          tool: "purchasing_vendor_vendorId_get_GET",
          urlPathParams: { vendorId },
        },
      }),
    ),
  );
  expect(figures.data.supplierPerformanceByMonth?.rows.map(({ cells }) => cells))
    .toEqual(evaluated.data.series);

  const { ScoreRulesRepository } =
    await import("./vendor-performance/rules/repository");
  const rules = {
    companyId: company,
    onTimeWeight: 100,
    fillRateWeight: 0,
    billAccuracyWeight: 0,
    responseWeight: 0,
    atRiskBelow: 60,
    watchBelow: 80,
    quotePriceWeight: 100,
    quoteLeadTimeWeight: 0,
    quotePerformanceWeight: 0,
  };
  expect(
    (await ScoreRulesRepository.save(rules, requester, logger, locale)).success,
  ).toBe(false);
  expect(
    (
      await ScoreRulesRepository.save(
        { ...rules, atRiskBelow: 90 },
        approver,
        logger,
        locale,
      )
    ).success,
  ).toBe(false);
  expect(
    (
      await ScoreRulesRepository.save(
        { ...rules, onTimeWeight: 0 },
        approver,
        logger,
        locale,
      )
    ).success,
  ).toBe(false);
  expect(
    (await ScoreRulesRepository.save(rules, approver, logger, locale)).success,
  ).toBe(true);
  const rescored = await VendorPerformanceRepository.evaluate(
    { companyId: company, from: day(-60), to: day(0), vendorId: vendorA },
    approver,
    logger,
    locale,
  );
  expect(rescored.success && rescored.data.rulesSaved).toBe(true);
  expect(rescored.success && rescored.data.canEditRules).toBe(true);
  expect(
    rescored.success &&
      rescored.data.vendors.map((row) => [row.score, row.rating]),
  ).toEqual([[50, VendorRating.AT_RISK]]);
  const backwards = await VendorPerformanceRepository.evaluate(
    { companyId: company, from: day(0), to: day(-1) },
    approver,
    logger,
    locale,
  );
  expect(backwards.success).toBe(false);
});
