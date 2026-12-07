import { randomUUID } from "node:crypto";

import { inArray } from "drizzle-orm";

import { createE2ECreditUser } from "next-vibe/agent/ai-stream/testing/e2e-credit-user";
import { db } from "next-vibe/database";
import { waitForToolsShell } from "next-vibe/help-tool/shell/test-helpers";
import { E2E_LOCALE } from "next-vibe/tooling/testing/e2e/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { describe, expect } from "vitest";

import { authAtlas } from "@/chart-of-accounts/tests/atlas-workflow-fixture";
import { paymentTransactions } from "@/payment/db";
import { PaymentProvider, PaymentStatus } from "@/payment/enum";

import { scopedTranslation } from "./i18n";

describe("Payment collection keyboard controls", () => {
  const e2e = useE2E("payment-collection-keyboard");
  for (const width of [390, 1440]) {
    e2e.it(`moves, previews and opens the same payment at ${width}px`, async (fixtures) => {
      const { cleanup, gotoReady, page } = fixtures;
      const customer = await createE2ECreditUser(`collection-keyboard-${width}`, 0);
      cleanup(customer.remove);
      const earlier = randomUUID();
      const later = randomUUID();
      const distinctDay = Number.parseInt(earlier.slice(0, 8), 16) % 29_000;
      const day = new Date(Date.UTC(1900, 0, distinctDay + 1)).toISOString().slice(0, 10);
      cleanup(async () => {
        await db
          .delete(paymentTransactions)
          .where(inArray(paymentTransactions.id, [earlier, later]));
      });
      await db.insert(paymentTransactions).values([
        {
          id: earlier,
          userId: customer.user.id,
          amount: "12.34",
          currency: "USD",
          status: PaymentStatus.SUCCEEDED,
          provider: PaymentProvider.STRIPE,
          createdAt: new Date(`${day}T08:00:00Z`),
        },
        {
          id: later,
          userId: customer.user.id,
          amount: "23.45",
          currency: "USD",
          status: PaymentStatus.SUCCEEDED,
          provider: PaymentProvider.STRIPE,
          createdAt: new Date(`${day}T13:00:00Z`),
        },
      ]);
      await authAtlas(fixtures, await resolveTestAdminUser());
      await page.setViewportSize({ width, height: 844 });
      const { t } = scopedTranslation.scopedT(E2E_LOCALE);
      const collection = page
        .getByRole("main")
        .locator("[data-collection-workspace]")
        .filter({ visible: true });
      const rows = collection.getByRole("button", {
        name: t("openNamed", { name: customer.email }),
        exact: true,
      });
      const previews = collection.getByRole("button", {
        name: t("peekNamed", { name: customer.email }),
        exact: true,
      });
      const earlierRow = rows.nth(1);
      await gotoReady(`/tools/payment-processor?arg.from=${day}&arg.to=${day}`, async () => {
        await waitForToolsShell(page);
        await page.waitForFunction(
          () =>
            Array.from(document.querySelectorAll("main [data-collection-workspace]")).filter(
              (node) => node.getClientRects().length > 0,
            ).length === 1,
        );
        await earlierRow.waitFor();
      });
      expect(await rows.count()).toBe(2);

      const first = await rows.first().boundingBox();
      expect(first).not.toBeNull();
      expect((first?.y ?? 844) + (first?.height ?? 0)).toBeLessThanOrEqual(844);

      const checkbox = collection
        .getByRole("checkbox", {
          name: t("selectRow", { name: customer.email }),
          exact: true,
        })
        .nth(1);
      await checkbox.focus();
      await page.keyboard.press("Space");
      expect(await checkbox.isChecked()).toBe(true);
      expect(await page.getByRole("dialog").count()).toBe(0);

      const selectPage = collection.getByRole("checkbox", {
        name: t("selectPage"),
        exact: true,
      });
      await selectPage.focus();
      await page.keyboard.press("Space");
      expect(await selectPage.isChecked()).toBe(true);
      await page.keyboard.press("Space");
      expect(await checkbox.isChecked()).toBe(false);

      await rows.first().focus();
      await page.keyboard.press("j");
      expect(
        await earlierRow.evaluate((element) => element === element.ownerDocument.activeElement),
      ).toBe(true);
      const earlierPreview = previews.nth(1);
      await page.keyboard.press("Space");
      const peek =
        width < 1024
          ? page.getByRole("dialog")
          : page.getByRole("region", { name: customer.email, exact: true });
      await peek.getByText(earlier, { exact: true }).waitFor();
      await page.keyboard.press("Escape");
      await peek.waitFor({ state: "hidden" });
      await page.waitForFunction(
        (id) => document.activeElement?.id === id,
        await earlierRow.getAttribute("id"),
      );

      await earlierPreview.focus();
      await page.keyboard.press("Space");
      await peek.getByText(earlier, { exact: true }).waitFor();
      await page.keyboard.press("Escape");
      await peek.waitFor({ state: "hidden" });
      await page.waitForFunction(
        (id) => document.activeElement?.id === id,
        await earlierPreview.getAttribute("id"),
      );
      await earlierRow.focus();
      await page.keyboard.press("Enter");
      await page.waitForURL(
        (url) =>
          url.searchParams.get("arg.transactionId") === earlier &&
          url.searchParams.get("arg.userId") === customer.user.id,
      );
    });
  }
});
