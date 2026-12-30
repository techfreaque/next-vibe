import { eq } from "drizzle-orm";
import { Languages } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { E2E_HYDRATION_TIMEOUT_MS } from "next-vibe/tooling/testing/e2e/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe, expect } from "vitest";

import { prepareAtlasCompany } from "@/chart-of-accounts/tests/atlas-workflow-fixture";
import { workspaceCompanyCookieName } from "@/companies/_shared/workspace-company";

import { newsletterSubscriptions } from "../db";
import { scopedTranslation } from "./i18n";

describe("Newsletter draft", () => {
  const e2e = useE2E("newsletter/write");

  e2e.it(
    "keeps the message and audience through preview, reload and resizing",
    async (fixtures) => {
      const { page, context, baseUrl, cleanup, gotoReady, uniqueEmail } =
        fixtures;
      const { companyId, userId } = await prepareAtlasCompany(
        fixtures,
        "Buchhandlung",
      );
      const email = uniqueEmail("newsletter-reader");
      cleanup(async () => {
        await db
          .delete(newsletterSubscriptions)
          .where(eq(newsletterSubscriptions.companyId, companyId));
      });
      await db.insert(newsletterSubscriptions).values({
        companyId,
        email,
        language: Languages.DE,
        confirmedAt: new Date(),
      });
      await context.addCookies([
        {
          name: workspaceCompanyCookieName(userId),
          value: companyId,
          url: baseUrl,
        },
      ]);

      let writeRequests = 0;
      await page.route(/\/newsletter\/write(?:\?|$)/u, async (route) => {
        if (route.request().method() === "POST") {
          writeRequests += 1;
          await route.abort();
          return;
        }
        await route.fallback();
      });

      const locale = "de-DE";
      const { t } = scopedTranslation.scopedT(locale);
      const subject = "Lesestunde im Januar";
      const message = "Komm am Samstag in die Buchhandlung.";
      const editor = page.locator("[data-hydrated]");
      const subjectField = editor.locator('[data-field="subject"] input');
      const bodyField = editor.locator('[data-field="body"] textarea');
      const preview = page
        .getByLabel(t("previewTitle"), { exact: true })
        .getByText(message, { exact: true });
      const chooseRecipients = page.getByRole("button", {
        name: t("chooseRecipients"),
        exact: true,
      });
      const review = page.getByLabel(t("reviewTitle"), { exact: true });

      await page.setViewportSize({ width: 1440, height: 900 });
      await gotoReady(
        `/tools/newsletter-overview?app=newsletter&arg.companyId=${companyId}`,
        () => subjectField.waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS }),
        locale,
      );
      await subjectField.fill(subject);
      await bodyField.fill(message);
      await page
        .getByRole("button", { name: t("previewAction"), exact: true })
        .click();
      await preview.waitFor();
      expect(await bodyField.inputValue()).toBe(message);
      const desktopBody = await bodyField.boundingBox();
      const desktopPreview = await preview.boundingBox();
      expect(desktopBody).not.toBeNull();
      expect(desktopPreview?.x ?? 0).toBeGreaterThan(
        (desktopBody?.x ?? 0) + (desktopBody?.width ?? 0),
      );

      await page.reload({ waitUntil: "domcontentloaded" });
      await preview.waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS });
      expect(await subjectField.inputValue()).toBe(subject);
      expect(await bodyField.inputValue()).toBe(message);
      await page.setViewportSize({ width: 390, height: 844 });
      const phoneBody = await bodyField.boundingBox();
      const phonePreview = await preview.boundingBox();
      expect(phoneBody).not.toBeNull();
      expect(phonePreview?.y ?? 0).toBeGreaterThan(phoneBody?.y ?? 0);

      await chooseRecipients.click();
      const audience = page.getByRole("combobox", {
        name: t("chooseRecipients"),
        exact: true,
      });
      await audience.click();
      await page
        .getByRole("option", { name: t("individual"), exact: true })
        .click();
      const recipient = page.getByRole("checkbox", {
        name: email,
        exact: true,
      });
      await recipient.check();
      await page.getByText(t("countOne"), { exact: true }).waitFor();

      await page.reload({ waitUntil: "domcontentloaded" });
      await recipient.waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS });
      expect(await recipient.isChecked()).toBe(true);
      await page
        .getByRole("button", { name: t("reviewSend"), exact: true })
        .click();
      await review.waitFor();
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.reload({ waitUntil: "domcontentloaded" });
      await review
        .getByText(subject, { exact: true })
        .waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS });
      await review.getByText(t("countOne"), { exact: true }).waitFor();
      await review.getByText(t("sendUnavailable"), { exact: true }).waitFor();
      expect(
        await page
          .getByRole("button", { name: t("confirmButton"), exact: true })
          .count(),
      ).toBe(0);

      await page
        .getByRole("button", { name: t("backToRecipients"), exact: true })
        .click();
      await recipient.waitFor();
      expect(await recipient.isChecked()).toBe(true);
      await page
        .getByRole("button", { name: t("editDraft"), exact: true })
        .click();
      await subjectField.waitFor();
      expect(await subjectField.inputValue()).toBe(subject);
      expect(await bodyField.inputValue()).toBe(message);
      expect(writeRequests).toBe(0);
    },
  );
});
