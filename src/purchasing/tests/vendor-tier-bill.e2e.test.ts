import { eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import { E2E_LOCALE } from "next-vibe/tooling/testing/e2e/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import {
  formatMoney,
  formatQuantity,
} from "next-vibe/unified-ui/_shared/format-money";
import { describe, expect } from "vitest";
import { z } from "zod";

import {
  accountingPeriods,
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  AccountType,
  JournalEntryStatus,
  JournalSourceType,
  LineType,
} from "@/chart-of-accounts/enum";
import {
  postAtlas,
  prepareAtlasCompany,
} from "@/chart-of-accounts/tests/atlas-workflow-fixture";
import { contactPartners } from "@/contacts/db";
import { stockLevels, stockMovements, warehouses } from "@/inventory/db";
import { scopedTranslation as approvalCopy } from "@/payment/bill/[billId]/approve/i18n";
import billDetails from "@/payment/bill/[billId]/get/definition";
import { scopedTranslation as billCopy } from "@/payment/bill/[billId]/get/i18n";
import { paymentBills } from "@/payment/db";
import { BillStatus } from "@/payment/enum";
import { catalogProducts } from "@/products/db";
import { ProductType } from "@/products/enum";

import {
  purchaseOrderLines,
  purchaseOrders,
  purchaseReceipts,
  purchasingVendorPrices,
} from "../db";
import { PurchaseOrderStatus } from "../enum";
import { scopedTranslation } from "../i18n";
import orderDetails from "../order/[poId]/get/definition";

