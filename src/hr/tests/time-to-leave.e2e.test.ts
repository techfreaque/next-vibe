import { mkdir } from "node:fs/promises";
import { eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { describe, expect } from "vitest";

import { CompanyMemberRole } from "@/companies/enum";
import { projects, timesheetEntries } from "@/projects/db";
import { ProjectBillingMode } from "@/projects/enum";
import { scopedTranslation as projectsTranslation } from "@/projects/i18n";
import timeCreate from "@/projects/timesheet/create/definition";

import { hrEmployees, hrTimeOffTypes } from "../db";
import { TimeOffRequestScope, TimeOffRequestStatus } from "../enum";
import { scopedTranslation } from "../i18n";
import requestApprove from "../time-off/request/[requestId]/approve/definition";
import requestSubmit from "../time-off/request/[requestId]/submit/definition";
import requestCreate from "../time-off/request/create/definition";
import { createHrCompany, deleteHrCompany } from "./fixture";

const screens = [
  { width: 1920, height: 1080, locale: "en-US", colorScheme: "light" },
  { width: 390, height: 844, locale: "de-DE", colorScheme: "dark" },
] as const;

describe("E2E: employee time and leave", () => {
  const e2e = useE2E("employee-time-to-leave");

  for (const { width, height, locale, colorScheme } of screens) {
    e2e.it(
      `logs time, submits leave and shows its approval at ${width}px`,
      async ({ page, loginAs, uniqueEmail, cleanup, gotoReady, capture }) => {
        const owner = await createTestUser(uniqueEmail("time-leave-owner"));
        expect(owner.success).toBe(true);
        if (!owner.success) return;
        cleanup(() => deleteTestUser(owner.data.user.id));
        const worker = await createTestUser(uniqueEmail("time-leave-worker"));
        expect(worker.success).toBe(true);
        if (!worker.success) return;
        cleanup(() => deleteTestUser(worker.data.user.id));

        const companyId = await createHrCompany({
          ownerUserId: owner.data.user.id,
          name: "Time and leave browser fixture",
          members: [
            { userId: worker.data.user.id, role: CompanyMemberRole.MEMBER },
          ],
        });
        expect(companyId).toBeTruthy();
        if (!companyId) return;
        cleanup(async () => {
          await db
            .delete(timesheetEntries)
            .where(eq(timesheetEntries.companyId, companyId));
          await db.delete(projects).where(eq(projects.companyId, companyId));
          await deleteHrCompany(companyId);
        });

        const employeeName = "Alex Test";
        const leaveName = "Browser fixture leave";
        const [employee] = await db
          .insert(hrEmployees)
          .values({
            companyId,
            userId: worker.data.user.id,
            name: employeeName,
          })
          .returning({ id: hrEmployees.id });
        const [project] = await db
          .insert(projects)
          .values({
            companyId,
            name: "Browser fixture project",
            billingMode: ProjectBillingMode.NON_BILLABLE,
          })
          .returning({ id: projects.id });
        await db.insert(hrTimeOffTypes).values({
          companyId,
          name: leaveName,
          code: "BROWSER_LEAVE",
          requiresAllocation: false,
          requiresApproval: true,
        });

        await page.setViewportSize({ width, height });
        await page.emulateMedia({ colorScheme });
        await page.routeWebSocket(
          (url) => url.pathname === "/" && url.searchParams.has("token"),
          () => undefined,
        );
        // oxlint-disable-next-line restricted/no-browser-globals -- browser fixture theme
        await page.addInitScript(
          (theme) => localStorage.setItem("theme_v2", theme),
          colorScheme,
        );
        const savePicture = async (stage: string): Promise<void> => {
          if (process.env["TOOLS_1228G_SHOTS"] === "1") {
            const directory = "scratchpad/codex/tools-1228g/pictures";
            await mkdir(directory, { recursive: true });
            await page.screenshot({
              path: `${directory}/after-${stage}-${width}.png`,
            });
          }
        };
        const { t } = scopedTranslation.scopedT(locale);
        const { t: tProjects } = projectsTranslation.scopedT(locale);
        const button = (name: string) =>
          page.getByRole("button", { name, exact: true }).last();
        const field = (name: string) =>
          page
            .locator("[data-hydrated]")
            .getByRole("textbox", { name, exact: true })
            .last();
        await loginAs(worker.data.user);

        const minutes = field(tProjects("widget.minutesLabel"));
        await gotoReady(
          `/tools/log-time?arg.projectId=${project.id}`,
          () => minutes.waitFor(),
          locale,
        );
        await minutes.fill("120");
        await field(tProjects("fields.entryDescription.label")).fill(
          "Synthetic shift",
        );
        const logged = await capture(timeCreate.POST, () =>
          button(tProjects("widget.logTime")).click(),
        );
        expect(
          logged.response.success && logged.response.data.entry,
        ).toMatchObject({ employeeId: employee.id, hours: 2 });
        await page
          .getByRole("heading", {
            name: tProjects("timesheetCreate.success.title"),
            exact: true,
          })
          .waitFor();
        await savePicture("log-time");
        const newRequest = button(t("widget.newRequest"));
        await gotoReady(
          `/tools/hr-time-off?arg.companyId=${companyId}`,
          () => newRequest.waitFor(),
          locale,
        );
        await newRequest.click();

        await page.locator('button[name="employeeId"]:visible').last().click();
        await page.getByText(employeeName, { exact: true }).last().click();
        const typePicker = page.locator('button[name="typeId"]:visible').last();
        await typePicker.click();
        await page.getByText(leaveName, { exact: true }).last().click();
        const leaveDate = new Date();
        leaveDate.setDate(leaveDate.getDate() + 8);
        while (leaveDate.getDay() === 0 || leaveDate.getDay() === 6) {
          leaveDate.setDate(leaveDate.getDate() + 1);
        }
        const start = field(t("fields.startDate.label"));
        await start.fill(leaveDate.toISOString().slice(0, 10));
        await start.blur();

        await button(t("widget.sectionMore")).click();
        await page.getByRole("checkbox", { name: t("workflow.recordTimeOff") }).uncheck();

        const draft = await capture(requestCreate.POST, () =>
          button(t("widget.saveDraft")).click(),
        );
        expect(
          draft.response.success && draft.response.data.request.employeeId,
        ).toBe(employee.id);
        await button(t("widget.submit")).waitFor();
        await savePicture("leave-draft");
        await button(t("widget.submit")).click();
        await page
          .getByRole("heading", { name: t("requestSubmit.title"), exact: true })
          .last()
          .waitFor();
        const sent = await capture(requestSubmit.POST, () =>
          button(t("widget.submit")).click(),
        );
        expect(sent.response.success && sent.response.data.request.status).toBe(
          TimeOffRequestStatus.SUBMITTED,
        );

        await loginAs(owner.data.user);
        const approve = button(t("widget.approve"));
        await gotoReady(
          `/tools/hr-time-off?arg.companyId=${companyId}&arg.scope=${TimeOffRequestScope.TO_APPROVE}`,
          () => approve.waitFor(),
          locale,
        );
        await approve.click();
        await page
          .getByRole("heading", {
            name: t("requestApprove.title"),
            exact: true,
          })
          .last()
          .waitFor();
        const approved = await capture(requestApprove.POST, () =>
          approve.click(),
        );
        expect(
          approved.response.success && approved.response.data.request.status,
        ).toBe(TimeOffRequestStatus.APPROVED);
        await page
          .getByText(t("requestApprove.success.description"), { exact: true })
          .last()
          .waitFor();
        await savePicture("leave-approval");
      },
    );
  }
});
