import { readFields } from "next-vibe/tooling/testing/e2e/endpoint-form";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import type { Request } from "playwright";
import { describe, expect } from "vitest";

describe("Lead acquisition reports", () => {
  const e2e = useE2E("leads/growth/acquisition-report");

  e2e.it(
    "renders the lead filters and applies them to the live list",
    async ({ goto, loginAs, page }) => {
      await loginAs(await resolveTestAdminUser());
      await goto("/tools/leads-dashboard");
      const [initialList] = await Promise.all([
        page.waitForResponse((result) =>
          new URL(result.url()).pathname.endsWith("/leads/list"),
        ),
        page.getByRole("button", { name: /^All leads/ }).click(),
      ]);
      expect(initialList.ok()).toBe(true);
      await page
        .getByText("Website User", { exact: true })
        .filter({ visible: true })
        .first()
        .waitFor();
      const referrerInput = page.getByLabel("Referrer", { exact: true });
      const apply = page.getByRole("button", { name: "Apply", exact: true });
      expect(await referrerInput.isVisible()).toBe(false);
      const filters = page.getByRole("button", { name: "Filters", exact: true });
      const moreFilters = page.getByRole("button", { name: /^More filters/ });
      const clearFilters = page.getByRole("button", {
        name: "Clear report filters",
        exact: true,
      });
      for (const { referrer, submit } of [
        { referrer: "no-results.example.invalid", submit: () => apply.click() },
        {
          referrer: "enter-no-results.example.invalid",
          submit: () => referrerInput.press("Enter"),
        },
      ]) {
        if (!(await moreFilters.isVisible())) {
          await filters.click();
        }
        if (!(await referrerInput.isVisible())) {
          await moreFilters.click();
        }
        const matchesReferrer = (request: Request): boolean => {
          const url = new URL(request.url());
          return (
            url.pathname.endsWith("/leads/list") &&
            readFields(request).get("referrerHost") === referrer
          );
        };
        const earlyRequest = page.waitForRequest(
          (request) => matchesReferrer(request),
          { timeout: 1_000 },
        );
        await Promise.all([
          expect(earlyRequest).rejects.toThrow(/Timeout/),
          referrerInput.fill(referrer),
        ]);
        expect(await referrerInput.inputValue()).toBe(referrer);
        expect(await apply.isVisible()).toBe(true);
        const chip = page.getByText(referrer, { exact: true });
        expect(await chip.isVisible()).toBe(false);

        const [response] = await Promise.all([
          page.waitForResponse((result) => matchesReferrer(result.request())),
          submit(),
        ]);
        expect(response.ok()).toBe(true);
        await chip.waitFor();
        await page
          .getByText("No leads match your filters", { exact: true })
          .waitFor();
        await clearFilters.click();
      }

      const [report] = await Promise.all([
        page.waitForResponse((result) =>
          new URL(result.url()).pathname.endsWith(
            "/leads/analytics/acquisition",
          ),
        ),
        goto("/tools/acquisition-report"),
      ]);
      expect(report.ok()).toBe(true);
      await page.waitForURL("**/tools/acquisition-report");
      await page
        .getByText("Where customers come from", { exact: true })
        .filter({ visible: true })
        .waitFor();
      await page
        .getByRole("columnheader", { name: "First payments", exact: true })
        .waitFor();
      await page
        .getByRole("columnheader", { name: "Revenue", exact: true })
        .waitFor();
    },
  );
});
