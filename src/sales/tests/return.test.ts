/**
 * Goods come back, on a real database: stock at its original cost, the cost
 * entry reversed, credit notes that add up to the invoice to the cent, a
 * replacement that reopens the order, and refusals that change nothing.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { and, eq, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { journalEntryLines } from "@/chart-of-accounts/db";
import { LineType } from "@/chart-of-accounts/enum";
import { getInvoiceOpenBalanceParts } from "@/finance/document-balance";
import { stockLevels, warehouses } from "@/inventory/db";
import { paymentInvoices } from "@/payment/db";
import sendDefinition from "@/payment/invoice/[invoiceId]/send/definition";

import {
  SaleStepKind,
  SaleStepStatus,
  SalesInvoiceMode,
  SalesInvoiceStatus,
  SalesOrderStatus,
  SalesReturnSettlement,
} from "../enum";
import confirmDefinition from "../order/[orderId]/confirm/definition";
import deliverDefinition from "../order/[orderId]/deliver/definition";
import getDefinition, {
  type SalesOrderGetResponseOutput,
} from "../order/[orderId]/get/definition";
import invoiceDefinition from "../order/[orderId]/invoice/definition";
import returnDefinition, {
  type SalesOrderReturnRequestOutput,
} from "../order/[orderId]/return/definition";
import createDefinition from "../order/create/definition";
import trailDefinition from "../trail/definition";
import {
  createSalesFixture,
  deleteSalesFixture,
  type SalesFixture,
  STOCK_ON_HAND,
  STOCK_UNIT_COST,
} from "./fixture";

const TIMEOUT = 90_000;
// 19 % of 9.99 does not end on a cent: partial credits must still add up.
const PRICE = 9.99;

describe("sales returns", () => {
  let admin: JwtPrivatePayloadType;
  let fixture: SalesFixture;
  const cleanups: (() => Promise<void>)[] = [];

  beforeAll(async () => {
    admin = await resolveTestAdminUser();
    const created = await createSalesFixture({
      ownerUserId: admin.id,
      name: `Sales test return ${crypto.randomUUID().slice(0, 8)}`,
    });
    expect(created).not.toBeNull();
    if (created) {
      fixture = created;
      cleanups.push(() => deleteSalesFixture(created.companyId));
    }
  }, TIMEOUT);

  afterAll(async () => {
    for (const cleanup of cleanups) {
      await cleanup();
    }
  }, TIMEOUT);

  const readOrder = async (
    orderId: string,
  ): Promise<SalesOrderGetResponseOutput> => {
    const read = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: getDefinition.GET,
      urlPathParams: { orderId },
      user: admin,
    });
    if (!read.success) {
      expect(read.message).toBe("");
      return getDefinition.GET.examples.responses.default;
    }
    return read.data;
  };

  const confirmedOrder = async (
    quantity: number,
  ): Promise<{ orderId: string; lineId: string }> => {
    const created = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: createDefinition.POST,
      data: {
        companyId: fixture.companyId,
        partnerId: fixture.partnerId,
        lines: [
          {
            productId: fixture.goodsProductId,
            description: "Steel bracket",
            quantity,
            unitPrice: PRICE,
            taxRate: 0.19,
          },
        ],
      },
      user: admin,
    });
    expect(created.success ? true : created.message).toBe(true);
    const orderId = created.success ? created.data.order.id : "";
    const confirmed = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: confirmDefinition.POST,
      urlPathParams: { orderId },
      user: admin,
    });
    expect(confirmed.success ? true : confirmed.message).toBe(true);
    const order = await readOrder(orderId);
    return { orderId, lineId: order.lines[0]?.id ?? "" };
  };

  const deliver = async (
    orderId: string,
    lineId: string,
    quantity: number,
  ): Promise<string | true> => {
    const result = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: deliverDefinition.POST,
      urlPathParams: { orderId },
      data: { lines: [{ orderLineId: lineId, quantity }] },
      user: admin,
    });
    return result.success ? true : result.message;
  };

  const invoice = async (orderId: string, issue: boolean): Promise<string> => {
    const result = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: invoiceDefinition.POST,
      urlPathParams: { orderId },
      data: { mode: SalesInvoiceMode.DELIVERED },
      user: admin,
    });
    expect(result.success ? true : result.message).toBe(true);
    const invoiceId = result.success ? result.data.invoice.invoiceId : "";
    if (issue) {
      const sent = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: sendDefinition.POST,
        urlPathParams: { invoiceId },
        data: {},
        user: admin,
      });
      expect(sent.success ? true : sent.message).toBe(true);
    }
    return invoiceId;
  };

  const takeBack = async (
    orderId: string,
    data: SalesOrderReturnRequestOutput,
  ) =>
    await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: returnDefinition.POST,
      urlPathParams: { orderId },
      data,
      user: admin,
    });

  const onHand = async (): Promise<number> => {
    const [level] = await db
      .select({ onHand: stockLevels.quantityOnHand })
      .from(stockLevels)
      .where(
        and(
          eq(stockLevels.warehouseId, fixture.warehouseId),
          eq(stockLevels.productId, fixture.goodsProductId),
        ),
      );
    return level?.onHand ?? 0;
  };

  it(
    "names the article and the warehouse that has more when stock is short",
    async () => {
      const { orderId, lineId } = await confirmedOrder(STOCK_ON_HAND + 5);
      const short = await deliver(orderId, lineId, STOCK_ON_HAND + 5);
      expect(short).toContain("Steel bracket");
      expect(short).toContain("25");
      expect(short).toContain("only 20 are free in Main");

      const [other] = await db
        .insert(warehouses)
        .values({
          companyId: fixture.companyId,
          name: "Annex",
          code: "WH-2",
          isDefault: false,
          negativeStockPolicy: "BLOCK",
        })
        .returning({ id: warehouses.id });
      await db.insert(stockLevels).values({
        warehouseId: other?.id ?? "",
        productId: fixture.goodsProductId,
        quantityOnHand: 30,
        unitCost: STOCK_UNIT_COST,
      });
      expect(await deliver(orderId, lineId, STOCK_ON_HAND + 5)).toContain(
        "Annex has 30",
      );
      const order = await readOrder(orderId);
      expect(order.warehouses.map(({ name }) => name)).toEqual([
        "Main",
        "Annex",
      ]);
      expect(order.warehouses[1]?.stock).toEqual([
        { productId: fixture.goodsProductId, available: 30 },
      ]);
      expect(await onHand()).toBe(STOCK_ON_HAND);
    },
    TIMEOUT,
  );

  it(
    "credits returned goods to the cent and puts stock and cost back",
    async () => {
      const { orderId, lineId } = await confirmedOrder(10);
      expect(await deliver(orderId, lineId, 10)).toBe(true);

      const noInvoice = await takeBack(orderId, {
        lines: [{ orderLineId: lineId, quantity: 1 }],
        settlement: SalesReturnSettlement.CREDIT,
      });
      // Nothing billed yet: the goods come back and there is nothing to credit.
      expect(noInvoice.success && noInvoice.data.goodsReturn).toMatchObject({
        creditNotes: [],
        totalCogs: STOCK_UNIT_COST,
      });

      const invoiceId = await invoice(orderId, true);
      const [billed] = await db
        .select({ amount: paymentInvoices.amount })
        .from(paymentInvoices)
        .where(eq(paymentInvoices.id, invoiceId));
      expect(Number(billed?.amount)).toBe(106.99);

      const returnId = crypto.randomUUID();
      const lines = [{ orderLineId: lineId, quantity: 4 }];
      const first = await takeBack(orderId, {
        returnId,
        lines,
        settlement: SalesReturnSettlement.CREDIT,
        reason: "Scratched",
      });
      expect(first.success ? true : first.message).toBe(true);
      if (!first.success) {
        return;
      }
      const returned = first.data.goodsReturn;
      expect(returned).toMatchObject({
        status: SalesOrderStatus.DELIVERED,
        invoiceStatus: SalesInvoiceStatus.INVOICED,
        totalCogs: 4 * STOCK_UNIT_COST,
        replay: false,
      });
      expect(returned.returnNumber).toMatch(/^RN-\d{4}-0002$/);
      expect(returned.creditNotes).toHaveLength(1);
      expect(await onHand()).toBe(STOCK_ON_HAND - 10 + 5);

      const booked = await db
        .select({
          accountId: journalEntryLines.accountId,
          type: journalEntryLines.type,
          amount: journalEntryLines.amount,
        })
        .from(journalEntryLines)
        .where(
          eq(journalEntryLines.journalEntryId, returned.journalEntryId ?? ""),
        );
      expect(
        booked.map((line) => ({ ...line, amount: Number(line.amount) })),
      ).toEqual(
        expect.arrayContaining([
          {
            accountId: fixture.accounts.inventory,
            type: LineType.DEBIT,
            amount: 18,
          },
          {
            accountId: fixture.accounts.cogs,
            type: LineType.CREDIT,
            amount: 18,
          },
        ]),
      );

      const replay = await takeBack(orderId, {
        returnId,
        lines,
        settlement: SalesReturnSettlement.CREDIT,
      });
      expect(replay.success && replay.data.goodsReturn).toMatchObject({
        returnNumber: returned.returnNumber,
        creditNotes: returned.creditNotes,
        replay: true,
      });
      const otherQuantity = await takeBack(orderId, {
        returnId,
        lines: [{ orderLineId: lineId, quantity: 1 }],
        settlement: SalesReturnSettlement.CREDIT,
      });
      expect(otherQuantity.success).toBe(false);
      const tooMuch = await takeBack(orderId, {
        lines: [{ orderLineId: lineId, quantity: 6 }],
        settlement: SalesReturnSettlement.CREDIT,
      });
      expect(tooMuch.success).toBe(false);
      expect(await onHand()).toBe(STOCK_ON_HAND - 5);

      let credited = returned.creditNotes[0]?.amount ?? 0;
      for (const quantity of [3, 2]) {
        const next = await takeBack(orderId, {
          lines: [{ orderLineId: lineId, quantity }],
          settlement: SalesReturnSettlement.CREDIT,
        });
        expect(next.success ? true : next.message).toBe(true);
        credited += next.success
          ? (next.data.goodsReturn.creditNotes[0]?.amount ?? 0)
          : 0;
      }
      expect(Math.round(credited * 100) / 100).toBe(106.99);
      const { payments, credits, paymentJoin, creditJoin, openAmount } =
        getInvoiceOpenBalanceParts(db, fixture.companyId, "EUR");
      const [due] = await db
        .select({ amount: openAmount })
        .from(paymentInvoices)
        .leftJoin(payments, paymentJoin)
        .leftJoin(credits, creditJoin)
        .where(eq(paymentInvoices.id, invoiceId));
      expect(Number(due?.amount)).toBe(0);
      expect(await onHand()).toBe(STOCK_ON_HAND);

      const order = await readOrder(orderId);
      expect(order.lines[0]).toMatchObject({
        quantityDelivered: 10,
        quantityReturned: 10,
        quantityInvoiced: 0,
      });
      // Nothing is left to bill for goods the customer gave back.
      expect(order.invoiceStatus).not.toBe(SalesInvoiceStatus.TO_INVOICE);

      const trail = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: trailDefinition.GET,
        data: {
          recordType: SaleStepKind.CREDIT_NOTE,
          recordId: returned.creditNotes[0]?.id ?? "",
        },
        user: admin,
      });
      expect(trail.success ? true : trail.message).toBe(true);
      if (trail.success) {
        const kinds = trail.data.steps.map(({ kind }) => kind);
        expect(kinds[0]).toBe(SaleStepKind.ORDER);
        expect(
          kinds.filter((kind) => kind === SaleStepKind.CREDIT_NOTE),
        ).toHaveLength(3);
        expect(kinds.filter((kind) => kind === SaleStepKind.RETURN)).toHaveLength(
          4,
        );
        expect(trail.data.steps.filter(({ current }) => current)).toHaveLength(1);
      }
    },
    TIMEOUT,
  );

  it(
    "reopens the order for a replacement and refuses to credit a draft",
    async () => {
      const { orderId, lineId } = await confirmedOrder(4);
      expect(await deliver(orderId, lineId, 4)).toBe(true);
      const invoiceId = await invoice(orderId, false);
      const before = await onHand();

      const draft = await takeBack(orderId, {
        lines: [{ orderLineId: lineId, quantity: 1 }],
        settlement: SalesReturnSettlement.CREDIT,
      });
      expect(!draft.success && draft.message).toContain("draft invoice");
      expect(await onHand()).toBe(before);
      const [count] = await db
        .select({
          notes: sql<number>`count(*)::int`,
        })
        .from(paymentInvoices)
        .where(
          sql`${paymentInvoices.metadata}->>'originalInvoiceId' = ${invoiceId}`,
        );
      expect(count?.notes).toBe(0);

      const replaced = await takeBack(orderId, {
        lines: [{ orderLineId: lineId, quantity: 1 }],
        settlement: SalesReturnSettlement.REPLACE,
      });
      expect(replaced.success && replaced.data.goodsReturn).toMatchObject({
        status: SalesOrderStatus.PARTIALLY_DELIVERED,
        creditNotes: [],
      });
      expect(await onHand()).toBe(before + 1);
      expect(await deliver(orderId, lineId, 1)).toBe(true);
      expect((await readOrder(orderId)).status).toBe(
        SalesOrderStatus.DELIVERED,
      );

      const trail = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: trailDefinition.GET,
        data: { recordType: SaleStepKind.ORDER, recordId: orderId },
        user: admin,
      });
      expect(
        trail.success &&
          trail.data.steps.find(({ kind }) => kind === SaleStepKind.INVOICE)
            ?.status,
      ).toBe(SaleStepStatus.DRAFT);
    },
    TIMEOUT,
  );
});
