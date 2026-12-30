import { eq } from "drizzle-orm";
import { describe, expect } from "vitest";

import { createE2ECreditUser } from "../../../agent/ai-stream/testing/e2e-credit-user";
import { scopedTranslation as senseCopy } from "../../../dataflow/dashboard/i18n";
import { db } from "../../../database";
import { UserPermissionRole } from "../../../identity/roles/enum";
import { userRoles } from "../../../identity/user/db";
import { useE2E } from "../../../tooling/testing/e2e/harness";
import { CronTaskPriority, CronTaskStatus, TaskCategory } from "../../enum";
import { cronTaskExecutions, cronTasks } from "../db";
import { CRON_HISTORY_ALIAS } from "./constants";

describe("Cron History dashboard", () => {
  const e2e = useE2E("cron-history/dashboard");

  e2e.it("keeps the task list when the dashboard is empty and offers one way to customize it", async (fixture) => {
    const locale = "en-US";
    const { t } = senseCopy.scopedT(locale);
    const { page, cleanup } = fixture;
    const owner = await createE2ECreditUser("cron-history-dashboard", 0);
    cleanup(owner.remove);
    await db.insert(userRoles).values({
      userId: owner.user.id,
      role: UserPermissionRole.PARTNER_ADMIN,
    });

    const taskId = crypto.randomUUID();
    cleanup(async () => {
      await db.delete(cronTasks).where(eq(cronTasks.id, taskId));
    });
    const taskName = `Dashboard proof ${taskId.slice(0, 8)}`;
    await db.insert(cronTasks).values({
      id: taskId,
      shortId: taskId.slice(0, 8),
      routeId: taskId,
      userId: owner.user.id,
      displayName: taskName,
      category: TaskCategory.SYSTEM,
      schedule: "0 0 * * *",
      priority: CronTaskPriority.LOW,
      enabled: false,
    });
    await db.insert(cronTaskExecutions).values({
      taskId,
      taskName,
      executionId: taskId,
      status: CronTaskStatus.COMPLETED,
      priority: CronTaskPriority.LOW,
      startedAt: new Date(),
      config: {},
    });
    await fixture.loginAs({
      ...owner.user,
      roles: [...owner.user.roles, UserPermissionRole.PARTNER_ADMIN],
    });
    await fixture.goto(`/tools/${CRON_HISTORY_ALIAS}?arg.taskId=${taskId}`, locale);

    const summary = page.locator('[data-sense-block="collectionSummary"]').filter({ visible: true });
    const customize = page.getByRole("button", { name: t("edit.start"), exact: true }).filter({ visible: true });
    const empty = page.getByText(t("view.noBlocks"), { exact: true }).filter({ visible: true });
    const task = page.getByText(taskName, { exact: true }).filter({ visible: true });
    const saved = () =>
      page.waitForResponse((response) =>
        response.request().method() === "PUT" &&
        new URL(response.url()).pathname.endsWith("/dataflow/dashboard/save"),
      );
    await summary.waitFor();
    await customize.click();
    const [removed] = await Promise.all([
      saved(),
      summary.getByRole("button", { name: /^Remove / }).click(),
    ]);
    expect(removed.ok()).toBe(true);
    await page.reload();
    await empty.waitFor();
    await task.first().waitFor();
    expect(await customize.count()).toBe(1);
    await customize.click();
    const [reset] = await Promise.all([
      saved(),
      page.getByRole("button", { name: t("edit.reset"), exact: true }).filter({ visible: true }).click(),
    ]);
    expect(reset.ok()).toBe(true);
    await page.reload();
    await summary.waitFor();
    await task.first().waitFor();
  });
});
