/**
 * Vendor prices, reorder rules and replenishment on a real database, through
 * the endpoints: preferred vendor wins, suggested quantity and arrival date,
 * one draft order per vendor, no double order on a second run, products
 * without a vendor flagged and refused, PO line price defaults, one preferred
 * vendor per product, cross-company and read-only access.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { eq, sql } from "drizzle-orm";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";
import { catalogProducts } from "@/products/db";
import { ProductType } from "@/products/enum";
import { purchaseOrderLines, purchaseOrders } from "@/purchasing/db";
import orderGet from "@/purchasing/order/[poId]/get/definition";
import orderCreate from "@/purchasing/order/create/definition";
import lineAdd from "@/purchasing/order/line/add/definition";
import priceUpdate from "@/purchasing/vendor-price/[priceId]/update/definition";
import priceCreate from "@/purchasing/vendor-price/create/definition";
import priceList from "@/purchasing/vendor-price/list/definition";
import { addDays, calendarDay } from "@/purchasing/vendor-price/pick";

import { stockLevels, warehouses } from "../db";
import ruleList from "../reorder-rule/list/definition";
import ruleSet from "../reorder-rule/set/definition";
import replenishment from "../replenishment/definition";
import replenishmentOrder from "../replenishment/order/definition";
import { contactPartners } from "@/contacts/db";

const TIMEOUT = 60_000;

type MemberRole = (typeof CompanyMemberRole)[keyof typeof CompanyMemberRole];

async function createCompany(
  ownerUserId: string,
  name: string,
  members: { userId: string; role: MemberRole }[] = [],
): Promise<string> {
  const [company] = await db
    .insert(companies)
    .values({
      name,
      type: CompanyType.B2B,
      ownerUserId,
      currency: "EUR",
      country: "DE",
      email: "replenishment-test@example.com",
    })
    .returning({ id: companies.id });
  if (!company) {
    return "";
  }
  await db.insert(companyMembers).values(
    [{ userId: ownerUserId, role: CompanyMemberRole.OWNER }, ...members].map(
      (member) => ({
        companyId: company.id,
        userId: member.userId,
        role: member.role,
        invitedByUserId: ownerUserId,
        isActive: true,
      }),
    ),
  );
  return company.id;
}

/** Delete everything the company and the flows created. Safe twice. */
async function deleteCompany(companyId: string): Promise<void> {
  const statements = [
    sql`delete from purchase_orders where company_id = ${companyId}`,
    sql`delete from purchasing_vendor_prices where company_id = ${companyId}`,
    sql`delete from contact_partners where company_id = ${companyId}`,
    sql`delete from stock_levels where warehouse_id in (select id from warehouses where company_id = ${companyId})`,
    sql`delete from warehouses where company_id = ${companyId}`,
    sql`delete from catalog_products where company_id = ${companyId}`,
    sql`delete from company_members where company_id = ${companyId}`,
  ];
  for (const statement of statements) {
    await db.execute(statement);
  }
  await db.delete(companies).where(eq(companies.id, companyId));
}

