import "server-only";

import { and, eq } from "drizzle-orm";
import { endpointToUrlSegment } from "next-vibe/core/core-utils/path";
import { db } from "next-vibe/database";
import { UserRole } from "next-vibe/identity/roles/enum";
import { userRoles } from "next-vibe/identity/user/db";
import { E2E_LOCALE } from "next-vibe/tooling/testing/e2e/config";
import { endpointMethod } from "next-vibe/tooling/testing/e2e/endpoint-form";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import { describe, expect } from "vitest";
import { z } from "zod";

import {
  getAtlasFixture,
  postAtlas,
  prepareAtlasCompany,
  saveAdminViewMatrix,
} from "@/chart-of-accounts/tests/atlas-workflow-fixture";
import { stockLevels, stockMovements, warehouses } from "@/inventory/db";
import { StockStatus } from "@/inventory/enum";
import { scopedTranslation as inventoryTranslation } from "@/inventory/i18n";
import { DEFAULT_LOW_STOCK_THRESHOLD } from "@/inventory/stock/list/threshold";
import stockDefinition from "@/inventory/stock/list/definition";
import { catalogProducts } from "@/products/db";
import catalogList from "@/products/catalog/list/definition";
import { ProductType } from "@/products/enum";

import { paymentBills } from "@/payment/db";

import { purchaseOrderLines, purchaseOrders, purchaseReceipts } from "../db";
import { scopedTranslation } from "../i18n";
import orderDefinition from "../order/[poId]/get/definition";
import receiveDefinition from "../order/[poId]/receive/definition";
import createOrder from "../order/create/definition";
import listOrders from "../order/list/definition";
import createVendor from "../vendor/create/definition";
import deactivateVendor from "../vendor/[vendorId]/deactivate/definition";
import updateVendor from "../vendor/[vendorId]/update/definition";
import { contactPartners } from "@/contacts/db";
import { scopedTranslation as contactsTranslation } from "@/contacts/i18n";
import { scopedTranslation as productsTranslation } from "@/products/i18n";

const companyName = "E2E Purchase Workshop";
const vendorName = "E2E Birch Components";
const warehouseName = "E2E Receiving Workshop";
const productName = "E2E Bearing Kit";
const productSku = "E2E-BEARING-SET";
const units = 4;
const unitCost = 12.375;
const orderGross = 59.4;
const stockValue = 49.5;

