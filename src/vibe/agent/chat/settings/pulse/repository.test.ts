import "server-only";

import { afterAll, beforeAll, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import { cronTasks } from "next-vibe/tasks/cron/db";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { AI_RUN_ALIAS } from "../../../ai-stream/run/constants";
import {
  CORTEX_DREAM_RUN_ALIAS,
  DREAM_SKILL_ID,
} from "../../../cortex/dream/constants";
import dreamEndpoints from "../../../cortex/dream/definition";
import { ensureDreamTask } from "./repository";

let userId = "";

beforeAll(async () => {
  const created = await createTestUser(
    `pulse-route-${crypto.randomUUID()}@example.com`,
  );
  if (!created.success) {
    expect.unreachable(created.message);
  }
  userId = created.data.user.id;
});

afterAll(async () => {
  await db.delete(cronTasks).where(eq(cronTasks.userId, userId));
  await deleteTestUser(userId);
});

it("starts the memory run by its own route, and as an AI run only with own instructions", async () => {
  const save = async (
    dreamerPrompt: string | null,
  ): Promise<typeof cronTasks.$inferSelect | undefined> => {
    await ensureDreamTask(
      userId,
      { dreamerEnabled: true, dreamerPrompt },
      defaultLocale,
      createEndpointLogger(false, defaultLocale),
    );
    const rows = await db
      .select()
      .from(cronTasks)
      .where(eq(cronTasks.userId, userId));
    expect(rows).toHaveLength(1);
    return rows[0];
  };

  const standard = await save(null);
  expect(standard?.routeId).toBe(CORTEX_DREAM_RUN_ALIAS);
  expect(
    dreamEndpoints.POST.requestSchema.safeParse(standard?.taskInput).success,
  ).toBe(true);

  expect(await save("Sort my recipes.")).toMatchObject({
    routeId: AI_RUN_ALIAS,
    taskInput: { skill: DREAM_SKILL_ID, prompt: "Sort my recipes." },
  });

  const back = await save(null);
  expect(back?.routeId).toBe(CORTEX_DREAM_RUN_ALIAS);
  expect(back?.taskInput).not.toHaveProperty("prompt");
});