describe("Vendor tier review on a partial supplier bill", () => {
  const e2e = useE2E("purchasing/vendor-tier-bill");

  e2e.it("shows the ordered-quantity tier and posts the billed amounts", async (fixtures) => {
    const { companyId, userId } = await prepareAtlasCompany(fixtures, "E2E Tier Buyer");
    const vendorId = crypto.randomUUID();
    const warehouseId = crypto.randomUUID();
    const poId = crypto.randomUUID();
    const orderNumber = "E2E-TIER-PO";
    const currency = "EUR";
    const lines = [
      { productId: crypto.randomUUID(), id: crypto.randomUUID(), description: "E2E Tier Box", unitPrice: 100, tier: 79.9999, received: 2 },
      { productId: crypto.randomUUID(), id: crypto.randomUUID(), description: "E2E Tier Sleeve", unitPrice: 80, tier: 80, received: 1 },
    ];
    fixtures.cleanup(async () => {
      await db.delete(paymentBills).where(eq(paymentBills.companyId, companyId));
      await db.delete(purchaseOrders).where(eq(purchaseOrders.id, poId));
      await db.delete(stockMovements).where(eq(stockMovements.warehouseId, warehouseId));
      await db.delete(stockLevels).where(eq(stockLevels.warehouseId, warehouseId));
      await db.delete(purchasingVendorPrices).where(eq(purchasingVendorPrices.companyId, companyId));
      await db.delete(catalogProducts).where(eq(catalogProducts.companyId, companyId));
      await db.delete(warehouses).where(eq(warehouses.id, warehouseId));
      await db.delete(contactPartners).where(eq(contactPartners.id, vendorId));
      expect(await db.select().from(paymentBills).where(eq(paymentBills.companyId, companyId))).toEqual([]);
      expect(await db.select().from(purchaseReceipts).where(eq(purchaseReceipts.poId, poId))).toEqual([]);
    });

    await db.insert(contactPartners).values({ id: vendorId, companyId, name: "E2E Tier Vendor", isVendor: true });
    await db.insert(warehouses).values({ id: warehouseId, companyId, code: "TIER", name: "E2E Tier Store" });
    await db.insert(accountNodes).values([
      { companyId, code: "132", name: "E2E Tier Inventory", type: AccountType.ASSET, subtype: AccountSubtype.INVENTORY },
      { companyId, code: "321", name: "E2E Tier Payable", type: AccountType.LIABILITY, subtype: AccountSubtype.ACCOUNTS_PAYABLE },
      { companyId, code: "326", name: "E2E Tier GRNI", type: AccountType.LIABILITY, subtype: AccountSubtype.GOODS_RECEIVED_NOT_INVOICED },
      { companyId, code: "343", name: "E2E Tier Input VAT", type: AccountType.ASSET, subtype: AccountSubtype.VAT_RECEIVABLE },
    ]);
    await db.insert(accountingPeriods).values({
      companyId,
      name: "E2E Tier Period",
      startDate: new Date(Date.now() - 2 * 86_400_000),
      endDate: new Date(Date.now() + 2 * 86_400_000),
    });
    await db.insert(catalogProducts).values(lines.map((line) => ({
      id: line.productId, companyId, ownerUserId: userId, type: ProductType.PHYSICAL,
      name: line.description, basePrice: line.unitPrice, currency,
    })));
    await db.insert(purchasingVendorPrices).values(lines.flatMap((line) => [
      { companyId, vendorId, productId: line.productId, currency, price: line.unitPrice + 10, minQuantity: 1 },
      { companyId, vendorId, productId: line.productId, currency, price: line.tier, minQuantity: 10 },
      { companyId, vendorId, productId: line.productId, currency, price: 40, minQuantity: 10, validTo: new Date("2020-01-01") },
      { companyId, vendorId, productId: line.productId, currency: "USD", price: 30, minQuantity: 10 },
    ]));
    await db.insert(purchaseOrders).values({
      id: poId, companyId, vendorId, deliveryWarehouseId: warehouseId, poNumber: orderNumber,
      status: PurchaseOrderStatus.CONFIRMED, currency, createdByUserId: userId,
      subtotal: 1800, taxAmount: 360, total: 2160,
    });
    await db.insert(purchaseOrderLines).values(lines.map((line, sortOrder) => ({
      id: line.id, poId, productId: line.productId, description: line.description, sortOrder,
      quantity: 10, unitPrice: line.unitPrice, taxRate: 0.2,
      taxAmount: line.unitPrice * 2, lineTotal: line.unitPrice * 12,
    })));

    const base = `purchasing/order/${poId}`;
    const receipt = await postAtlas(fixtures, `${base}/receive`, {
      lines: lines.map((line) => ({ poLineId: line.id, quantityReceived: line.received })),
    });
    expect(receipt.ok, await receipt.text()).toBe(true);
    const { page } = fixtures;
    const { t } = scopedTranslation.scopedT(E2E_LOCALE);
    const { t: billT } = billCopy.scopedT(E2E_LOCALE);
    const { t: approvalT } = approvalCopy.scopedT(E2E_LOCALE);
    const button = (name: string) => page.getByRole("button", { name, exact: true });
    const postResponse = (suffix: string) => page.waitForResponse(
      (reply) => reply.request().method() === "POST" && new URL(reply.url()).pathname.endsWith(suffix),
    );
    await fixtures.open(orderDetails.GET, {
      query: { poId },
      ready: () => button(t("orderGet.get.widget.convertToBill")).waitFor(),
    });
    const tierLabel = (price: number) => `${formatQuantity(price, E2E_LOCALE)} ${currency}`;
    // The order writes both prices as money; the bill still writes quantity and code.
    await page.getByText(t("orderGet.get.widget.vendorTierDifference", {
      order: formatMoney(100, currency, E2E_LOCALE),
      tier: formatMoney(79.9999, currency, E2E_LOCALE),
    }), { exact: true }).waitFor();
    await button(t("orderGet.get.widget.convertToBill")).click();
    await page
      .getByText(t("orderConvertToBill.post.widget.consequence"), { exact: true })
      .waitFor();
    const [convertedReply] = await Promise.all([
      postResponse(`${base}/convert-to-bill`),
      button(t("orderConvertToBill.post.title")).filter({ visible: true }).last().click(),
    ]);
    expect(convertedReply.ok(), await convertedReply.text()).toBe(true);

    const [bill] = await db.select().from(paymentBills).where(eq(paymentBills.companyId, companyId));
    expect(bill).toMatchObject({ purchaseOrderId: poId, status: BillStatus.RECEIVED, subtotal: 280, taxAmount: 56, total: 336, journalEntryId: null });
    if (!bill) {
      return;
    }
    await fixtures.open(orderDetails.GET, {
      query: { poId },
      ready: () => button(t("orderGet.get.widget.viewBill")).waitFor(),
    });
    const billRead = page.waitForResponse(
      (reply) => reply.ok() && new URL(reply.url()).pathname.endsWith(`/payment/bill/${bill.id}/get`),
    );
    await button(t("orderGet.get.widget.viewBill")).click();
    const billResponse = await billRead;
    const payload = z.object({ data: billDetails.GET.responseSchema }).safeParse(await billResponse.json());
    expect(payload.success).toBe(true);
    if (!payload.success) {
      return;
    }
    expect(payload.data.data.lines).toMatchObject([
      { quantity: 2, unitPrice: 100, expectedVendorTierUnitPrice: 79.9999 },
      { quantity: 1, unitPrice: 80 },
    ]);
    expect(payload.data.data.lines[1]?.expectedVendorTierUnitPrice).toBeUndefined();
    const warning = billT("widget.vendorTierDifference", {
      bill: tierLabel(100), tier: tierLabel(79.9999),
    });
    const warningText = () => page.getByText(warning, { exact: true }).filter({ visible: true });
    await warningText().waitFor();
    expect(await warningText().count()).toBe(1);
    const evidenceDir = process.env["PURCHASING_TIER_BILL_EVIDENCE_DIR"];
    if (evidenceDir) {
      await page.screenshot({ path: `${evidenceDir}/bill-desktop.png`, fullPage: true });
      const desktop = page.viewportSize();
      await page.setViewportSize({ width: 390, height: 844 });
      await warningText().waitFor();
      await page.screenshot({ path: `${evidenceDir}/bill-phone.png`, fullPage: true });
      if (desktop) {
        await page.setViewportSize(desktop);
      }
    }
    await button(billT("widget.approveBill")).click();
    const [approvedReply] = await Promise.all([
      postResponse(`/payment/bill/${bill.id}/approve`),
      page.getByRole("dialog").last().getByRole("button", {
        name: approvalT("post.widget.submit"), exact: true,
      }).click(),
    ]);
    expect(approvedReply.ok(), await approvedReply.text()).toBe(true);
    const [journal] = await db.select().from(journalEntries).where(eq(journalEntries.sourceId, bill.id));
    expect(journal).toMatchObject({ companyId, sourceType: JournalSourceType.AP_BILL, status: JournalEntryStatus.POSTED });
    if (!journal) {
      return;
    }
    const posted = await db.select({ code: accountNodes.code, type: journalEntryLines.type, amount: journalEntryLines.amount })
      .from(journalEntryLines)
      .innerJoin(accountNodes, eq(accountNodes.id, journalEntryLines.accountId))
      .where(eq(journalEntryLines.journalEntryId, journal.id));
    expect(posted).toEqual(expect.arrayContaining([
      { code: "321", type: LineType.CREDIT, amount: 336 },
      { code: "343", type: LineType.DEBIT, amount: 56 },
    ]));
    expect(posted.filter((line) => line.code === "326" && line.type === LineType.DEBIT)
      .reduce((sum, line) => sum + line.amount, 0)).toBe(280);
    expect(posted.reduce((sum, line) => sum + (line.type === LineType.DEBIT ? line.amount : -line.amount), 0)).toBe(0);
    const journalLink = button(`${billT("widget.approvalJournal")} ${journal.entryNumber}`);
    await fixtures.open(billDetails.GET, {
      query: { billId: bill.id },
      ready: () => journalLink.waitFor(),
    });
    const journalRead = page.waitForResponse(
      (reply) => reply.ok() && new URL(reply.url()).pathname.endsWith(`/chart-of-accounts/journal/${journal.id}/get`),
    );
    await journalLink.click();
    await journalRead;
    await page.getByText(journal.entryNumber, { exact: true }).filter({ visible: true }).first().waitFor();
    if (evidenceDir) {
      await page.screenshot({ path: `${evidenceDir}/journal.png`, fullPage: true });
      await Bun.write(`${evidenceDir}/posting.json`, JSON.stringify({ currency, subtotal: bill.subtotal, tax: bill.taxAmount, total: bill.total, warning, journal: journal.entryNumber, posted }, null, 2));
    }
  });
});