describe("E2E: vendor, purchase order and warehouse stock", () => {
  const e2e = useE2E("purchasing/vendor-order-stock");

  e2e.it(
    "creates the supplier and order, receives a catalog product once, and verifies stock against its source order",
    async (fixtures) => {
      let testUserId: string | undefined;
      fixtures.cleanup(async () => {
        if (testUserId) await deleteTestUser(testUserId);
      });
      const user = await createTestUser(
        fixtures.uniqueEmail("fresh-purchasing"),
      );
      expect(user.success).toBe(true);
      if (!user.success) return;
      testUserId = user.data.user.id;
      await db
        .insert(userRoles)
        .values({ userId: testUserId, role: UserRole.ADMIN });
      const identity = {
        ...user.data.user,
        roles: [...user.data.user.roles, UserRole.ADMIN],
      };
      const { companyId, userId, headers } = await prepareAtlasCompany(
        fixtures,
        companyName,
        identity,
      );
      const warehouseId = crypto.randomUUID();
      const productId = crypto.randomUUID();
      fixtures.cleanup(async () => {
        await db
          .delete(purchaseOrders)
          .where(eq(purchaseOrders.companyId, companyId));
        await db
          .delete(paymentBills)
          .where(eq(paymentBills.companyId, companyId));
        await db
          .delete(stockMovements)
          .where(eq(stockMovements.warehouseId, warehouseId));
        await db
          .delete(stockLevels)
          .where(eq(stockLevels.warehouseId, warehouseId));
        await db
          .delete(catalogProducts)
          .where(eq(catalogProducts.id, productId));
        await db.delete(warehouses).where(eq(warehouses.id, warehouseId));
        await db
          .delete(contactPartners)
          .where(eq(contactPartners.companyId, companyId));
      });
      await db.insert(warehouses).values({
        id: warehouseId,
        companyId,
        code: "RECV",
        name: warehouseName,
      });
      await db.insert(catalogProducts).values({
        id: productId,
        companyId,
        ownerUserId: userId,
        name: productName,
        sku: productSku,
        type: ProductType.PHYSICAL,
        currency: "EUR",
        basePrice: unitCost,
      });

      const { page, baseUrl } = fixtures;
      await page.route(`${baseUrl}/**`, async (route) => {
        await route.continue({
          headers: { ...route.request().headers(), ...headers },
        });
      });
      const { t } = scopedTranslation.scopedT(E2E_LOCALE);
      const { t: contacts } = contactsTranslation.scopedT(E2E_LOCALE);
      const { t: products } = productsTranslation.scopedT(E2E_LOCALE);
      const submit = (label: string) =>
        page
          .getByRole("button", { name: label, exact: true })
          .filter({ visible: true })
          .last();
      const visibleText = (label: string) =>
        page
          .getByText(label, { exact: true })
          .filter({ visible: true })
          .first();
      const picker = async (label: string, name: string): Promise<void> => {
        await page
          .getByRole("button", { name: label })
          .filter({ visible: true })
          .last()
          .click();
        await visibleText(name).click();
        await visibleText(name).waitFor();
      };
      const submitAction = async (
        label: string,
        path: string,
      ): Promise<Awaited<ReturnType<typeof page.waitForResponse>>> => {
        const response = page.waitForResponse(
          (reply) =>
            reply.request().method() === "POST" &&
            new URL(reply.url()).pathname.endsWith(path),
        );
        await submit(label).click();
        const reply = await response;
        expect(reply.ok()).toBe(true);
        return reply;
      };
      await fixtures.open(createVendor.POST, {
        query: { companyId },
        ready: () => submit(t("vendorCreate.post.title")).waitFor(),
      });
      await page
        .getByRole("textbox", {
          name: t("vendorCreate.name.label"),
          exact: true,
        })
        .fill(vendorName);
      // Saving opens the supplier by itself.
      const [vendorDetail] = await Promise.all([
        page.waitForResponse(
          (response) =>
            endpointMethod(response.request()) === "GET" &&
            /\/purchasing\/vendor\/[^/]+\/get$/.test(
              new URL(response.url()).pathname,
            ),
        ),
        submitAction(
          t("vendorCreate.post.title"),
          "/purchasing/vendor/create",
        ),
      ]);
      const [vendor] = await db
        .select()
        .from(contactPartners)
        .where(eq(contactPartners.companyId, companyId));
      expect(vendor).toMatchObject({ name: vendorName, email: null });
      if (!vendor) return;
      expect(new URL(vendorDetail.url()).pathname).toContain(vendor.id);
      expect(vendorDetail.ok()).toBe(true);
      expect(await vendorDetail.finished()).toBeNull();
      await visibleText(vendorName).waitFor();

      await fixtures.open(createOrder.POST, {
        query: { companyId },
        ready: () => submit(t("deliveryProgress.saveDraft")).waitFor(),
      });
      await submit(contacts("widget.pickSupplier")).click();
      await page
        .getByPlaceholder(contacts("widget.pickSearch"))
        .fill(vendorName);
      await page
        .getByRole("option", { name: new RegExp(`^${vendorName}`) })
        .first()
        .click();
      // The order is saved without lines first; the next step adds one.
      await submit(products("documentLine.remove")).click();
      await submit(t("deliveryProgress.details")).click();
      await picker(t("orderCreate.deliveryWarehouseId.label"), warehouseName);
      await submitAction(
        t("deliveryProgress.saveDraft"),
        "/purchasing/order/create",
      );
      const [draft] = await db
        .select()
        .from(purchaseOrders)
        .where(eq(purchaseOrders.companyId, companyId));
      expect(draft).toMatchObject({
        vendorId: vendor.id,
        deliveryWarehouseId: warehouseId,
        status: "enums.poStatus.draft",
        currency: "EUR",
      });
      if (!draft) return;
      // Saving opened the order by itself.
      await submit(t("orderGet.get.widget.addLine")).click();
      await submit(t("orderLineAdd.post.widget.productSearch")).click();
      const { t: catalog } =
        catalogList.GET.scopedTranslation.scopedT(E2E_LOCALE);
      const productSearch = page.getByRole("textbox", {
        name: catalog("get.widget.searchPage"),
        exact: true,
      });
      await productSearch.fill(`${productSku}-missing`);
      await visibleText(catalog("get.widget.noMatches")).waitFor();
      await productSearch.fill(productSku);
      await page
        .getByRole("button", { name: productName })
        .filter({ visible: true })
        .first()
        .click();
      expect(
        await page
          .getByLabel(t("orderLineAdd.post.itemDescription.label"), {
            exact: true,
          })
          .inputValue(),
      ).toBe(productName);
      await page
        .getByLabel(t("orderLineAdd.post.quantity.label"), { exact: true })
        .fill(String(units));
      await page
        .getByLabel(t("orderLineAdd.post.unitPrice.label"), { exact: true })
        .fill(String(unitCost));
      await page
        .getByLabel(t("orderLineAdd.post.taxRate.label"), { exact: true })
        .fill("20");
      const apiOrder = `/purchasing/order/${draft.id}`;
      await submitAction(
        t("orderLineAdd.post.title"),
        "/purchasing/order/line/add",
      );
      const [line] = await db
        .select()
        .from(purchaseOrderLines)
        .where(eq(purchaseOrderLines.poId, draft.id));
      expect(line).toMatchObject({
        productId,
        quantity: units,
        unitPrice: unitCost,
        taxRate: 0.2,
        lineTotal: orderGross,
      });
      if (!line) return;

      // The order reopens after its dispatch and supplier confirmation are recorded.
      const send = submit(t("orderGet.get.widget.send"));
      await send.waitFor();
      await send.click();
      await visibleText(t("orderSend.post.widget.consequence")).waitFor();
      await submitAction(t("orderSend.post.title"), `${apiOrder}/send`);
      const confirm = submit(t("orderGet.get.widget.confirm"));
      await confirm.waitFor();
      await confirm.click();
      await submitAction(t("orderConfirm.post.title"), `${apiOrder}/confirm`);
      const receive = submit(t("orderGet.get.widget.receive"));
      await receive.waitFor();
      await receive.click();
      await picker(t("orderReceive.post.warehouseId.label"), warehouseName);
      await page.getByLabel(`${t("deliveryProgress.receiptQuantity")}: ${productName}`, { exact: true }).fill(String(units));
      const receiptReply = await submitAction(
        t("deliveryProgress.saveReceipt"),
        `${apiOrder}/receive`,
      );
      await visibleText(t("deliveryProgress.arrived", { quantity: String(units) })).waitFor();
      await submit(t("orderReceive.post.widget.backToPO")).click();
      await submit(t("orderGet.get.widget.convertToBill")).waitFor();
      const receipt = z
        .object({
          success: z.literal(true),
          data: receiveDefinition.POST.responseSchema,
        })
        .parse(await receiptReply.json()).data.result;
      expect(receipt.receiptId).toBeTruthy();

      const retry = await postAtlas(
        fixtures,
        `purchasing/order/${draft.id}/receive`,
        {
          receiptId: receipt.receiptId,
          warehouseId,
          lines: [{ poLineId: line.id, quantityReceived: units }],
        },
      );
      expect(retry.ok).toBe(true);
      const mismatchedRetry = await postAtlas(
        fixtures,
        `purchasing/order/${draft.id}/receive`,
        {
          receiptId: receipt.receiptId,
          warehouseId,
          lines: [{ poLineId: line.id, quantityReceived: units - 1 }],
        },
      );
      expect(mismatchedRetry.ok).toBe(false);
      const storedReceipts = await db
        .select()
        .from(purchaseReceipts)
        .where(eq(purchaseReceipts.poId, draft.id));
      expect(storedReceipts).toHaveLength(1);
      expect(storedReceipts[0]).toMatchObject({
        id: receipt.receiptId,
        warehouseId,
      });
      const [stock] = await db
        .select()
        .from(stockLevels)
        .where(
          and(
            eq(stockLevels.warehouseId, warehouseId),
            eq(stockLevels.productId, productId),
          ),
        );
      expect(stock).toMatchObject({
        quantityOnHand: units,
        reorderPoint: null,
        unitCost,
      });
      if (!stock) return;
      const movements = await db
        .select()
        .from(stockMovements)
        .where(eq(stockMovements.warehouseId, warehouseId));
      expect(movements).toHaveLength(1);
      expect(movements[0]).toMatchObject({
        sourceType: "purchase_receipt",
        sourceId: receipt.receiptId,
        reference: draft.poNumber,
        quantity: units,
        unitCost,
      });
      const [received] = await db
        .select()
        .from(purchaseOrders)
        .where(eq(purchaseOrders.id, draft.id));
      expect(received).toMatchObject({
        status: "enums.poStatus.received",
        subtotal: stockValue,
        taxAmount: 9.9,
        total: orderGross,
      });

      const lateNumber = "PO-FIXTURE-OVERDUE";
      await db.insert(purchaseOrders).values({
        companyId,
        vendorId: draft.vendorId,
        poNumber: lateNumber,
        status: "enums.poStatus.confirmed",
        currency: "EUR",
        createdByUserId: userId,
        expectedDeliveryDate: new Date("2020-01-01"),
      });
      const readStock = async (): Promise<
        z.infer<typeof stockDefinition.GET.responseSchema>
      > => {
        const reply = await getAtlasFixture(
          `${baseUrl}/api/${E2E_LOCALE}/inventory/stock/list`,
          { companyId, warehouseId },
          headers,
        );
        expect(reply.status).toBe(200);
        return z
          .object({
            success: z.literal(true),
            data: stockDefinition.GET.responseSchema,
          })
          .parse(await reply.json()).data;
      };
      expect((await readStock()).stockLevels).toMatchObject([
        {
          id: stock.id,
          quantityAvailable: units,
          reorderPoint: null,
          stockValue,
          isLowStock: true,
        },
      ]);

      const orderPath = endpointToUrlSegment(orderDefinition.GET);
      const stockPath = endpointToUrlSegment(stockDefinition.GET);
      const stockQuery = new URLSearchParams({
        "arg.companyId": companyId,
        "arg.warehouseId": warehouseId,
      });
      for (const locale of ["en-US", "de-DE", "sk-SK"] as const) {
        const { t: localized } = scopedTranslation.scopedT(locale);
        const { t: stockT } = inventoryTranslation.scopedT(locale);
        const orderReady = async (): Promise<void> => {
          await visibleText(draft.poNumber).waitFor();
          const currentStage = page
            .locator('[aria-current="step"]')
            .filter({
              hasText: localized("enums.poStatus.received"),
              visible: true,
            })
            .first();
          await currentStage.waitFor();
          await visibleText(
            localized("orderGet.get.widget.precision"),
          ).waitFor();
          await page
            .getByText(formatMoney(orderGross, "EUR", locale))
            .filter({ visible: true })
            .first()
            .waitFor();
        };
        const listQuery = new URLSearchParams({
          "arg.companyId": companyId,
          "arg.status": "enums.poStatus.received",
        });
        await fixtures.goto(
          `/tools/${endpointToUrlSegment(listOrders.GET)}?${listQuery}`,
          locale,
        );
        await page.setViewportSize({ width: 390, height: 844 });
        // The row is named after its supplier and shows the order number.
        const openOrder = page
          .getByRole("button")
          .filter({ hasText: draft.poNumber, visible: true })
          .first();
        await openOrder.waitFor({ timeout: 75_000 });
        await saveAdminViewMatrix(
          page,
          "fresh-purchasing-workflow",
          `${locale}-received-order-list`,
          async () => {
            await openOrder.waitFor();
            await visibleText(localized("enums.poStatus.received")).waitFor();
          },
        );
        await openOrder.click();
        await page.waitForURL(
          (url) =>
            url.pathname.endsWith("/tools/" + orderPath) &&
            url.searchParams.get("arg.poId") === draft.id,
        );
        await saveAdminViewMatrix(
          page,
          "fresh-purchasing-workflow",
          `${locale}-received-source-order`,
          orderReady,
        );
        await fixtures.goto(`/tools/${stockPath}?${stockQuery}`, locale);
        await saveAdminViewMatrix(
          page,
          "fresh-purchasing-workflow",
          `${locale}-warehouse-stock`,
          async () => {
            await visibleText(productName).waitFor();
            // Phone cards lead with availability and status, so the value is
            // read from the figure above the list, which every width shows.
            await visibleText(
              `${stockT("stockList.get.widget.stockValue")} ${formatMoney(stockValue, "EUR", locale)}`,
            ).waitFor();
            await visibleText(stockT(StockStatus.LOW)).waitFor();
          },
        );
      }
      await db
        .update(stockLevels)
        .set({
          quantityOnHand: DEFAULT_LOW_STOCK_THRESHOLD,
          unitCost: 12.38,
        })
        .where(eq(stockLevels.id, stock.id));
      expect((await readStock()).stockLevels).toMatchObject([
        {
          quantityAvailable: DEFAULT_LOW_STOCK_THRESHOLD,
          reorderPoint: null,
          isLowStock: false,
        },
      ]);
      await db
        .update(stockLevels)
        .set({
          reorderPoint: DEFAULT_LOW_STOCK_THRESHOLD,
        })
        .where(eq(stockLevels.id, stock.id));
      expect((await readStock()).stockLevels).toMatchObject([
        {
          quantityAvailable: DEFAULT_LOW_STOCK_THRESHOLD,
          reorderPoint: DEFAULT_LOW_STOCK_THRESHOLD,
          isLowStock: true,
        },
      ]);
      const { t: stockT } = inventoryTranslation.scopedT("en-US");
      await fixtures.goto(`/tools/${stockPath}?${stockQuery}`, "en-US");
      // At the reorder point the row is low again.
      await visibleText(productName).waitFor();
      await visibleText(stockT(StockStatus.LOW)).waitFor();

      // Received order -> supplier bill through the confirmation page.
      const convertToBill = submit(t("orderGet.get.widget.convertToBill"));
      await fixtures.open(orderDefinition.GET, {
        query: { poId: draft.id },
        ready: () => convertToBill.waitFor(),
      });
      await convertToBill.click();
      await visibleText(
        t("orderConvertToBill.post.widget.consequence"),
      ).waitFor();
      await submitAction(
        t("orderConvertToBill.post.title"),
        `${apiOrder}/convert-to-bill`,
      );
      const [billedOrder] = await db
        .select()
        .from(purchaseOrders)
        .where(eq(purchaseOrders.id, draft.id));
      expect(billedOrder?.status).toBe("enums.poStatus.billed");
      expect(billedOrder?.billId).toBeTruthy();
      const bills = await db
        .select()
        .from(paymentBills)
        .where(eq(paymentBills.companyId, companyId));
      expect(bills).toHaveLength(1);
      expect(bills[0]).toMatchObject({
        id: billedOrder?.billId,
        supplierName: vendorName,
        total: orderGross,
        journalEntryId: null,
      });
      expect(
        (
          await postAtlas(
            fixtures,
            `purchasing/order/${draft.id}/convert-to-bill`,
            {},
          )
        ).ok,
      ).toBe(false);

      // A second draft: sending it empty is refused, cancelling it works.
      const secondReply = await postAtlas(fixtures, "purchasing/order/create", {
        companyId,
        vendorId: vendor.id,
        currency: "EUR",
      });
      expect(secondReply.ok).toBe(true);
      const [second] = await db
        .select()
        .from(purchaseOrders)
        .where(
          and(
            eq(purchaseOrders.companyId, companyId),
            eq(purchaseOrders.status, "enums.poStatus.draft"),
          ),
        );
      expect(second).toBeTruthy();
      if (!second) return;
      expect(
        (await postAtlas(fixtures, `purchasing/order/${second.id}/send`, {}))
          .ok,
      ).toBe(false);
      const cancelOrder = submit(t("orderGet.get.widget.cancel"));
      await fixtures.open(orderDefinition.GET, {
        query: { poId: second.id },
        ready: () => cancelOrder.waitFor(),
      });
      await cancelOrder.click();
      await visibleText(t("orderCancel.post.widget.warning")).waitFor();
      await submitAction(
        t("orderCancel.post.title"),
        `/purchasing/order/${second.id}/cancel`,
      );
      const [cancelled] = await db
        .select()
        .from(purchaseOrders)
        .where(eq(purchaseOrders.id, second.id));
      expect(cancelled?.status).toBe("enums.poStatus.cancelled");

      // Deactivate the vendor, prove new orders refuse it, then reactivate it.
      await fixtures.open(deactivateVendor.POST, {
        query: { vendorId: vendor.id },
        ready: () =>
          visibleText(t("vendorDeactivate.post.widget.warning")).waitFor(),
      });
      await submitAction(
        t("vendorDeactivate.post.title"),
        `/purchasing/vendor/${vendor.id}/deactivate`,
      );
      const vendorActive = async (): Promise<boolean | undefined> =>
        (
          await db
            .select({ isActive: contactPartners.isActive })
            .from(contactPartners)
            .where(eq(contactPartners.id, vendor.id))
        )[0]?.isActive;
      expect(await vendorActive()).toBe(false);
      const refused = await postAtlas(fixtures, "purchasing/order/create", {
        companyId,
        vendorId: vendor.id,
        currency: "EUR",
      });
      expect(refused.ok).toBe(false);
      await fixtures.open(updateVendor.PATCH, {
        query: { vendorId: vendor.id },
        ready: () =>
          page
            .getByLabel(t("vendorUpdate.patch.name.label"), { exact: true })
            .waitFor(),
      });
      const nameInput = page.getByLabel(t("vendorUpdate.patch.name.label"), {
        exact: true,
      });
      for (let attempt = 0; attempt < 60; attempt++) {
        if ((await nameInput.inputValue()) === vendorName) break;
        await page.waitForTimeout(250);
      }
      expect(await nameInput.inputValue()).toBe(vendorName);
      await page
        .getByLabel(t("vendorUpdate.patch.isActive.label"), { exact: true })
        .click();
      const saved = page.waitForResponse(
        (reply) =>
          reply.request().method() === "PATCH" &&
          new URL(reply.url()).pathname.endsWith(
            `/purchasing/vendor/${vendor.id}/update`,
          ),
      );
      await submit(t("vendorUpdate.patch.widget.save")).click();
      expect((await saved).ok()).toBe(true);
      expect(await vendorActive()).toBe(true);
      const [stillNamed] = await db
        .select()
        .from(contactPartners)
        .where(eq(contactPartners.id, vendor.id));
      expect(stillNamed).toMatchObject({ name: vendorName, email: null });
    },
    300_000,
  );
});
