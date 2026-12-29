import "server-only";

import { setTimeout } from "node:timers/promises";

import { eq, inArray } from "drizzle-orm";
import { Countries, Languages } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { leads } from "next-vibe/identity/lead/db";
import { LeadSource, LeadStatus } from "next-vibe/identity/lead/enum";
import { readFields } from "next-vibe/tooling/testing/e2e/endpoint-form";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { describe, expect } from "vitest";

import { accountNodes } from "@/chart-of-accounts/db";
import { AccountSubtype, AccountType } from "@/chart-of-accounts/enum";
import { authAtlas, prepareAtlasCompany } from "@/chart-of-accounts/tests/atlas-workflow-fixture";
import { bankStatementLines } from "@/finance/bank/db";

describe("E2E: search during a tool read", () => {
  const e2e = useE2E("admin/search-focus");

  e2e.it("keeps Bank's search and rows visible across a new cache key", async (fixtures) => {
    const { page, baseUrl, cleanup } = fixtures;
    const { companyId, headers } = await prepareAtlasCompany(fixtures, "Bank Search Focus");
    const accountId = crypto.randomUUID();
    cleanup(async () => {
      await db.delete(bankStatementLines).where(eq(bankStatementLines.companyId, companyId));
    });
    await db.insert(accountNodes).values({
      id: accountId,
      companyId,
      code: "1100",
      name: "Search fixture bank",
      subtype: AccountSubtype.BANK,
      type: AccountType.ASSET,
    });
    await db.insert(bankStatementLines).values(
      ["Orchard Merchant", "Harbor Merchant"].map((counterparty) => ({
        companyId,
        accountId,
        transactionId: crypto.randomUUID(),
        bookedDate: "2026-10-15",
        amount: "10.0000",
        currency: "EUR",
        counterparty,
      })),
    );
    const firstSearch = Promise.withResolvers<void>();
    cleanup(async () => firstSearch.resolve());
    await page.route("**/api/**", async (route) => {
      const request = route.request();
      const url = new URL(request.url());
      if (url.origin !== new URL(baseUrl).origin) {
        await route.abort();
        return;
      }
      if (url.pathname.endsWith("/finance/bank/list") && readFields(request).get("search") === "Orch") {
        await firstSearch.promise;
      }
      await route.continue({ headers: { ...request.headers(), ...headers } });
    });
    await fixtures.goto(`/tools/bank-statement-lines?arg.companyId=${companyId}&arg.accountId=${accountId}`);
    const input = page.locator("[data-control-panel-search] input");
    const harbor = page.getByText("Harbor Merchant", { exact: true }).filter({ visible: true }).first();
    await harbor.waitFor();
    await input.click();
    const request = page.waitForRequest((call) =>
      new URL(call.url()).pathname.endsWith("/finance/bank/list") && readFields(call).get("search") === "Orch",
    );
    await page.keyboard.type("Orch");
    await setTimeout(400);
    await request;
    expect(await input.evaluate((element) => element === document.activeElement)).toBe(true);
    expect(await harbor.isVisible()).toBe(true);
    await page.keyboard.type("ard");
    firstSearch.resolve();
    expect(await input.inputValue()).toBe("Orchard");
    await harbor.waitFor({ state: "hidden" });
    await page.getByText("Orchard Merchant", { exact: true }).filter({ visible: true }).first().waitFor();
    expect(await input.evaluate((element) => element === document.activeElement)).toBe(true);
  });

  e2e.it("keeps the input focused and applies only the latest search", async (fixtures) => {
    const { page, baseUrl, cleanup } = fixtures;
    const headers = await authAtlas(fixtures, await resolveTestAdminUser());
    const prefix = `SearchFocus-${crypto.randomUUID().slice(0, 12)}-`;
    const names = [`${prefix}alphabet`, `${prefix}alpine`, `${prefix}beta`];
    const records = names.map((businessName) => ({
      id: crypto.randomUUID(),
      businessName,
      email: fixtures.uniqueEmail(businessName),
      country: Countries.GLOBAL,
      language: Languages.EN,
      status: LeadStatus.NEW,
      source: LeadSource.WEBSITE,
    }));
    cleanup(async () => {
      await db.delete(leads).where(inArray(leads.id, records.map(({ id }) => id)));
    });
    await db.insert(leads).values(records);

    const searches: string[] = [];
    const answers: string[] = [];
    const newerAnswer = Promise.withResolvers<void>();
    const olderAnswer = Promise.withResolvers<void>();
    cleanup(async () => newerAnswer.resolve());
    await page.route("**/api/**", async (route) => {
      const request = route.request();
      const url = new URL(request.url());
      if (url.origin !== new URL(baseUrl).origin) {
        await route.abort();
        return;
      }
      const search = readFields(request).get("statusFilters.search");
      const auth = { ...request.headers(), ...headers };
      if (!url.pathname.endsWith("/leads/list") || !search?.startsWith(prefix)) {
        await route.continue({ headers: auth });
        return;
      }
      const term = search.slice(prefix.length);
      searches.push(term);
      const response = await route.fetch({ headers: auth });
      if (term === "alp") {
        await setTimeout(700);
      } else if (term === "alpha") {
        await Promise.all([setTimeout(2_000), newerAnswer.promise]);
      }
      await route.fulfill({ response });
      answers.push(term);
      if (term === "alphabet") newerAnswer.resolve();
      if (term === "alpha") olderAnswer.resolve();
    });

    await fixtures.goto(`/tools/leads-list?arg.statusFilters.search=${prefix}`);
    const input = page.locator("[data-control-panel-search] input");
    const row = (suffix: string) =>
      page.getByText(prefix + suffix, { exact: true }).filter({ visible: true }).first();
    const focused = () => input.evaluate((element) => element === document.activeElement);
    const busy = page.locator(
      '[data-tool-page-sheet] [aria-live="polite"].sr-only + [aria-busy="true"]',
    );
    await row("beta").waitFor();
    await input.click();
    await input.press("End");

    await page.keyboard.type("alp");
    await setTimeout(400);
    expect(await focused()).toBe(true);
    await busy.waitFor({ state: "attached" });
    expect(await row("beta").isVisible()).toBe(true);
    await row("beta").waitFor({ state: "hidden" });
    expect(searches.filter(Boolean)).toEqual(["alp"]);
    expect(await row("alpine").isVisible()).toBe(true);

    await page.keyboard.type("ha");
    await setTimeout(400);
    await busy.waitFor({ state: "attached" });
    expect(await focused()).toBe(true);
    expect(await row("alpine").isVisible()).toBe(true);
    await page.keyboard.type("bet");
    expect(await input.inputValue()).toBe(prefix + "alphabet");
    await row("alpine").waitFor({ state: "hidden" });
    expect(await row("alphabet").isVisible()).toBe(true);
    await olderAnswer.promise;
    expect(searches.filter(Boolean)).toEqual(["alp", "alpha", "alphabet"]);
    expect(answers.filter(Boolean)).toEqual(["alp", "alphabet", "alpha"]);
    expect(await focused()).toBe(true);
    expect(await input.inputValue()).toBe(prefix + "alphabet");
    expect(await row("alpine").isVisible()).toBe(false);
    expect(new URL(page.url()).searchParams.get("arg.statusFilters.search")).toBe(prefix + "alphabet");
  });
});
