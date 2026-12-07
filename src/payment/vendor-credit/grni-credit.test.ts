/**
 * Supplier price credit on goods already received and billed, average cost.
 *
 * Every scenario buys a fresh product on a PO at 20 per unit (DE chart),
 * receives it into one warehouse, bills it from the PO, sells part of it
 * (stock issue at the average cost, Dr COGS / Cr Inventory) and then posts a
 * credit note of 2 per unit on the bill line. Hand-computed:
 *
 *   on hand / received = inventory share
 *   received 10, 6 sold : credit 20 -> Inventory 8 (4/10), COGS 12;
 *                         average cost of the 4 left (80 - 8) / 4 = 18
 *   received 10, 0 sold : credit 20 -> Inventory 20, cost 180 / 10 = 18
 *   received 10, 10 sold: credit 20 -> COGS 20, no stock to revalue
 *   received 10, billed 6, 0 sold: credit 12 (6 x 2) -> Inventory 12,
 *                         cost (200 - 12) / 10 = 18.80; GRNI keeps the
 *                         4 unbilled units at 80 until their bill clears it
 *
 * GRNI is never credited by these notes. After all scenarios (the last one
 * bills the remaining 4) GRNI is 0 and Inventory equals the stock list value.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { and, eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import {
  accountNodes,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import { LineType } from "@/chart-of-accounts/enum";
import { DE } from "@/erp-workflows/tests/goods-month";
import {
  createWorkflowCompany,
  expectAmount,
  ok,
  todayUtc,
  trialBalance,
  type WorkflowCompany,
} from "@/erp-workflows/tests/month-fixture";
import { stockValue } from "@/erp-workflows/tests/reports";
import { stockLevels } from "@/inventory/db";
import stockIssueDefinition from "@/inventory/stock/issue/definition";
import warehouseCreateDefinition from "@/inventory/warehouse/create/definition";
import billApproveDefinition from "@/payment/bill/[billId]/approve/definition";
import { paymentBillLines } from "@/payment/db";
import { BillStatus } from "@/payment/enum";
import productCreateDefinition from "@/products/catalog/create/definition";
import { ProductType } from "@/products/enum";
import poConfirmDefinition from "@/purchasing/order/[poId]/confirm/definition";
import poConvertDefinition from "@/purchasing/order/[poId]/convert-to-bill/definition";
import poReceiveDefinition from "@/purchasing/order/[poId]/receive/definition";
import poSendDefinition from "@/purchasing/order/[poId]/send/definition";
import poCreateDefinition from "@/purchasing/order/create/definition";
import poLineAddDefinition from "@/purchasing/order/line/add/definition";
import vendorCreateDefinition from "@/purchasing/vendor/create/definition";

import vendorCreditPostDefinition from "./[creditNoteId]/post/definition";
import allocationReverseDefinition from "./allocation/[allocationId]/reverse/definition";
import vendorCreditVoidDefinition from "./[creditNoteId]/void/definition";
import vendorCreditCreateDefinition from "./create/definition";
import { vendorCreditAllocations } from "./db";

const TIMEOUT = 300_000;
const UNIT_COST = 20;
const CREDIT_PER_UNIT = 2;

interface Purchase {
  productId: string;
  poId: string;
  poLineId: string;
  billId: string;
  billLineId: string;
}

describe("supplier price credit on received goods (average cost)", () => {
  const cleanups: (() => Promise<void>)[] = [];
  let company: WorkflowCompany;
  let vendorId: string;
  let warehouseId: string;
  let openPurchase: Purchase;

  beforeAll(async () => {
    company = await createWorkflowCompany({
      name: `GRNI credit ${crypto.randomUUID().slice(0, 8)}`,
      country: "DE",
      cleanups,
    });
    const user = company.admin;
    const vendor = await ok(
      "vendor create",
      sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: vendorCreateDefinition.POST,
        user,
        data: {
          companyId: company.companyId,
          name: "Shelf Wholesale GmbH",
          defaultCurrency: "EUR",
          defaultPaymentTermsDays: 30,
        },
      }),
    );
    vendorId = vendor.id;
    const warehouse = await ok(
      "warehouse create",
      sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: warehouseCreateDefinition.POST,
        user,
        data: {
          companyId: company.companyId,
          name: "Main store",
          code: "MAIN",
          isActive: true,
          isDefault: true,
          negativeStockPolicy: "BLOCK",
        },
      }),
    );
    warehouseId = warehouse.result.id;
  }, TIMEOUT);

  afterAll(async () => {
    for (const cleanup of cleanups) {
      await cleanup();
    }
  }, TIMEOUT);

  async function receive(purchase: Pick<Purchase, "poId" | "poLineId">, quantity: number): Promise<void> {
    const receipt = await ok(
      "purchase order receive",
      sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: poReceiveDefinition.POST,
        user: company.admin,
        urlPathParams: { poId: purchase.poId },
        data: {
          warehouseId,
          lines: [{ poLineId: purchase.poLineId, quantityReceived: quantity }],
        },
      }),
    );
    expect(receipt.result.valuation?.posted ?? false).toBe(true);
  }

  async function billFromPo(poId: string): Promise<{ billId: string; billLineId: string }> {
    const converted = await ok(
      "purchase order convert to bill",
      sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: poConvertDefinition.POST,
        user: company.admin,
        urlPathParams: { poId },
      }),
    );
    const billId = converted.result.billId;
    const approved = await ok(
      "bill approve",
      sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: billApproveDefinition.POST,
        user: company.admin,
        urlPathParams: { billId },
        data: { expectedStatus: BillStatus.RECEIVED },
      }),
    );
    expect(approved.status).toBe(BillStatus.APPROVED);
    const [line] = await db
      .select({ id: paymentBillLines.id })
      .from(paymentBillLines)
      .where(eq(paymentBillLines.billId, billId));
    return { billId, billLineId: line?.id ?? expect.unreachable("bill line missing") };
  }

  /** New product, PO of 10 at 20, receive `received`, bill what was received. */
  async function buy(name: string, received: number): Promise<Purchase> {
    const user = company.admin;
    const product = await ok(
      "product create",
      sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: productCreateDefinition.POST,
        user,
        data: {
          details: {
            companyId: company.companyId,
            name,
            type: ProductType.PHYSICAL,
            basePrice: 50,
            currency: "EUR",
            defaultTaxRate: 0.19,
            unit: "pcs",
            imageUrl: undefined,
            isSubscription: false,
          },
        },
      }),
    );
    const po = await ok(
      "purchase order create",
      sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: poCreateDefinition.POST,
        user,
        data: {
          companyId: company.companyId,
          vendorId,
          currency: "EUR",
          deliveryWarehouseId: warehouseId,
        },
      }),
    );
    const poId = po.result.id;
    const line = await ok(
      "purchase order line add",
      sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: poLineAddDefinition.POST,
        user,
        data: {
          poId,
          productId: product.result.id,
          itemDescription: name,
          quantity: 10,
          unitPrice: UNIT_COST,
          taxRate: 0.19,
        },
      }),
    );
    for (const endpoint of [poSendDefinition.POST, poConfirmDefinition.POST]) {
      await ok(
        "purchase order send/confirm",
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint,
          user,
          urlPathParams: { poId },
        }),
      );
    }
    const poLineId = line.result.lineId;
    await receive({ poId, poLineId }, received);
    const bill = await billFromPo(poId);
    return { productId: product.result.id, poId, poLineId, ...bill };
  }

  async function sell(productId: string, quantity: number): Promise<void> {
    await ok(
      "stock issue (sale)",
      sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: stockIssueDefinition.POST,
        user: company.admin,
        data: { warehouseId, productId, quantity },
      }),
    );
  }

  /** Create and post a credit of 2 per unit on the bill line; returns its id. */
  async function credit(
    purchase: Purchase,
    quantity: number,
    number: string,
  ): Promise<{ noteId: string; lines: { code: string; type: string; amount: number }[] }> {
    const note = await ok(
      "vendor credit create",
      sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: vendorCreditCreateDefinition.POST,
        user: company.admin,
        data: {
          companyId: company.companyId,
          originalBillId: purchase.billId,
          creditNoteNumber: number,
          issueDate: todayUtc(),
          currency: "EUR",
          reason: "Price reduction",
          lines: [
            {
              originalBillLineId: purchase.billLineId,
              quantity,
              unitPrice: CREDIT_PER_UNIT,
              taxRate: 0.19,
            },
          ],
        },
      }),
    );
    const posted = await ok(
      "vendor credit post",
      sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: vendorCreditPostDefinition.POST,
        user: company.admin,
        urlPathParams: { creditNoteId: note.note.id },
      }),
    );
    const entryId = posted.note.journalEntryId ?? expect.unreachable("credit note not posted");
    const lines = await db
      .select({
        code: accountNodes.code,
        type: journalEntryLines.type,
        amount: journalEntryLines.amount,
      })
      .from(journalEntryLines)
      .innerJoin(accountNodes, eq(accountNodes.id, journalEntryLines.accountId))
      .where(eq(journalEntryLines.journalEntryId, entryId))
      .orderBy(journalEntryLines.sortOrder);
    return { noteId: note.note.id, lines };
  }

  async function level(productId: string): Promise<{ onHand: number; unitCost: number | null }> {
    const [row] = await db
      .select({ onHand: stockLevels.quantityOnHand, unitCost: stockLevels.unitCost })
      .from(stockLevels)
      .where(and(eq(stockLevels.productId, productId), eq(stockLevels.warehouseId, warehouseId)));
    return row ?? expect.unreachable("stock level missing");
  }

  /** Credits of the note grouped by account code (net of debits). */
  function credited(lines: { code: string; type: string; amount: number }[], code: string): number {
    return lines
      .filter((line) => line.code === code)
      .reduce((sum, line) => sum + (line.type === LineType.CREDIT ? line.amount : -line.amount), 0);
  }

  it(
    "6 of 10 sold: Inventory 8, COGS 12, GRNI 0, average cost 18, stock value = Inventory",
    async () => {
      const purchase = await buy("Shelf A", 10);
      await sell(purchase.productId, 6);
      const before = await trialBalance(company);
      expectAmount("COGS before credit", before.balance(DE.cogs), 120);
      expectAmount("Inventory before credit", before.balance(DE.inventory), 80);
      expectAmount("GRNI before credit", before.balance(DE.grni), 0);

      const { lines } = await credit(purchase, 10, "GS-A");
      expectAmount("credit to Inventory", credited(lines, DE.inventory), 8);
      expectAmount("credit to COGS", credited(lines, DE.cogs), 12);
      expectAmount("credit to GRNI", credited(lines, DE.grni), 0);
      expectAmount("credit to input VAT", credited(lines, DE.inputVat), 3.8);
      expectAmount("debit to payables", -credited(lines, DE.payable), 23.8);

      const tb = await trialBalance(company);
      expect(tb.isBalanced).toBe(true);
      expectAmount("Inventory after credit", tb.balance(DE.inventory), 72);
      expectAmount("COGS after credit", tb.balance(DE.cogs), 108);
      expectAmount("GRNI after credit", tb.balance(DE.grni), 0);
      const stock = await level(purchase.productId);
      expect(stock.onHand).toBe(4);
      expectAmount("average cost of the 4 on hand", stock.unitCost ?? Number.NaN, 18);
      expectAmount("stock list value = Inventory", (await stockValue(company)).value, 72);
    },
    TIMEOUT,
  );

  it(
    "nothing sold: the whole credit goes to Inventory (cost 18), void puts it back",
    async () => {
      const purchase = await buy("Shelf B", 10);
      const { noteId, lines } = await credit(purchase, 10, "GS-B");
      expectAmount("credit to Inventory", credited(lines, DE.inventory), 20);
      expectAmount("credit to COGS", credited(lines, DE.cogs), 0);
      expectAmount("credit to GRNI", credited(lines, DE.grni), 0);
      expectAmount("average cost after credit", (await level(purchase.productId)).unitCost ?? Number.NaN, 18);
      let tb = await trialBalance(company);
      // 72 (Shelf A) + 180 (Shelf B)
      expectAmount("Inventory after credit", tb.balance(DE.inventory), 252);
      expectAmount("stock list value = Inventory", (await stockValue(company)).value, 252);

      // The bill is still open, so posting set the note against it.
      const allocations = await db
        .select({ id: vendorCreditAllocations.id })
        .from(vendorCreditAllocations)
        .where(eq(vendorCreditAllocations.creditNoteId, noteId));
      expect(allocations.length).toBe(1);
      for (const allocation of allocations) {
        await ok(
          "vendor credit allocation reverse",
          sendTestRequest({
            toolExecutionContext: undefined,
            endpoint: allocationReverseDefinition.POST,
            user: company.admin,
            urlPathParams: { allocationId: allocation.id },
          }),
        );
      }
      await ok(
        "vendor credit void",
        sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: vendorCreditVoidDefinition.POST,
          user: company.admin,
          urlPathParams: { creditNoteId: noteId },
        }),
      );
      expectAmount("average cost after void", (await level(purchase.productId)).unitCost ?? Number.NaN, 20);
      tb = await trialBalance(company);
      expectAmount("Inventory after void", tb.balance(DE.inventory), 272);
      expectAmount("stock list value = Inventory after void", (await stockValue(company)).value, 272);
    },
    TIMEOUT,
  );

  it(
    "all sold: the whole credit goes to COGS, nothing revalued",
    async () => {
      const purchase = await buy("Shelf C", 10);
      await sell(purchase.productId, 10);
      const { lines } = await credit(purchase, 10, "GS-C");
      expectAmount("credit to Inventory", credited(lines, DE.inventory), 0);
      expectAmount("credit to COGS", credited(lines, DE.cogs), 20);
      expectAmount("credit to GRNI", credited(lines, DE.grni), 0);
      const tb = await trialBalance(company);
      // COGS 108 (A) + 200 - 20 (C)
      expectAmount("COGS after credit", tb.balance(DE.cogs), 288);
      expectAmount("Inventory unchanged", tb.balance(DE.inventory), 272);
      expectAmount("GRNI after credit", tb.balance(DE.grni), 0);
    },
    TIMEOUT,
  );

  it(
    "received 10, billed 6: credit of 12 goes to Inventory, GRNI keeps the 4 unbilled units",
    async () => {
      const purchase = await buy("Shelf D", 6);
      await receive(purchase, 4);
      expectAmount("GRNI after second receipt", (await trialBalance(company)).balance(DE.grni), -80);
      const { lines } = await credit(purchase, 6, "GS-D");
      expectAmount("credit to Inventory", credited(lines, DE.inventory), 12);
      expectAmount("credit to COGS", credited(lines, DE.cogs), 0);
      expectAmount("credit to GRNI", credited(lines, DE.grni), 0);
      expectAmount("average cost (200 - 12) / 10", (await level(purchase.productId)).unitCost ?? Number.NaN, 18.8);
      let tb = await trialBalance(company);
      expectAmount("GRNI keeps 4 x 20 unbilled", tb.balance(DE.grni), -80);
      // 272 (A + B) + 188 (D)
      expectAmount("Inventory after credit", tb.balance(DE.inventory), 460);
      expectAmount("stock list value = Inventory", (await stockValue(company)).value, 460);

      openPurchase = purchase;
      await billFromPo(openPurchase.poId);
      tb = await trialBalance(company);
      expect(tb.isBalanced).toBe(true);
      expectAmount("GRNI after billing the last 4", tb.balance(DE.grni), 0);
      expectAmount("Inventory unchanged by the second bill", tb.balance(DE.inventory), 460);
      expectAmount("stock list value = Inventory at the end", (await stockValue(company)).value, 460);
    },
    TIMEOUT,
  );
});
