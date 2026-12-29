import { eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import { E2E_LOCALE } from "next-vibe/tooling/testing/e2e/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { createTestUser, deleteTestUser } from "next-vibe/tooling/testing/testing-suite/test-users";
import { scopedTranslation as collectionTranslation } from "next-vibe/unified-ui/templates/collection/i18n";
import { describe, expect } from "vitest";

import { exchangeRates } from "@/chart-of-accounts/db";
import { authAtlas, getAtlasFixture, prepareAtlasCompany } from "@/chart-of-accounts/tests/atlas-workflow-fixture";

import definition from "./definition";

describe("Exchange rates collection", () => {
  const e2e = useE2E("chart-of-accounts/exchange-rates/list");

  e2e.it("opens a manual rate and hides its record from other companies", async (fixtures) => {
    const owner = await createTestUser(fixtures.uniqueEmail("rate-owner"));
    const stranger = await createTestUser(fixtures.uniqueEmail("rate-stranger"));
    if (owner.success) {
      fixtures.cleanup(() => deleteTestUser(owner.data.user.id));
    }
    if (stranger.success) {
      fixtures.cleanup(() => deleteTestUser(stranger.data.user.id));
    }
    expect(owner.success && stranger.success).toBe(true);
    if (!owner.success || !stranger.success) {
      return;
    }
    const { companyId } = await prepareAtlasCompany(fixtures, "Exchange rate fixture", owner.data.user);
    const id = crypto.randomUUID();
    fixtures.cleanup(async () => {
      await db.delete(exchangeRates).where(eq(exchangeRates.id, id));
    });
    await db.insert(exchangeRates).values({
      id, companyId, baseCurrency: "EUR", quoteCurrency: "ZMW",
      rate: 31.1234, rateDate: "2090-02-01", source: "MANUAL",
    });
    const { page } = fixtures;
    const { t } = collectionTranslation.scopedT(E2E_LOCALE);
    await page.setViewportSize({ width: 390, height: 844 });
    const row = page.getByRole("button", { name: t("openNamed", { name: "ZMW" }), exact: true }).filter({ visible: true }).first();
    await fixtures.open(definition.GET, {
      query: { currency: "ZMW" },
      ready: () => row.waitFor(),
    });
    await row.click();
    await page.getByRole("heading", { name: "EUR / ZMW", exact: true }).first().waitFor();

    const strangerHeaders = await authAtlas(fixtures, stranger.data.user);
    const response = await getAtlasFixture(
      `${fixtures.baseUrl}/api/${E2E_LOCALE}/chart-of-accounts/exchange-rates/list/${id}`,
      {},
      strangerHeaders,
    );
    expect(response.status).toBe(404);
  });
});
