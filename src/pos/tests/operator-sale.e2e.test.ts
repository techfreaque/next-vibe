import { randomUUID } from "node:crypto";

import { eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { userRoles } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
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
  accountingPeriods,
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import {
  AccountSubtype,
  AccountType,
  LineType,
} from "@/chart-of-accounts/enum";
import {
  postAtlas,
  prepareAtlasCompany,
  saveAdminViewMatrix,
} from "@/chart-of-accounts/tests/atlas-workflow-fixture";
import { companies } from "@/companies/db";
import { stockLevels, stockMovements, warehouses } from "@/inventory/db";
import { catalogProducts } from "@/products/db";
import { ProductType } from "@/products/enum";
import { LINE_SETTLEMENT_V1 } from "@/tax/line-settlement";

import {
  posOrderItems,
  posOrders,
  posPayments,
  posSessions,
  posTerminals,
} from "../db";
import { PosOrderStatus, PosPaymentMethod, PosSessionStatus } from "../enum";
import { scopedTranslation } from "../i18n";
import { PosOrderAddItemRepository } from "../order/[orderId]/add-item/repository";
import { PosOrderAddPaymentRepository } from "../order/[orderId]/add-payment/repository";
import { PosOrderCompleteRepository } from "../order/[orderId]/complete/repository";
import { PosOrderCreateRepository } from "../order/create/repository";
import { scopedTranslation as registerTranslation } from "../session/[sessionId]/register/i18n";
import { PosSessionOpenRepository } from "../session/open/repository";

const resultId = z.object({
  success: z.literal(true),
  data: z.object({ result: z.object({ id: z.uuid() }) }),
});

describe("POS operator cash and stock on Atlas", () => {
  const e2e = useE2E("pos/operator-sale");

  e2e.it(
    "clicks through a taxable PLN sale and rolls stock and journal back on a short second SKU",
    async (fixture) => {
      const { page, baseUrl, cleanup } = fixture;
      const actor = await createTestUser(fixture.uniqueEmail("pos-operator"));
      expect(actor.success).toBe(true);
      if (!actor.success) {
        return;
      }
      const identity = {
        ...actor.data.user,
        roles: [UserPermissionRole.ADMIN, ...actor.data.user.roles],
      };
      cleanup(async () => deleteTestUser(identity.id));
      await db
        .insert(userRoles)
        .values({ userId: identity.id, role: UserPermissionRole.ADMIN });
      const { companyId, userId, headers } = await prepareAtlasCompany(
        fixture,
        "Synthetic POS books",
        identity,
      );
      const origin = new URL(baseUrl).origin;
      const localePaths = ["en-US", "de-DE", "sk-SK"];
      const scopedReads = new Set<string>();
      let receiptSessionId: string | undefined;
      await page.route(
        (target) =>
          target.origin === origin &&
          (scopedReads.has(target.pathname) ||
            (receiptSessionId &&
              target.href.includes(receiptSessionId) &&
              localePaths.some(
                (locale) => target.pathname === `/api/${locale}/pos/order/list`,
              )) ||
            (target.searchParams.get("companyId") === companyId &&
              localePaths.some((locale) =>
                [
                  `/api/${locale}/pos/dashboard`,
                  `/api/${locale}/pos/product-lookup`,
                ].includes(target.pathname),
              ))),
        async (route) => {
          if (endpointMethod(route.request()) !== "GET") {
            await route.fallback();
            return;
          }
          await route.continue({
            headers: {
              ...route.request().headers(),
              authorization: headers.authorization,
            },
          });
        },
      );
      const warehouse = randomUUID();
      const productIds = [randomUUID(), randomUUID()].toSorted();
      const [mainProductId, unavailableProductId] = productIds;
      const terminalName = "Fixture PLN Counter";
      const productName = "Fixture stocked notebook";
      const cash = randomUUID();
      const revenue = randomUUID();
      const vat = randomUUID();
      if (!mainProductId || !unavailableProductId) {
        return;
      }

      cleanup(async () => {
        const terminals = await db
          .select({ id: posTerminals.id })
          .from(posTerminals)
          .where(eq(posTerminals.companyId, companyId));
        for (const terminal of terminals) {
          const sessions = await db
            .select({ id: posSessions.id })
            .from(posSessions)
            .where(eq(posSessions.terminalId, terminal.id));
          for (const session of sessions) {
            await db
              .delete(posOrders)
              .where(eq(posOrders.sessionId, session.id));
            await db.delete(posSessions).where(eq(posSessions.id, session.id));
          }
          await db.delete(posTerminals).where(eq(posTerminals.id, terminal.id));
        }
        await db.delete(warehouses).where(eq(warehouses.id, warehouse));
        await db
          .delete(catalogProducts)
          .where(eq(catalogProducts.id, mainProductId));
        await db
          .delete(catalogProducts)
          .where(eq(catalogProducts.id, unavailableProductId));
      });

      await db
        .update(companies)
        .set({ currency: "PLN" })
        .where(eq(companies.id, companyId));
      const now = new Date();
      await db.insert(accountingPeriods).values({
        companyId,
        name: "Fixture open month",
        startDate: new Date(
          Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1),
        ),
        endDate: new Date(
          Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0),
        ),
      });
      await db.insert(accountNodes).values([
        {
          id: cash,
          companyId,
          code: "1000",
          name: "Fixture cash",
          type: AccountType.ASSET,
          subtype: AccountSubtype.CASH,
        },
        {
          id: revenue,
          companyId,
          code: "4100",
          name: "Fixture sales",
          type: AccountType.REVENUE,
          subtype: AccountSubtype.REVENUE_SALES,
        },
        {
          id: vat,
          companyId,
          code: "2100",
          name: "Fixture VAT",
          type: AccountType.LIABILITY,
          subtype: AccountSubtype.VAT_PAYABLE,
        },
      ]);
      await db.insert(warehouses).values({
        id: warehouse,
        companyId,
        name: "Fixture counter stock",
        code: "POS-1",
      });
      await db.insert(catalogProducts).values([
        {
          id: mainProductId,
          companyId,
          ownerUserId: userId,
          name: productName,
          sku: "FIX-POS-1",
          type: ProductType.PHYSICAL,
          basePrice: 19.99,
          currency: "PLN",
          defaultTaxRate: 0.23,
        },
        {
          id: unavailableProductId,
          companyId,
          ownerUserId: userId,
          name: "Fixture out of stock",
          sku: "FIX-POS-2",
          type: ProductType.PHYSICAL,
          basePrice: 19.99,
          currency: "PLN",
          defaultTaxRate: 0.23,
        },
      ]);
      await db.insert(stockLevels).values([
        {
          warehouseId: warehouse,
          productId: mainProductId,
          quantityOnHand: 5,
          quantityReserved: 1,
        },
        {
          warehouseId: warehouse,
          productId: unavailableProductId,
          quantityOnHand: 0,
        },
      ]);

      const terminalId = randomUUID();
      await db.insert(posTerminals).values({
        id: terminalId,
        companyId,
        name: terminalName,
        currency: "PLN",
        cashAccountNodeId: cash,
        warehouseId: warehouse,
      });

      const { t } = scopedTranslation.scopedT("en-US");
      const click = async (name: string): Promise<void> => {
        await page.getByRole("button", { name, exact: true }).last().click();
      };
      const show = async (label: string): Promise<void> => {
        await page
          .getByText(label, { exact: true })
          .filter({ visible: true })
          .first()
          .waitFor({ timeout: 45_000 });
      };
      const waitForPost = (suffix: string) =>
        page.waitForResponse(
          (reply) =>
            reply.request().method() === "POST" &&
            new URL(reply.url()).pathname.endsWith(suffix),
        );

      const { t: reg } = registerTranslation.scopedT("en-US");
      const closeDrawer = async (sessionId: string): Promise<void> => {
        await page.goto(
          `${baseUrl}/en-US/tools/pos-register?arg.sessionId=${sessionId}`,
          { waitUntil: "commit", timeout: 60_000 },
        );
        await click(reg("widget.closeTill"));
        await page
          .getByLabel(t("sessionClose.post.closingFloat.label"), {
            exact: true,
          })
          .fill("74.59");
        const closing = waitForPost("/pos/session/close");
        await click(t("sessionGet.get.widget.closeSession"));
        const closed = await closing;
        expect(closed.ok()).toBe(true);
        expect(await closed.json()).toMatchObject({
          success: true,
          data: {
            result: {
              cashSalesTotal: 24.59,
              expectedFloat: 74.59,
              variance: 0,
            },
          },
        });
        await show(t("sessionClose.post.widget.reconciliationTitle"));
        await show(t("sessionClose.post.widget.balanced"));
        expect(
          await page
            .getByText(t("sessionClose.post.success.description"), {
              exact: true,
            })
            .count(),
        ).toBe(0);
        expect(
          await page
            .getByText(sessionId.slice(0, 8).toUpperCase(), { exact: true })
            .count(),
        ).toBe(0);
        await show(t("sessionClose.post.widget.orderCount", { count: "1" }));
        if (process.env["POS_OPERATOR_SHOTS"] === "1") {
          await saveAdminViewMatrix(page, "pos", "operator-drawer-en");
        }
      };

      const verifyDirectReceipts = async (
        orderId: string,
        orderNumber: string,
      ): Promise<void> => {
        for (const locale of ["de-DE", "sk-SK"] as const) {
          const { t: localized } = scopedTranslation.scopedT(locale);
          await page.goto(
            `${baseUrl}/${locale}/tools/pos-order-get?orderId=${orderId}`,
            { waitUntil: "commit", timeout: 60_000 },
          );
          await show(localized("orderGet.get.widget.completedReadOnly"));
          const backToOrders = page
            .locator("[data-control-panel-breadcrumbs]")
            .getByRole("button")
            .first();
          await backToOrders.waitFor({ state: "visible" });
          await show(localized("orderGet.get.widget.completedReadOnly"));
          await show(formatMoney(24.59, "PLN", locale));
          if (process.env["POS_OPERATOR_SHOTS"] === "1") {
            await saveAdminViewMatrix(
              page,
              "pos",
              `operator-receipt-${locale.slice(0, 2)}`,
            );
          }
          await backToOrders.click();
          await page.waitForURL((url) =>
            url.pathname.endsWith("/tools/pos-order-list"),
          );
          await show(orderNumber);
        }
      };

      if (process.env["POS_REVIEW_FOCUSED"] === "1") {
        const locale = "en-US";
        const logger = createEndpointLogger(false, locale);
        const opening = await PosSessionOpenRepository.openSession(
          { details: { terminalId, openingFloat: 50 } },
          logger,
          userId,
          locale,
        );
        const sessionId = resultId.parse(opening).data.result.id;
        const creation = await PosOrderCreateRepository.createOrder(
          { details: { sessionId } },
          userId,
          logger,
          locale,
        );
        const { id: orderId } = resultId.parse(creation).data.result;
        const added = await PosOrderAddItemRepository.addItem(
          { orderId, item: { productId: mainProductId, quantity: 1 } },
          userId,
          logger,
          locale,
          orderId,
        );
        expect(added.success).toBe(true);
        const tender = await PosOrderAddPaymentRepository.addPayment(
          { details: { orderId, method: PosPaymentMethod.CASH, amount: 25 } },
          userId,
          logger,
          locale,
          orderId,
        );
        expect(tender.success).toBe(true);
        const completed = await PosOrderCompleteRepository.completeOrder(
          { orderId },
          userId,
          logger,
          locale,
          orderId,
        );
        expect(completed.success).toBe(true);
        const [posted] = await db
          .select()
          .from(posOrders)
          .where(eq(posOrders.id, orderId));
        expect(posted?.journalEntryId).toBeTruthy();
        const orderNumber = z.string().parse(posted?.orderNumber);
        receiptSessionId = sessionId;
        for (const language of localePaths) {
          scopedReads.add(`/api/${language}/pos/session/${sessionId}/get`);
          scopedReads.add(`/api/${language}/pos/order/${orderId}/get`);
        }
        await page.goto(
          `${baseUrl}/en-US/tools/pos-dashboard?arg.companyId=${companyId}`,
          { waitUntil: "commit", timeout: 60_000 },
        );
        for (const language of localePaths) {
          scopedReads.add(`/api/${language}/pos/session/${sessionId}/register`);
        }
        await show(terminalName);
        await closeDrawer(sessionId);
        await verifyDirectReceipts(orderId, orderNumber);
        return;
      }

      const search = page.locator("#pos-register-search");
      const openTillFromPage = async (
        openingFloat: string,
      ): Promise<string> => {
        await show(terminalName);
        await click(t("shared.openTill"));
        await page.waitForURL(
          (url) =>
            url.pathname.endsWith("/tools/pos-session-open") &&
            url.searchParams.get("arg.details.terminalId") === terminalId,
        );
        await page
          .getByLabel(t("sessionOpen.post.openingFloat.label"), { exact: true })
          .fill(openingFloat);
        const opening = waitForPost("/pos/session/open");
        await click(t("shared.openTill"));
        const opened = await opening;
        expect(opened.ok()).toBe(true);
        const id = resultId.parse(await opened.json()).data.result.id;
        for (const locale of localePaths) {
          scopedReads.add(`/api/${locale}/pos/session/${id}/get`);
          scopedReads.add(`/api/${locale}/pos/session/${id}/register`);
        }
        await page.waitForURL(
          (url) =>
            url.pathname.endsWith("/tools/pos-register") &&
            url.searchParams.get("arg.sessionId") === id,
        );
        await search.waitFor({ timeout: 60_000 });
        return id;
      };
      scopedReads.add("/api/en-US/pos/terminal/list");
      await page.goto(
        `${baseUrl}/en-US/tools/pos-dashboard?arg.companyId=${companyId}`,
        {
          waitUntil: "domcontentloaded",
        },
      );
      const sessionId = await openTillFromPage("50");
      receiptSessionId = sessionId;
      await page.goBack({ waitUntil: "commit" });
      await page.waitForURL((url) =>
        url.pathname.endsWith("/tools/pos-dashboard"),
      );
      await show(terminalName);
      await page.goForward({ waitUntil: "commit" });
      await search.waitFor({ timeout: 60_000 });

      // The till screen: a scanner types the SKU and Enter, the sale starts itself.
      const creating = waitForPost("/pos/order/create");
      const adding = waitForPost("/add-item");
      await search.fill("FIX-POS-1");
      await search.press("Enter");
      const created = await creating;
      expect(created.ok()).toBe(true);
      const orderId = resultId.parse(await created.json()).data.result.id;
      for (const locale of localePaths) {
        scopedReads.add(`/api/${locale}/pos/order/${orderId}/get`);
      }
      const orderPath = `pos/order/${orderId}`;
      expect((await adding).ok()).toBe(true);
      await show(productName);
      await show(formatMoney(24.59, "PLN", "en-US"));

      await page
        .getByLabel(reg("widget.tender.amount"), { exact: true })
        .fill("25");
      await show(
        reg("widget.tender.changeHint", {
          amount: formatMoney(0.41, "PLN", "en-US"),
        }),
      );
      if (process.env["POS_OPERATOR_SHOTS"] === "1") {
        await saveAdminViewMatrix(page, "pos", "operator-tender-en");
      }
      const paying = waitForPost("/add-payment");
      const completing = waitForPost("/complete");
      await click(
        reg("widget.tender.pay", { amount: formatMoney(25, "PLN", "en-US") }),
      );
      const paid = await paying;
      expect(paid.ok()).toBe(true);
      expect(await paid.json()).toMatchObject({
        success: true,
        data: { result: { change: 0.41, outstanding: 0 } },
      });
      expect((await completing).ok()).toBe(true);
      await show(reg("widget.receipt.title"));
      await show(reg("widget.receipt.giveChange"));
      await click(reg("widget.receipt.open"));
      await show(t("orderGet.get.widget.completedReadOnly"));
      expect(
        await page
          .locator("[data-control-panel-breadcrumbs]")
          .getByRole("button")
          .first()
          .isVisible(),
      ).toBe(true);
      await show(t("orderGet.get.widget.completedReadOnly"));
      await show(formatMoney(24.59, "PLN", "en-US"));
      if (process.env["POS_OPERATOR_SHOTS"] === "1") {
        await saveAdminViewMatrix(page, "pos", "operator-receipt-en");
      }
      await closeDrawer(sessionId);

      const [drawer] = await db
        .select()
        .from(posSessions)
        .where(eq(posSessions.id, sessionId));
      expect(drawer).toMatchObject({
        status: PosSessionStatus.CLOSED,
        closingFloat: 74.59,
      });
      const [order] = await db
        .select()
        .from(posOrders)
        .where(eq(posOrders.id, orderId));
      expect(order).toMatchObject({
        currency: "PLN",
        subtotal: 19.99,
        taxAmount: 4.6,
        total: 24.59,
        status: PosOrderStatus.COMPLETED,
      });
      const orderNumber = z.string().parse(order?.orderNumber);
      const [payment] = await db
        .select()
        .from(posPayments)
        .where(eq(posPayments.orderId, orderId));
      expect(payment).toMatchObject({ change: 0.41, amount: 25 });
      expect(
        (await postAtlas(fixture, `${orderPath}/complete`, { orderId })).ok,
      ).toBe(false);
      expect(
        await db
          .select()
          .from(stockMovements)
          .where(eq(stockMovements.sourceId, orderId)),
      ).toMatchObject([
        {
          productId: mainProductId,
          warehouseId: warehouse,
          sourceType: "POS_ORDER",
          quantity: -1,
        },
      ]);
      const [entry] = await db
        .select()
        .from(journalEntries)
        .where(eq(journalEntries.sourceId, orderId));
      expect(entry?.id).toBeTruthy();
      if (entry) {
        const posted = await db
          .select()
          .from(journalEntryLines)
          .where(eq(journalEntryLines.journalEntryId, entry.id));
        expect(posted).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              accountId: cash,
              amount: 24.59,
              type: LineType.DEBIT,
            }),
            expect.objectContaining({
              accountId: revenue,
              amount: 19.99,
              type: LineType.CREDIT,
            }),
            expect.objectContaining({
              accountId: vat,
              amount: 4.6,
              type: LineType.CREDIT,
            }),
          ]),
        );
      }

      await page.goto(
        `${baseUrl}/en-US/tools/pos-terminals?arg.companyId=${companyId}`,
        {
          waitUntil: "domcontentloaded",
        },
      );
      const failedDrawerId = await openTillFromPage("0");
      const otherOrder = await postAtlas(fixture, "pos/order/create", {
        details: { sessionId: failedDrawerId },
      });
      const failedOrderId = resultId.parse(await otherOrder.json()).data.result
        .id;
      const failedPath = `pos/order/${failedOrderId}`;
      for (const productId of productIds) {
        expect(
          (
            await postAtlas(fixture, `${failedPath}/add-item`, {
              orderId: failedOrderId,
              item: { productId, quantity: 1 },
            })
          ).ok,
        ).toBe(true);
      }
      expect(
        (
          await postAtlas(fixture, `${failedPath}/add-payment`, {
            details: {
              orderId: failedOrderId,
              method: PosPaymentMethod.CASH,
              amount: 50,
            },
          })
        ).ok,
      ).toBe(true);
      expect(
        (
          await postAtlas(fixture, `${failedPath}/complete`, {
            orderId: failedOrderId,
          })
        ).ok,
      ).toBe(false);
      expect(
        await db
          .select()
          .from(stockMovements)
          .where(eq(stockMovements.sourceId, failedOrderId)),
      ).toEqual([]);
      expect(
        await db
          .select()
          .from(journalEntries)
          .where(eq(journalEntries.sourceId, failedOrderId)),
      ).toEqual([]);
      const [untouched] = await db
        .select()
        .from(posOrders)
        .where(eq(posOrders.id, failedOrderId));
      expect(untouched).toMatchObject({
        status: PosOrderStatus.OPEN,
        journalEntryId: null,
      });
      const levels = await db
        .select()
        .from(stockLevels)
        .where(eq(stockLevels.warehouseId, warehouse));
      expect(
        levels.find(({ productId }) => productId === mainProductId),
      ).toMatchObject({ quantityOnHand: 4, quantityReserved: 1 });

      await verifyDirectReceipts(orderId, orderNumber);

      const roundedOrder = await postAtlas(fixture, "pos/order/create", {
        details: { sessionId: failedDrawerId },
      });
      const roundedId = resultId.parse(await roundedOrder.json()).data.result
        .id;
      const roundedPath = `pos/order/${roundedId}`;
      const addRoundedLine = async (description: string): Promise<string> => {
        const added = await postAtlas(fixture, `${roundedPath}/add-item`, {
          orderId: roundedId,
          item: { description, quantity: 1, unitPrice: 1.07, taxRate: 0.23 },
        });
        const payload: ReturnType<typeof resultId.parse> = resultId.parse(
          await added.json(),
        );
        return payload.data.result.id;
      };
      await addRoundedLine("Synthetic cent line A");
      const removableId = await addRoundedLine("Synthetic cent line B");
      const removed = await postAtlas(fixture, `${roundedPath}/remove-item`, {
        details: { orderId: roundedId, itemId: removableId },
      });
      expect(removed.ok).toBe(true);
      const [afterRemoval] = await db
        .select()
        .from(posOrders)
        .where(eq(posOrders.id, roundedId));
      expect(afterRemoval).toMatchObject({
        subtotal: 1.07,
        taxAmount: 0.25,
        total: 1.32,
      });
      await addRoundedLine("Synthetic cent line B");
      const lineAmounts = await db
        .select()
        .from(posOrderItems)
        .where(eq(posOrderItems.orderId, roundedId));
      expect(lineAmounts).toHaveLength(2);
      for (const line of lineAmounts) {
        expect(line).toMatchObject({
          quantity: 1,
          unitPrice: 1.07,
          taxAmount: 0.25,
          lineTotal: 1.32,
        });
      }
      for (const amount of [1.32, 1.32]) {
        const tender = await postAtlas(fixture, `${roundedPath}/add-payment`, {
          details: {
            orderId: roundedId,
            method: PosPaymentMethod.CASH,
            amount,
          },
        });
        expect(tender.ok).toBe(true);
      }
      expect(
        (
          await postAtlas(fixture, `${roundedPath}/complete`, {
            orderId: roundedId,
          })
        ).ok,
      ).toBe(true);
      const [rounded] = await db
        .select()
        .from(posOrders)
        .where(eq(posOrders.id, roundedId));
      expect(rounded).toMatchObject({
        currency: "PLN",
        subtotal: 2.14,
        taxAmount: 0.5,
        total: 2.64,
        status: PosOrderStatus.COMPLETED,
        lineSettlement: LINE_SETTLEMENT_V1,
      });
      const roundedEntryId = z.uuid().parse(rounded?.journalEntryId);
      const roundedPosting = await db
        .select()
        .from(journalEntryLines)
        .where(eq(journalEntryLines.journalEntryId, roundedEntryId));
      expect(roundedPosting).toHaveLength(4);
      expect(
        roundedPosting.filter((line) => line.type === LineType.DEBIT),
      ).toMatchObject([
        { accountId: cash, amount: 1.32 },
        { accountId: cash, amount: 1.32 },
      ]);
      expect(roundedPosting).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            accountId: revenue,
            amount: 2.14,
            type: LineType.CREDIT,
          }),
          expect.objectContaining({
            accountId: vat,
            amount: 0.5,
            type: LineType.CREDIT,
          }),
        ]),
      );

      scopedReads.add(`/api/en-US/${roundedPath}/get`);
      await page.goto(
        `${baseUrl}/en-US/tools/pos-order-get?orderId=${roundedId}`,
        {
          waitUntil: "commit",
          timeout: 60_000,
        },
      );
      await show(t("orderGet.get.widget.completedReadOnly"));
      await show("Synthetic cent line A");
      await show("Synthetic cent line B");
      await show(formatMoney(1.32, "PLN", "en-US"));
      await show(formatMoney(2.64, "PLN", "en-US"));
      if (process.env["POS_OPERATOR_SHOTS"] === "1") {
        await saveAdminViewMatrix(page, "pos", "operator-cent-receipt-en");
      }
    },
  );
});
