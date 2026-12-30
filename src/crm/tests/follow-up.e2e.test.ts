import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import { describe, expect } from "vitest";

import { scopedTranslation } from "../i18n";
import { createCrmCompany, deleteCrmCompany } from "./fixture";

describe("CRM follow-up", () => {
  const e2e = useE2E("crm/follow-up");

  e2e.it(
    "saves an inquiry, plans tomorrow’s call and finds the inquiry in its new phase",
    async ({ page, loginAs, cleanup, gotoReady }) => {
      const admin = await resolveTestAdminUser();
      const companyId = await createCrmCompany({
        ownerUserId: admin.id,
        name: "CRM follow-up fixture",
      });
      if (!companyId) {
        expect(companyId).toBeTruthy();
        return;
      }
      cleanup(() => deleteCrmCompany(companyId));
      await loginAs(admin);
      await page.setViewportSize({ width: 390, height: 844 });

      const locale = "de-DE";
      const { t } = scopedTranslation.scopedT(locale);
      const button = (name: string) =>
        page.getByRole("button", { name, exact: true });
      const visibleText = (name: string) =>
        page.getByText(name, { exact: true }).waitFor();
      const titleField = page.locator('[data-field="title"] input');
      const amountField = page.getByRole("textbox", {
        name: t("response.expectedRevenue"),
        exact: true,
      });
      await gotoReady(
        `/tools/crm-opportunity-create?app=crm&catalogCompanyId=${companyId}&arg.companyId=${companyId}`,
        () => titleField.waitFor(),
        locale,
      );
      const customer = page.getByText(t("fields.partnerId.label"), { exact: true });
      expect(await customer.isVisible()).toBe(true);
      const customerBox = await customer.boundingBox();
      expect((customerBox?.y ?? 844) + (customerBox?.height ?? 0)).toBeLessThan(844);

      const title = "Angebot für fünf Musterkörbe";
      await titleField.fill(title);
      await amountField.fill("425");
      await button(t("inquiry.saveInquiry")).click();
      await visibleText(t("inquiry.inquirySaved"));
      await button(t("widget.openOpportunity")).click();

      const scheduleCall = button(t("inquiry.scheduleCall"));
      await scheduleCall.waitFor();
      const action = await scheduleCall.boundingBox();
      expect(action?.y).toBeGreaterThanOrEqual(0);
      expect((action?.y ?? 844) + (action?.height ?? 0)).toBeLessThan(844);
      await visibleText(t("response.expectedRevenue"));
      await visibleText(t("response.weightedRevenue"));
      await visibleText(formatMoney(425, "EUR", locale));
      await visibleText(formatMoney(42.5, "EUR", locale));
      await button(t("inquiry.recordCall")).waitFor();
      await button(t("opportunityGet.widget.createQuote")).waitFor();

      await scheduleCall.click();
      const subject = "Musterkörbe und Liefertermin besprechen";
      await page.locator('[data-field="summary"] input').fill(subject);
      const tomorrow = await page.evaluate(() => {
        const date = new Date();
        date.setDate(date.getDate() + 1);
        return new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
          .toISOString()
          .slice(0, 10);
      });
      await button(t("inquiry.tomorrow")).click();
      await button(t("widget.save")).click();
      await visibleText(t("inquiry.callDate", { date: formatDocDate(tomorrow, locale) }));
      await visibleText(`${t("enums.activityKind.call")}: ${subject}`);
      expect(await scheduleCall.count()).toBe(0);
      await button(t("opportunityGet.widget.scheduleActivity")).waitFor();

      const stage = t("stages.qualified");
      const currentStage = page.locator('[aria-current="step"]').getByText(stage);
      await button("Weitere Schritte").click();
      await page.getByRole("menuitem", { name: stage, exact: true }).click();
      await currentStage.waitFor();

      await page.setViewportSize({ width: 1440, height: 900 });
      const search = page.getByRole("textbox", { name: "Einträge suchen" });
      await gotoReady(
        `/tools/crm-pipeline?app=crm&catalogCompanyId=${companyId}&arg.companyId=${companyId}`,
        () => search.waitFor(),
        locale,
      );
      await search.fill(title);
      await search.press("Enter");
      const row = page.getByRole("row").filter({ hasText: title });
      await row.getByText(stage, { exact: true }).waitFor();
    },
  );
});
