import { inArray } from "drizzle-orm";
import { Countries, Languages } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { leads } from "next-vibe/identity/lead/db";
import { LeadSource, LeadStatus } from "next-vibe/identity/lead/enum";
import { saveAdminReviewScreenshots } from "next-vibe/tooling/testing/e2e/admin-review-screenshots";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { describe, expect } from "vitest";

import { authAtlas } from "@/chart-of-accounts/tests/atlas-workflow-fixture";

import { scopedTranslation } from "./i18n";

describe("Lead search", () => {
  const e2e = useE2E("leads/operator-search");
  for (const locale of ["en-US", "de-DE"] as const) {
    e2e.it(
      `finds literal text, keeps the result page after Back and filters by status in ${locale}`,
      async (fixture) => {
        const recent = crypto.randomUUID();
        const older = crypto.randomUUID();
        const wildcardMatch = crypto.randomUUID();
        const term = `Workshop_${recent.slice(0, 7)}`;
        const newLead = `${term} North`;
        const pendingLead = `South ${recent.slice(0, 7)}`;
        const email = `lead_${recent}@workshop.example.com`;
        const phone = "+1 (202) 555-0196";
        fixture.cleanup(async () => {
          await db
            .delete(leads)
            .where(inArray(leads.id, [recent, older, wildcardMatch]));
        });
        await db.insert(leads).values([
          {
            id: recent,
            businessName: newLead,
            email,
            phone,
            country: Countries.US,
            language: Languages.EN,
            source: LeadSource.CSV_IMPORT,
            status: LeadStatus.NEW,
            createdAt: new Date("2026-09-20T10:00:00Z"),
          },
          {
            id: older,
            businessName: pendingLead,
            notes: `Follow up on ${term}`,
            country: Countries.US,
            language: Languages.EN,
            source: LeadSource.CSV_IMPORT,
            status: LeadStatus.PENDING,
            createdAt: new Date("2026-09-19T10:00:00Z"),
          },
          {
            id: wildcardMatch,
            businessName: `${term.replace("_", "x")} Other`,
            email: email.replace("_", "x"),
            country: Countries.US,
            language: Languages.EN,
            source: LeadSource.CSV_IMPORT,
            status: LeadStatus.NEW,
            createdAt: new Date("2026-09-21T10:00:00Z"),
          },
        ]);
        await authAtlas(fixture, await resolveTestAdminUser());
        const { page } = fixture;
        const { t } = scopedTranslation.scopedT(locale);
        const query = new URLSearchParams({
          "arg.search": term,
          "arg.limit": "1",
        });
        await page.setViewportSize({ width: 390, height: 844 });
        await fixture.goto(`/tools/leads-search?${query}`, locale);
        const latest = page.getByRole("button", { name: newLead, exact: true });
        const previous = page.getByRole("button", {
          name: pendingLead,
          exact: true,
        });
        await latest.waitFor();
        const copyEmail = page.getByRole("button", {
          name: `${t("widget.copyEmailTitle")}: ${email}`,
          exact: true,
        });
        const emailLabel = copyEmail.getByText(email, { exact: true });
        expect(
          await emailLabel.evaluate(
            (node) => node.scrollWidth <= node.clientWidth + 1,
          ),
        ).toBe(true);
        await saveAdminReviewScreenshots(page, "leads-search", locale);

        await page
          .getByRole("button", { name: t("widget.next"), exact: true })
          .click();
        await previous.waitFor();
        await previous.click();
        await page
          .getByRole("heading", { name: pendingLead, exact: true })
          .waitFor();
        await page.goBack();
        await previous.waitFor();
        expect(new URL(page.url()).searchParams.get("arg.offset")).toBe("1");
        await page
          .getByRole("button", { name: t("widget.previous"), exact: true })
          .click();
        await latest.waitFor();
        await page
          .getByRole("button", { name: t("widget.statusPending"), exact: true })
          .click();
        await previous.waitFor();
        expect(await latest.count()).toBe(0);
        expect(await page.getByText(older, { exact: true }).count()).toBe(0);
        await previous.click();
        await page
          .getByRole("heading", { name: pendingLead, exact: true })
          .waitFor();
        await page.goBack();
        await previous.waitFor();
        expect(await latest.count()).toBe(0);
        expect(new URL(page.url()).searchParams.get("arg.status")).toBe(
          LeadStatus.PENDING,
        );

        const search = page.getByRole("textbox", {
          name: t("get.search.label"),
          exact: true,
        });
        await page
          .getByRole("button", { name: t("widget.statusPending"), exact: true })
          .click();
        await latest.waitFor();
        await search.fill(email);
        await search.press("Enter");
        await page
          .getByRole("button", { name: t("widget.next"), exact: true })
          .waitFor({ state: "hidden" });
        await latest.waitFor();
        await fixture.goto(
          `/tools/leads-search?${new URLSearchParams({ "arg.search": "1 202 555 0196" })}`,
          locale,
        );
        await latest.waitFor();
      },
    );
  }
});
