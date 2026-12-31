/**
 * The admin screens a person works with open with a company that has records,
 * and the figure tools behind the dashboards open as figures.
 */

import { count, desc, eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import { suppressOnboarding } from "next-vibe/agent/chat/testing/e2e-seed";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { toolPageFault } from "next-vibe/tooling/testing/e2e/tool-page";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import type { Page } from "playwright";
import { describe, expect } from "vitest";

import { companyMembers } from "@/companies/db";
import { figureSources } from "@/generated/dataflow/figure-sources";
import { paymentBills } from "@/payment/db";

const LOCALE = "de-DE";

const SCREENS: string[] = [
  "payment-bill-list",
  "payment-plan",
  "payment-batch-list",
  "contacts-partners",
  "companies-list",
  "accounting-dashboard",
  "bank-statement-lines",
  "coa-cash-flow",
  "coa-equity-changes",
  "coa-provisions-list",
  "hr-employees",
  "tax-vat-return",
  "tax-withholding",
  "sales-dashboard",
  "projects",
  "client-overview",
  "recurring-invoices",
  "referral-overview",
  "ai-admin-summary",
  "credit-usage-report",
];

const FIGURES = figureSources
  .map(({ tool }) => tool)
  .filter((tool) => tool.endsWith("-figures"));

/** Halves, so that each browser stays inside the time a test may take. */
const LANES = [
  { name: "screens", tools: SCREENS },
  { name: "figures", tools: FIGURES },
].flatMap(({ name, tools }) =>
  [0, 1].map((half) => ({
    name: `${name}, half ${half + 1}`,
    tools: tools.filter((_, index) => index % 2 === half),
  })),
);

/** The company of this person with the most bills, such as the demo company. */
async function companyWithRecords(userId: string): Promise<string | undefined> {
  const bills = count(paymentBills.id);
  const [company] = await db
    .select({ id: companyMembers.companyId })
    .from(companyMembers)
    .innerJoin(
      paymentBills,
      eq(paymentBills.companyId, companyMembers.companyId),
    )
    .where(eq(companyMembers.userId, userId))
    .groupBy(companyMembers.companyId)
    .orderBy(desc(bills))
    .limit(1);
  return company?.id;
}

/** What is wrong with the open page once it has loaded. */
async function settledFault(page: Page): Promise<string | undefined> {
  const deadline = Date.now() + 25_000;
  while ((await toolPageFault(page, LOCALE)) === "did not load") {
    if (Date.now() > deadline) {
      return "did not load";
    }
    await page.waitForTimeout(250);
  }
  // The answer replaces the first paint: judge what stays.
  await page
    .waitForLoadState("networkidle", { timeout: 5000 })
    .catch(() => undefined);
  return await toolPageFault(page, LOCALE);
}

describe("admin screens", () => {
  const e2e = useE2E("erp/admin-screens");

  for (const { name, tools } of LANES) {
    e2e.it(
      `opens the ${name}`,
      async ({ page, context, baseUrl, loginAs }) => {
        await suppressOnboarding(context);
        const admin = await resolveTestAdminUser();
        const companyId = await companyWithRecords(admin.id);
        expect(companyId, "seed the demo company first").toBeDefined();
        await loginAs(admin);
        const faults: string[] = [];
        for (const tool of tools) {
          const query = new URLSearchParams({
            catalogCompanyId: companyId ?? "",
          });
          const answer = await page.goto(
            `${baseUrl}/${LOCALE}/tools/${tool}?${query.toString()}`,
          );
          const fault =
            answer?.status() === 200
              ? await settledFault(page)
              : `status ${answer?.status()}`;
          if (fault) {
            faults.push(`${tool} ${fault}`);
          }
        }
        expect(faults).toEqual([]);
      },
      170_000,
    );
  }

  e2e.it(
    "calls an unknown address and raw data a fault",
    async ({ page, context, baseUrl, loginAs }) => {
      await suppressOnboarding(context);
      await loginAs(await resolveTestAdminUser());
      await page.goto(`${baseUrl}/${LOCALE}/tools/payment-runs`);
      expect(await settledFault(page)).toBe("leads to no tool");
      await page.setContent(
        `<h1>Zahlen</h1><pre>{\n  "kind": "scalar",\n  "unit": {}\n}</pre>`,
      );
      expect(await toolPageFault(page, LOCALE)).toBe("shows raw data");
      await page.setContent("<h1>Zahlen</h1><p>7.645,16 €</p>");
      expect(await toolPageFault(page, LOCALE)).toBeUndefined();
    },
    60_000,
  );
});
