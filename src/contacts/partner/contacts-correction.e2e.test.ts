import { eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import { waitForToolsShell } from "next-vibe/help-tool/shell/test-helpers";
import { E2E_LOCALE } from "next-vibe/tooling/testing/e2e/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { scopedTranslation as panelTranslation } from "next-vibe/unified-ui/templates/control-panel/i18n";
import { describe, expect } from "vitest";

import { prepareAtlasCompany } from "@/chart-of-accounts/tests/atlas-workflow-fixture";

import { contactPartners } from "../db";
import { PartnerKind, PartnerRoleFilter } from "../enum";
import { scopedTranslation } from "../i18n";

describe("Contacts correction and supplier lookup", () => {
  const e2e = useE2E("contacts-correction");

  e2e.it("fits the role switch, clears a customer search and exposes contact editing", async (fixtures) => {
    const { cleanup, gotoReady, page } = fixtures;
    const { companyId } = await prepareAtlasCompany(
      fixtures,
      "Contacts correction test",
    );
    const customer = "Correction Test Customer";
    const supplier = "Correction Test Supplier";
    const phone = "+49 30 555 0102";
    cleanup(async () => {
      await db
        .delete(contactPartners)
        .where(eq(contactPartners.companyId, companyId));
    });
    await db.insert(contactPartners).values([
      { companyId, name: customer, kind: PartnerKind.COMPANY, isCustomer: true, phone },
      { companyId, name: supplier, kind: PartnerKind.COMPANY, isVendor: true },
    ]);
    const { t } = scopedTranslation.scopedT(E2E_LOCALE);
    const { t: panelT } = panelTranslation.scopedT(E2E_LOCALE);
    await page.setViewportSize({ width: 390, height: 844 });
    const main = page.getByRole("main").filter({ visible: true });
    const search = main.getByPlaceholder(t("fields.search.placeholder"));
    const suppliers = main.getByRole("tab", {
      name: new RegExp(t(PartnerRoleFilter.VENDOR)),
    });
    const customerRow = main.getByRole("button", {
      name: panelT("open", { name: customer }),
      exact: true,
    });
    await gotoReady(
      `/tools/contacts-partners?app=contacts&arg.companyId=${companyId}`,
      async () => {
        await waitForToolsShell(page);
        await customerRow.waitFor();
      },
    );
    const tabBounds = await suppliers.boundingBox();
    expect(tabBounds).not.toBeNull();
    expect((tabBounds?.x ?? 390) + (tabBounds?.width ?? 1)).toBeLessThanOrEqual(390);

    await search.fill(customer);
    await page.waitForURL((url) => url.searchParams.get("arg.search") === customer);
    await main.locator("[data-resource-card]").getByText(phone, { exact: true }).waitFor();
    await suppliers.click();
    await page.waitForURL((url) =>
      url.searchParams.get("arg.role") === PartnerRoleFilter.VENDOR &&
      !url.searchParams.has("arg.search"),
    );
    expect(await search.inputValue()).toBe("");
    await main.getByRole("button", {
      name: panelT("open", { name: supplier }),
      exact: true,
    }).click();
    await main.getByText(t("widget.supplierRelationship"), { exact: true }).waitFor();
    await main.getByRole("button", { name: t("widget.edit"), exact: true }).waitFor();
  });
  e2e.it("keeps Save in view and confirms the corrected phone at both widths", async (fixtures) => {
    const { cleanup, gotoReady, page } = fixtures;
    const { companyId } = await prepareAtlasCompany(
      fixtures,
      "Contacts phone save test",
    );
    const partnerId = crypto.randomUUID();
    const name = "Phone Save Test Customer";
    let savedPhone = "+49 30 555 0120";
    cleanup(async () => {
      await db.delete(contactPartners).where(eq(contactPartners.id, partnerId));
    });
    await db.insert(contactPartners).values({
      id: partnerId,
      companyId,
      name,
      kind: PartnerKind.COMPANY,
      isCustomer: true,
      phone: savedPhone,
      addressLine1: "Musterweg 18",
      postalCode: "10115",
      city: "Berlin",
      country: "DE",
    });
    const { t } = scopedTranslation.scopedT(E2E_LOCALE);
    const main = page.getByRole("main").filter({ visible: true });
    const edit = main.getByRole("button", {
      name: t("widget.edit"),
      exact: true,
    });
    await page.setViewportSize({ width: 390, height: 844 });
    await gotoReady(
      `/tools/contacts-partner?app=contacts&arg.partnerId=${partnerId}`,
      async () => {
        await waitForToolsShell(page);
        await edit.waitFor();
      },
    );
    for (const [width, height] of [
      [390, 844],
      [1440, 900],
    ] as const) {
      await page.setViewportSize({ width, height });
      await edit.click();
      const phone = main.getByLabel(t("fields.phone.label"), { exact: true });
      await phone.and(page.locator(`input[value="${savedPhone}"]`)).waitFor();
      const corrected = `+49 30 555 ${width}`;
      await phone.fill(corrected);
      const save = main.getByRole("button", {
        name: t("widget.save"),
        exact: true,
      });
      const bounds = await save.boundingBox();
      expect(bounds).not.toBeNull();
      expect((bounds?.y ?? height) + (bounds?.height ?? 1)).toBeLessThanOrEqual(
        height,
      );
      await save.click();

      await main.getByText(t("update.success.title"), { exact: true }).waitFor();
      await main
        .getByText(`${t("fields.phone.label")}: ${corrected}`, { exact: true })
        .waitFor();
      await main
        .getByRole("button", { name: t("widget.openContact"), exact: true })
        .click();
      await edit.waitFor();
      const recordPhone = main.getByText(corrected, { exact: false });
      await recordPhone.waitFor();
      const phoneBounds = await recordPhone.boundingBox();
      expect(phoneBounds).not.toBeNull();
      expect(
        (phoneBounds?.y ?? height) + (phoneBounds?.height ?? 1),
      ).toBeLessThanOrEqual(height);
      await main
        .locator("[data-record-next-action]")
        .getByRole("button", { name: t("widget.newQuote"), exact: true })
        .waitFor();
      savedPhone = corrected;
    }
  });
});
