/**
 * Pricelists on a real database: rule precedence (product before all
 * products, highest min quantity, validity), fixed price vs discount on the
 * list price, the company default for partners without a pricelist, one
 * default per currency, and the resolved price on new quote, sales order and
 * invoice lines. Cross-company access is refused.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { contactPartners } from "@/contacts/db";
import partnerUpdate from "@/contacts/partner/[partnerId]/update/definition";
import { paymentEstimates } from "@/payment/db";
import estimateCreate from "@/payment/estimate/create/definition";
import estimateLineAdd from "@/payment/estimate/line/add/definition";
import invoiceCreate from "@/payment/invoice/create/definition";
import invoiceLineAdd from "@/payment/invoice/line/add/definition";
import { productPrices } from "@/products/db";
import { VatTreatment } from "@/tax/compliance/enum";

import { salesOrders, salesPricelists } from "../db";
import orderLineAdd from "../order/[orderId]/lines/add/definition";
import orderCreate from "../order/create/definition";
import pricelistGet from "./[pricelistId]/get/definition";
import itemAdd from "./[pricelistId]/item/add/definition";
import itemRemove from "./[pricelistId]/item/[itemId]/remove/definition";
import pricelistUpdate from "./[pricelistId]/update/definition";
import pricelistCreate from "./create/definition";
import pricelistList from "./list/definition";
import { PricesRepository } from "./prices/repository";
import { PriceSource, resolveUnitPrice } from "./shared/pricing";
import {
  createSalesFixture,
  deleteSalesFixture,
  type SalesFixture,
} from "../tests/fixture";

const TIMEOUT = 60_000;
const DAY_MS = 86_400_000;

describe("sales pricelists", () => {
  let admin: JwtPrivatePayloadType;
  let outsider: JwtPrivatePayloadType;
  let fixture: SalesFixture;
  let foreign: SalesFixture;
  /** Product A = the stocked goods, product B = the service. */
  let productA: string;
  let productB: string;
  let vipId: string;
  let plainPartnerId: string;
  const cleanups: (() => Promise<void>)[] = [];

  beforeAll(async () => {
    admin = await resolveTestAdminUser();
    const tag = crypto.randomUUID().slice(0, 8);
    const outsiderUser = await createTestUser(
      `pricelist-outsider-${tag}@example.com`,
      "Pricelist Outsider",
    );
    expect(outsiderUser.success).toBe(true);
    if (!outsiderUser.success) {
      return;
    }
    outsider = outsiderUser.data.user;
    cleanups.push(() => deleteTestUser(outsiderUser.data.user.id));

    const created = await createSalesFixture({
      ownerUserId: admin.id,
      name: `Pricelist test ${tag}`,
    });
    expect(created).not.toBeNull();
    if (!created) {
      return;
    }
    fixture = created;
    cleanups.unshift(() => deleteSalesFixture(created.companyId));
    const other = await createSalesFixture({
      ownerUserId: outsider.id,
      name: `Pricelist foreign ${tag}`,
      withChart: false,
    });
    expect(other).not.toBeNull();
    if (!other) {
      return;
    }
    foreign = other;
    cleanups.unshift(() => deleteSalesFixture(other.companyId));

    productA = fixture.goodsProductId;
    productB = fixture.serviceProductId;
    // List price 100.00 EUR for both products.
    await db.insert(productPrices).values([
      { productId: productA, currency: "EUR", price: 100, tierName: "standard" },
      { productId: productB, currency: "EUR", price: 100, tierName: "standard" },
    ]);
    const [plain] = await db
      .insert(contactPartners)
      .values({
        companyId: fixture.companyId,
        name: "Plain Customer GmbH",
        isCustomer: true,
      })
      .returning({ id: contactPartners.id });
    plainPartnerId = plain?.id ?? "";
  }, TIMEOUT);

  afterAll(async () => {
    for (const cleanup of cleanups) {
      await cleanup();
    }
  }, TIMEOUT);

  const addItem = (
    pricelistId: string,
    data: {
      productId?: string;
      minQuantity?: number;
      fixedPrice?: number;
      discountPercent?: number;
      validFrom?: Date;
      validTo?: Date;
    },
    user: JwtPrivatePayloadType = admin,
  ) =>
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: itemAdd.POST,
      urlPathParams: { pricelistId },
      data: { minQuantity: 1, sortOrder: 0, ...data },
      user,
    });

  const resolve = (partnerId: string, productId: string, quantity: number) =>
    resolveUnitPrice(db, {
      companyId: fixture.companyId,
      userId: admin.id,
      partnerId,
      productId,
      quantity,
      currency: "EUR",
    });

  it(
    "resolves VIP prices: product rule first, highest min quantity, expired rules ignored",
    async () => {
      const created = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: pricelistCreate.POST,
        data: {
          companyId: fixture.companyId,
          name: "VIP",
          currency: "EUR",
          isDefault: false,
        },
        user: admin,
      });
      expect(created.success).toBe(true);
      if (!created.success) {
        return;
      }
      vipId = created.data.pricelist.id;

      const rules = [
        await addItem(vipId, { productId: productA, fixedPrice: 80 }),
        await addItem(vipId, { discountPercent: 10 }),
        await addItem(vipId, {
          productId: productA,
          minQuantity: 10,
          fixedPrice: 70,
        }),
        // Would win for A at qty 1, but it ended yesterday.
        await addItem(vipId, {
          productId: productA,
          fixedPrice: 50,
          minQuantity: 2,
          validFrom: new Date(Date.now() - 30 * DAY_MS),
          validTo: new Date(Date.now() - 2 * DAY_MS),
        }),
      ];
      expect(rules.every((rule) => rule.success)).toBe(true);
      // A rule needs exactly one of fixed price and discount.
      const both = await addItem(vipId, { fixedPrice: 1, discountPercent: 1 });
      expect(both.success).toBe(false);

      const assigned = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: partnerUpdate.PATCH,
        urlPathParams: { partnerId: fixture.partnerId },
        data: { pricelistId: vipId },
        user: admin,
      });
      expect(assigned.success).toBe(true);

      const a1 = await resolve(fixture.partnerId, productA, 1);
      expect(a1).toMatchObject({
        unitPrice: 80,
        source: PriceSource.PRICELIST_FIXED,
        pricelistId: vipId,
      });
      expect(await resolve(fixture.partnerId, productB, 1)).toMatchObject({
        unitPrice: 90,
        discountPercent: 10,
        source: PriceSource.PRICELIST_DISCOUNT,
      });
      expect((await resolve(fixture.partnerId, productA, 10))?.unitPrice).toBe(
        70,
      );
      expect((await resolve(fixture.partnerId, productA, 9))?.unitPrice).toBe(
        80,
      );
      // Without any pricelist: the list price.
      expect(await resolve(plainPartnerId, productB, 1)).toMatchObject({
        unitPrice: 100,
        source: PriceSource.LIST_PRICE,
      });

      const record = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: pricelistGet.GET,
        urlPathParams: { pricelistId: vipId },
        user: admin,
      });
      expect(record.success && record.data.items.length).toBe(4);
      // Product rules come first, the highest min quantity on top.
      expect(record.success && record.data.items[0]?.fixedPrice).toBe(70);
    },
    TIMEOUT,
  );

  it(
    "tells a form the same prices as the ones saved, and nothing to outsiders",
    async () => {
      const ask = (userId: string) =>
        PricesRepository.prices(
          userId,
          {
            companyId: fixture.companyId,
            pricelistId: vipId,
            currency: "EUR",
            items: [
              { productId: productA, quantity: 1 },
              { productId: productB, quantity: 1 },
              { productId: foreign.goodsProductId, quantity: 1 },
            ],
          },
          createEndpointLogger(false, defaultLocale),
          defaultLocale,
        );
      const mine = await ask(admin.id);
      expect(mine.success).toBe(true);
      if (mine.success) {
        const [ruled, discounted, unknown] = mine.data.prices;
        expect(Number(ruled?.unitPrice)).toBe(80);
        expect(Number(discounted?.unitPrice)).toBe(90);
        expect(ruled?.pricelistName).toBe("VIP");
        // Products of another company stay unnamed and without a price.
        expect(unknown?.productName).toBeNull();
        expect(unknown?.unitPrice).toBeNull();
      }
      expect((await ask(outsider.id)).success).toBe(false);
    },
    TIMEOUT,
  );

  it(
    "applies the company default to partners without a pricelist, one default per currency",
    async () => {
      const first = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: pricelistCreate.POST,
        data: {
          companyId: fixture.companyId,
          name: "Standard",
          currency: "EUR",
          isDefault: true,
        },
        user: admin,
      });
      const second = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: pricelistCreate.POST,
        data: {
          companyId: fixture.companyId,
          name: "Standard 2027",
          currency: "EUR",
          isDefault: false,
        },
        user: admin,
      });
      expect(first.success && second.success).toBe(true);
      if (!first.success || !second.success) {
        return;
      }
      const standardId = first.data.pricelist.id;
      expect((await addItem(standardId, { discountPercent: 5 })).success).toBe(
        true,
      );
      expect(await resolve(plainPartnerId, productB, 1)).toMatchObject({
        unitPrice: 95,
        pricelistId: standardId,
      });
      // The VIP partner keeps its own pricelist.
      expect((await resolve(fixture.partnerId, productB, 1))?.unitPrice).toBe(
        90,
      );

      const promoted = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: pricelistUpdate.PATCH,
        urlPathParams: { pricelistId: second.data.pricelist.id },
        data: { isDefault: true },
        user: admin,
      });
      expect(promoted.success).toBe(true);
      const defaults = await db
        .select({ id: salesPricelists.id })
        .from(salesPricelists)
        .where(eq(salesPricelists.isDefault, true));
      const ours = defaults.filter((row) =>
        [standardId, second.data.pricelist.id].includes(row.id),
      );
      expect(ours.map((row) => row.id)).toEqual([second.data.pricelist.id]);
      // The new default has no rules yet: the list price applies.
      expect((await resolve(plainPartnerId, productB, 1))?.unitPrice).toBe(
        100,
      );

      const list = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: pricelistList.GET,
        data: { companyId: fixture.companyId },
        user: admin,
      });
      expect(list.success && list.data.pricelists.length).toBe(3);
    },
    TIMEOUT,
  );

  it(
    "gives new sales order, quote and invoice lines the resolved price; a typed price wins",
    async () => {
      const order = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: orderCreate.POST,
        data: {
          companyId: fixture.companyId,
          partnerId: fixture.partnerId,
          lines: [],
        },
        user: admin,
      });
      expect(order.success).toBe(true);
      if (!order.success) {
        return;
      }
      const orderId = order.data.order.id;
      const [orderRow] = await db
        .select({ pricelistId: salesOrders.pricelistId })
        .from(salesOrders)
        .where(eq(salesOrders.id, orderId));
      expect(orderRow?.pricelistId).toBe(vipId);

      const soLine = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: orderLineAdd.POST,
        urlPathParams: { orderId },
        data: {
          productId: productA,
          description: "Steel bracket",
          quantity: 2,
          discountPercent: 0,
          taxRate: 0.19,
        },
        user: admin,
      });
      expect(soLine.success).toBe(true);
      // 2 x 80.00 net, 30.40 VAT.
      expect(soLine.success && soLine.data.order).toMatchObject({
        subtotal: 160,
        taxAmount: 30.4,
        total: 190.4,
      });
      const typed = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: orderLineAdd.POST,
        urlPathParams: { orderId },
        data: {
          productId: productA,
          description: "Steel bracket, agreed price",
          quantity: 1,
          unitPrice: 77,
          discountPercent: 0,
          taxRate: 0,
        },
        user: admin,
      });
      expect(typed.success && typed.data.order.subtotal).toBe(237);
      // No product and no price: refused.
      const blank = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: orderLineAdd.POST,
        urlPathParams: { orderId },
        data: {
          description: "Something",
          quantity: 1,
          discountPercent: 0,
          taxRate: 0,
        },
        user: admin,
      });
      expect(blank.success).toBe(false);

      const quote = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: estimateCreate.POST,
        data: {
          companyId: fixture.companyId,
          partnerId: fixture.partnerId,
          lines: [],
        },
        user: admin,
      });
      expect(quote.success).toBe(true);
      if (!quote.success) {
        return;
      }
      const estimateId = quote.data.estimate.id;
      const [estimateRow] = await db
        .select({ pricelistId: paymentEstimates.pricelistId })
        .from(paymentEstimates)
        .where(eq(paymentEstimates.id, estimateId));
      expect(estimateRow?.pricelistId).toBe(vipId);
      const quoteLine = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: estimateLineAdd.POST,
        data: {
          estimateId,
          productId: productA,
          description: "Steel bracket, volume",
          quantity: 10,
          taxRate: 0,
        },
        user: admin,
      });
      expect(quoteLine.success).toBe(true);
      expect(quoteLine.success && quoteLine.data.line.unitPrice).toBe(70);
      expect(quoteLine.success && quoteLine.data.line.lineTotal).toBe(700);

      const invoice = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: invoiceCreate.POST,
        data: {
          companyId: fixture.companyId,
          partnerId: fixture.partnerId,
          vatTreatment: VatTreatment.DOMESTIC,
        },
        user: admin,
      });
      expect(invoice.success).toBe(true);
      if (!invoice.success) {
        return;
      }
      const invoiceLine = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: invoiceLineAdd.POST,
        data: {
          invoiceId: invoice.data.invoice.id,
          productId: productB,
          description: "Installation",
          quantity: 1,
          taxRate: 0.19,
        },
        user: admin,
      });
      expect(invoiceLine.success).toBe(true);
      expect(invoiceLine.success && invoiceLine.data.line).toMatchObject({
        unitPrice: 90,
        taxAmount: 17.1,
        lineTotal: 107.1,
      });
    },
    TIMEOUT,
  );

  it(
    "refuses other companies' pricelists",
    async () => {
      const intruder = await addItem(vipId, { fixedPrice: 1 }, outsider);
      expect(intruder.success).toBe(false);
      if (!intruder.success) {
        expect(intruder.errorType).toBe(ErrorResponseTypes.FORBIDDEN);
      }
      const view = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: pricelistGet.GET,
        urlPathParams: { pricelistId: vipId },
        user: outsider,
      });
      expect(view.success).toBe(false);
      // Our partner cannot point at another company's pricelist.
      const [foreignList] = await db
        .insert(salesPricelists)
        .values({ companyId: foreign.companyId, name: "Foreign", currency: "EUR" })
        .returning({ id: salesPricelists.id });
      const foreignAssign = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: partnerUpdate.PATCH,
        urlPathParams: { partnerId: fixture.partnerId },
        data: { pricelistId: foreignList?.id },
        user: admin,
      });
      expect(foreignAssign.success).toBe(false);
      if (!foreignAssign.success) {
        expect(foreignAssign.errorType).toBe(ErrorResponseTypes.NOT_FOUND);
      }
      // Even if one were set directly, resolution ignores it.
      await db
        .update(contactPartners)
        .set({ pricelistId: foreignList?.id })
        .where(eq(contactPartners.id, plainPartnerId));
      expect((await resolve(plainPartnerId, productB, 1))?.pricelistId).not.toBe(
        foreignList?.id,
      );
      // Removing a rule of our pricelist through a foreign one fails too.
      const record = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: pricelistGet.GET,
        urlPathParams: { pricelistId: vipId },
        user: admin,
      });
      const itemId = record.success ? (record.data.items[0]?.id ?? "") : "";
      const removed = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: itemRemove.POST,
        urlPathParams: { pricelistId: vipId, itemId },
        user: outsider,
      });
      expect(removed.success).toBe(false);
    },
    TIMEOUT,
  );
});