describe("Vendor prices and replenishment", () => {
  let admin: JwtPrivatePayloadType;
  let viewer: JwtPrivatePayloadType;
  let outsider: JwtPrivatePayloadType;
  const cleanups: (() => Promise<void>)[] = [];
  const ids = {
    company: "",
    foreignCompany: "",
    warehouse: "",
    productA: "",
    productC: "",
    vendorA: "",
    vendorB: "",
    priceA: "",
    priceB: "",
    levelA: "",
    levelC: "",
  };
  const today = calendarDay(new Date());

  beforeAll(async () => {
    admin = await resolveTestAdminUser();
    const tag = crypto.randomUUID().slice(0, 8);
    const viewerUser = await createTestUser(
      `replenish-viewer-${tag}@example.com`,
      "Replenish Viewer",
    );
    const outsiderUser = await createTestUser(
      `replenish-outsider-${tag}@example.com`,
      "Replenish Outsider",
    );
    expect(viewerUser.success && outsiderUser.success).toBe(true);
    if (!viewerUser.success || !outsiderUser.success) {
      return;
    }
    viewer = viewerUser.data.user;
    outsider = outsiderUser.data.user;
    cleanups.push(() => deleteTestUser(viewerUser.data.user.id));
    cleanups.push(() => deleteTestUser(outsiderUser.data.user.id));

    ids.company = await createCompany(admin.id, `Replenish test ${tag}`, [
      { userId: viewer.id, role: CompanyMemberRole.VIEWER },
    ]);
    ids.foreignCompany = await createCompany(
      outsider.id,
      `Replenish foreign ${tag}`,
    );
    cleanups.unshift(() => deleteCompany(ids.company));
    cleanups.unshift(() => deleteCompany(ids.foreignCompany));

    const [warehouse] = await db
      .insert(warehouses)
      .values({ companyId: ids.company, name: "Warehouse W", code: "W" })
      .returning({ id: warehouses.id });
    const products = await db
      .insert(catalogProducts)
      .values([
        {
          companyId: ids.company,
          ownerUserId: admin.id,
          name: "Product A",
          sku: `A-${tag}`,
          type: ProductType.PHYSICAL,
        },
        {
          companyId: ids.company,
          ownerUserId: admin.id,
          name: "Product C",
          sku: `C-${tag}`,
          type: ProductType.PHYSICAL,
        },
      ])
      .returning({ id: catalogProducts.id });
    const vendors = await db
      .insert(contactPartners)
      .values([
        { isVendor: true, companyId: ids.company, name: "Vendor A", code: `VA-${tag}` },
        { isVendor: true, companyId: ids.company, name: "Vendor B", code: `VB-${tag}` },
      ])
      .returning({ id: contactPartners.id });
    ids.warehouse = warehouse?.id ?? "";
    ids.productA = products[0]?.id ?? "";
    ids.productC = products[1]?.id ?? "";
    ids.vendorA = vendors[0]?.id ?? "";
    ids.vendorB = vendors[1]?.id ?? "";
  }, TIMEOUT);

  afterAll(async () => {
    for (const cleanup of cleanups) {
      await cleanup();
    }
  }, TIMEOUT);

  const createPrice = (
    data: {
      vendorId: string;
      productId: string;
      price: number;
      currency?: string;
      minQuantity?: number;
      leadTimeDays?: number;
      isPreferred?: boolean;
      validTo?: Date;
    },
    user: JwtPrivatePayloadType = admin,
  ) =>
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: priceCreate.POST,
      data: { companyId: ids.company, ...data },
      user,
    });

  const setRule = (
    productId: string,
    reorderPoint: number,
    reorderQuantity: number,
    user: JwtPrivatePayloadType = admin,
  ) =>
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: ruleSet.POST,
      data: { warehouseId: ids.warehouse, productId, reorderPoint, reorderQuantity },
      user,
    });

  const report = (user: JwtPrivatePayloadType = admin, companyId = ids.company) =>
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: replenishment.GET,
      data: { companyId },
      user,
    });

  const order = (
    data: { stockLevelIds?: string[] } = {},
    user: JwtPrivatePayloadType = admin,
  ) =>
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: replenishmentOrder.POST,
      data: { companyId: ids.company, ...data },
      user,
    });

  it(
    "sets vendor prices and reorder rules, creating the stock level",
    async () => {
      const a = await createPrice({
        vendorId: ids.vendorA,
        productId: ids.productA,
        price: 8,
        minQuantity: 1,
        leadTimeDays: 3,
      });
      const b = await createPrice({
        vendorId: ids.vendorB,
        productId: ids.productA,
        price: 9.5,
        minQuantity: 10,
        leadTimeDays: 7,
        isPreferred: true,
      });
      expect(a.success && b.success).toBe(true);
      if (!a.success || !b.success) {
        return;
      }
      expect(a.data.vendorPrice).toMatchObject({
        currency: "EUR",
        price: 8,
        isPreferred: false,
      });
      ids.priceA = a.data.vendorPrice.id;
      ids.priceB = b.data.vendorPrice.id;

      const ruleA = await setRule(ids.productA, 20, 50);
      const ruleC = await setRule(ids.productC, 10, 5);
      expect(ruleA.success && ruleC.success).toBe(true);
      if (!ruleA.success || !ruleC.success) {
        return;
      }
      expect(ruleA.data.rule).toMatchObject({
        onHand: 0,
        reorderPoint: 20,
        reorderQuantity: 50,
      });
      ids.levelA = ruleA.data.rule.id;
      ids.levelC = ruleC.data.rule.id;
      // Setting the rule again updates the same stock level row.
      const again = await setRule(ids.productA, 20, 50);
      expect(again.success && again.data.rule.id).toBe(ids.levelA);
      await db
        .update(stockLevels)
        .set({ quantityOnHand: 5 })
        .where(eq(stockLevels.id, ids.levelA));

      const rules = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: ruleList.GET,
        data: { companyId: ids.company },
        user: viewer,
      });
      expect(rules.success).toBe(true);
      if (!rules.success) {
        return;
      }
      expect(rules.data.canWrite).toBe(false);
      expect(
        rules.data.rules.map((rule) => [
          rule.productName,
          rule.onHand,
          rule.reorderPoint,
          rule.belowMinimum,
        ]),
      ).toEqual([
        ["Product A", 5, 20, true],
        ["Product C", 0, 10, true],
      ]);
    },
    TIMEOUT,
  );

  it(
    "suggests 50 from the preferred vendor B with the arrival date, and flags product C",
    async () => {
      const result = await report(viewer);
      expect(result.success).toBe(true);
      if (!result.success) {
        return;
      }
      expect(result.data.canWrite).toBe(false);
      const rowA = result.data.rows.find((row) => row.id === ids.levelA);
      const rowC = result.data.rows.find((row) => row.id === ids.levelC);
      expect(rowA).toMatchObject({
        productName: "Product A",
        onHand: 5,
        onOrder: 0,
        projected: 5,
        reorderPoint: 20,
        suggestedQuantity: 50,
        vendorId: ids.vendorB,
        vendorName: "Vendor B",
        vendorPriceId: ids.priceB,
        unitPrice: 9.5,
        currency: "EUR",
        leadTimeDays: 7,
        expectedDate: addDays(today, 7),
        noVendor: false,
      });
      expect(rowC).toMatchObject({
        suggestedQuantity: 10,
        vendorId: null,
        unitPrice: null,
        expectedDate: null,
        noVendor: true,
      });

      const onlyNoVendor = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: replenishment.GET,
        data: { companyId: ids.company, noVendor: true },
        user: admin,
      });
      expect(
        onlyNoVendor.success && onlyNoVendor.data.rows.map((row) => row.id),
      ).toEqual([ids.levelC]);
      const byVendor = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: replenishment.GET,
        data: { companyId: ids.company, vendorId: ids.vendorB },
        user: admin,
      });
      expect(byVendor.success && byVendor.data.rows.map((row) => row.id)).toEqual(
        [ids.levelA],
      );
    },
    TIMEOUT,
  );

  it(
    "refuses to order a selected product without a vendor, naming it",
    async () => {
      const refused = await order({ stockLevelIds: [ids.levelA, ids.levelC] });
      expect(!refused.success && refused.errorType).toBe(
        ErrorResponseTypes.VALIDATION_ERROR,
      );
      expect(!refused.success && refused.message).toContain("Product C");
      const [drafts] = await db
        .select({ value: sql<number>`count(*)`.mapWith(Number) })
        .from(purchaseOrders)
        .where(eq(purchaseOrders.companyId, ids.company));
      expect(drafts?.value).toBe(0);
    },
    TIMEOUT,
  );

  it(
    "creates one draft PO for vendor B with 50 at B's price, and a second run orders nothing",
    async () => {
      // Two clicks at once: whichever acquires the lock second sees the order.
      const [first, parallel] = await Promise.all([order(), order()]);
      expect(first.success).toBe(true);
      expect(parallel.success).toBe(true);
      if (!first.success || !parallel.success) {
        return;
      }
      const orders = [...first.data.orders, ...parallel.data.orders];
      expect(orders).toHaveLength(1);
      expect(orders[0]).toMatchObject({
        vendorName: "Vendor B",
        warehouseName: "Warehouse W",
        lineCount: 1,
        total: 475,
        currency: "EUR",
      });
      expect(first.data.withoutVendor).toEqual([
        { productName: "Product C", warehouseName: "Warehouse W" },
      ]);
      const poId = orders[0]?.poId ?? "";
      const [po] = await db
        .select()
        .from(purchaseOrders)
        .where(eq(purchaseOrders.id, poId));
      expect(po).toMatchObject({
        status: "enums.poStatus.draft",
        vendorId: ids.vendorB,
        deliveryWarehouseId: ids.warehouse,
        currency: "EUR",
        total: 475,
      });
      expect(po?.expectedDeliveryDate?.toISOString().slice(0, 10)).toBe(
        addDays(today, 7),
      );
      const lines = await db
        .select()
        .from(purchaseOrderLines)
        .where(eq(purchaseOrderLines.poId, poId));
      expect(
        lines.map((line) => [line.productId, line.quantity, line.unitPrice]),
      ).toEqual([[ids.productA, 50, 9.5]]);

      const after = await report();
      expect(after.success).toBe(true);
      if (!after.success) {
        return;
      }
      expect(after.data.rows.map((row) => row.id)).toEqual([ids.levelC]);

      const second = await order();
      expect(second.success && second.data.orders).toEqual([]);
      const [count] = await db
        .select({ value: sql<number>`count(*)`.mapWith(Number) })
        .from(purchaseOrders)
        .where(eq(purchaseOrders.companyId, ids.company));
      expect(count?.value).toBe(1);
    },
    TIMEOUT,
  );

  it(
    "defaults PO prices and flags vendor-tier discrepancies on review",
    async () => {
      const tier = await createPrice({
        vendorId: ids.vendorA,
        productId: ids.productA,
        price: 7,
        minQuantity: 100,
      });
      expect(tier.success).toBe(true);
      const created = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: orderCreate.POST,
        data: {
          companyId: ids.company,
          vendorId: ids.vendorA,
          currency: "EUR",
        },
        user: admin,
      });
      expect(created.success).toBe(true);
      if (!created.success) {
        return;
      }
      const poId = created.data.result.id;
      const add = (quantity: number, unitPrice?: number) =>
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: lineAdd.POST,
          data: {
            poId,
            productId: ids.productA,
            itemDescription: "Product A",
            quantity,
            unitPrice,
          },
          user: admin,
        });
      const small = await add(5);
      const large = await add(120);
      const manual = await add(1, 11);
      expect(small.success && large.success && manual.success).toBe(true);
      const lines = await db
        .select({
          quantity: purchaseOrderLines.quantity,
          unitPrice: purchaseOrderLines.unitPrice,
        })
        .from(purchaseOrderLines)
        .where(eq(purchaseOrderLines.poId, poId));
      expect(
        lines
          .map((line) => [line.quantity, line.unitPrice])
          .toSorted((x, y) => (x[0] ?? 0) - (y[0] ?? 0)),
      ).toEqual([
        [1, 11],
        [5, 8],
        [120, 7],
      ]);

      // These prices are for another vendor, another currency, or an expired day.
      for (const price of [
        { vendorId: ids.vendorB },
        { vendorId: ids.vendorA, currency: "USD" },
        { vendorId: ids.vendorA, validTo: new Date("2020-01-01") },
      ]) {
        const irrelevant = await createPrice({
          productId: ids.productC,
          price: 4,
          ...price,
        });
        expect(irrelevant.success).toBe(true);
      }

      // No applicable tier and no explicit price: refused.
      const noPrice = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: lineAdd.POST,
        data: {
          poId,
          productId: ids.productC,
          itemDescription: "Product C",
          quantity: 1,
        },
        user: admin,
      });
      expect(!noPrice.success && noPrice.errorType).toBe(
        ErrorResponseTypes.VALIDATION_ERROR,
      );

      const higherTierOverride = await add(100, 7.0001);
      const noApplicableTier = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: lineAdd.POST,
        data: {
          poId,
          productId: ids.productC,
          itemDescription: "Product C",
          quantity: 2,
          unitPrice: 3,
        },
        user: admin,
      });
      expect(higherTierOverride.success && noApplicableTier.success).toBe(true);

      const reviewed = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: orderGet.GET,
        urlPathParams: { poId },
        data: undefined,
        user: viewer,
      });
      expect(reviewed.success).toBe(true);
      if (!reviewed.success) {
        return;
      }
      expect(
        reviewed.data.result.lines.map((line) => [
          line.quantity,
          line.unitPrice,
          line.expectedVendorTierUnitPrice,
        ]),
      ).toEqual([
        [5, 8, undefined],
        [120, 7, undefined],
        [1, 11, 8],
        [100, 7.0001, 7],
        [2, 3, undefined],
      ]);
    },
    TIMEOUT,
  );

  it(
    "keeps one preferred vendor per product",
    async () => {
      const promoted = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: priceUpdate.PATCH,
        urlPathParams: { priceId: ids.priceA },
        data: { isPreferred: true },
        user: admin,
      });
      expect(promoted.success).toBe(true);
      const list = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: priceList.GET,
        data: { companyId: ids.company, productId: ids.productA },
        user: admin,
      });
      expect(list.success).toBe(true);
      if (!list.success) {
        return;
      }
      expect(
        list.data.prices
          .filter((price) => price.isPreferred)
          .map((price) => price.id),
      ).toEqual([ids.priceA]);
      expect(list.data.prices).toHaveLength(3);
    },
    TIMEOUT,
  );

  it(
    "refuses other companies and read-only members",
    async () => {
      const foreignReport = await report(outsider, ids.company);
      expect(!foreignReport.success && foreignReport.errorType).toBe(
        ErrorResponseTypes.FORBIDDEN,
      );
      const foreignUpdate = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: priceUpdate.PATCH,
        urlPathParams: { priceId: ids.priceB },
        data: { price: 1 },
        user: outsider,
      });
      expect(!foreignUpdate.success && foreignUpdate.errorType).toBe(
        ErrorResponseTypes.FORBIDDEN,
      );
      const foreignRule = await setRule(ids.productA, 1, 1, outsider);
      expect(!foreignRule.success && foreignRule.errorType).toBe(
        ErrorResponseTypes.FORBIDDEN,
      );
      // A vendor of another company cannot be priced in this one.
      const [foreignVendor] = await db
        .insert(contactPartners)
        .values({ isVendor: true, companyId: ids.foreignCompany, name: "Foreign vendor" })
        .returning({ id: contactPartners.id });
      const crossVendor = await createPrice({
        vendorId: foreignVendor?.id ?? "",
        productId: ids.productA,
        price: 1,
      });
      expect(!crossVendor.success && crossVendor.errorType).toBe(
        ErrorResponseTypes.NOT_FOUND,
      );

      const viewerPrice = await createPrice(
        { vendorId: ids.vendorA, productId: ids.productA, price: 1 },
        viewer,
      );
      const viewerRule = await setRule(ids.productA, 1, 1, viewer);
      const viewerOrder = await order({}, viewer);
      for (const refused of [viewerPrice, viewerRule, viewerOrder]) {
        expect(!refused.success && refused.errorType).toBe(
          ErrorResponseTypes.FORBIDDEN,
        );
      }
      const [level] = await db
        .select({ reorderPoint: stockLevels.reorderPoint })
        .from(stockLevels)
        .where(eq(stockLevels.id, ids.levelA));
      expect(level?.reorderPoint).toBe(20);
    },
    TIMEOUT,
  );
});
