import { db } from "next-vibe/database";
import { E2E_HYDRATION_TIMEOUT_MS } from "next-vibe/tooling/testing/e2e/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { expect as expectLocator } from "playwright/test";
import { describe, expect } from "vitest";

import { authAtlas } from "@/chart-of-accounts/tests/atlas-workflow-fixture";
import { hrEmployees } from "@/hr/db";

import { projects, timesheetEntries } from "../../db";
import { TimesheetPeriod } from "../../enum";
import { createProjectsCompany, deleteProjectsCompany } from "../../tests/fixture";
import { PROJECTS_TIMESHEETS_ALIAS } from "./constants";
import { periodRange } from "./repository";

const e2e = useE2E("timesheet-summary-order");

describe("Timesheet review", () => {
  e2e.it(
    "shows the existing review total before the first phone card",
    async (fixtures) => {
      const { cleanup, gotoReady, page } = fixtures;
      const owner = await resolveTestAdminUser();
      const company = await createProjectsCompany({
        ownerUserId: owner.id,
        name: `Timesheet review ${crypto.randomUUID().slice(0, 8)}`,
      });
      if (!company) {
        expect(company).not.toBeNull();
        return;
      }
      const { companyId } = company;
      cleanup(() => deleteProjectsCompany(companyId));
      const projectId = crypto.randomUUID();
      const employeeId = crypto.randomUUID();
      const description = "Review hours";
      const lastWeek = periodRange(TimesheetPeriod.LAST_WEEK);
      if (!lastWeek) {
        expect(lastWeek).not.toBeNull();
        return;
      }
      await db.insert(projects).values({ id: projectId, companyId, name: "Review project" });
      await db.insert(hrEmployees).values({ id: employeeId, companyId, name: "Reviewer" });
      await db.insert(timesheetEntries).values({
        companyId, projectId, employeeId, description, entryDate: lastWeek.from, hours: "1.5",
      });
      await authAtlas(fixtures, owner);
      await page.setViewportSize({ width: 390, height: 844 });
      const query = new URLSearchParams({
        app: "projects",
        "arg.companyId": companyId,
        "arg.projectId": projectId,
        "arg.period": TimesheetPeriod.LAST_WEEK,
      });
      const card = page.locator("[data-resource-card]:visible").filter({ hasText: description });
      const summary = page.getByText("Summe der gefilterten Ergebnisse", { exact: true }).filter({ visible: true });
      await gotoReady(
        `/tools/${PROJECTS_TIMESHEETS_ALIAS}?${query}`,
        async () => {
          await expectLocator(card).toBeVisible({ timeout: E2E_HYDRATION_TIMEOUT_MS });
          await expectLocator(summary).toBeVisible({ timeout: E2E_HYDRATION_TIMEOUT_MS });
        },
        "de-DE",
      );
      const [total, firstCard] = await Promise.all([summary.boundingBox(), card.boundingBox()]);
      expect(total?.y ?? Infinity).toBeLessThan(firstCard?.y ?? -Infinity);
    },
  );
});
