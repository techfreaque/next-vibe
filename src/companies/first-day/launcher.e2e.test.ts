import { eq } from "drizzle-orm";
import { createE2ECreditUser } from "next-vibe/agent/ai-stream/testing/e2e-credit-user";
import { db } from "next-vibe/database";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe, expect } from "vitest";

import { scopedTranslation as companyCopy } from "../create/i18n";
import { companies } from "../db";
import { scopedTranslation } from "./i18n";

describe("First Day launcher", () => {
  const e2e = useE2E("companies/first-day");

  e2e.it("starts a shop from a new customer account and resumes after reload", async (fixture) => {
    const locale = "en-US";
    const { t } = scopedTranslation.scopedT(locale);
    const { t: companyT } = companyCopy.scopedT(locale);
    const customer = await createE2ECreditUser("first-day-customer", 0);
    fixture.cleanup(customer.remove);
    fixture.cleanup(async () => {
      await db.delete(companies).where(eq(companies.ownerUserId, customer.user.id));
    });
    expect(customer.user.roles).toContain(UserPermissionRole.CUSTOMER);
    expect(customer.user.roles).not.toContain(UserPermissionRole.ADMIN);
    await fixture.loginAs(customer.user);
    const { page } = fixture;
    await fixture.goto("/tools", locale);
    await page.getByRole("button", { name: t("start"), exact: true }).click();

    const shopName = `First Day ${crypto.randomUUID().slice(0, 8)}`;
    await page.getByRole("textbox", { name: t("shopName"), exact: true }).fill(shopName);
    await page.getByRole("textbox", { name: companyT("post.addressLine1.label"), exact: true }).fill("8 Example Lane");
    await page.getByRole("textbox", { name: companyT("post.postalCode.label"), exact: true }).fill("10001");
    await page.getByRole("textbox", { name: companyT("post.city.label"), exact: true }).fill("New York");
    await page.getByRole("button", { name: t("saveCompany"), exact: true }).click();
    await page.getByText(t("companySaved", { name: shopName }), { exact: true }).waitFor();

    const [company] = await db.select({ name: companies.name })
      .from(companies)
      .where(eq(companies.ownerUserId, customer.user.id));
    expect(company?.name).toBe(shopName);

    await page.getByRole("button", { name: t("leave"), exact: true }).click();
    await page.reload();
    await page.getByRole("button", { name: t("resume"), exact: true }).click();
    await page.getByRole("heading", { name: t("steps.apps"), exact: true }).waitFor();
  });
});
