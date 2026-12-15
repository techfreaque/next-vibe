import { afterEach, expect, it, spyOn } from "bun:test";
import { and, eq, inArray } from "drizzle-orm";
import {
  DefaultFolderId,
  makeHeadlessContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { leads, userLeadLinks } from "next-vibe/identity/lead/db";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { userRoles, users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import { RemoteConnectionRepository } from "next-vibe/remote-connection/repository";
import { backgroundAgentDeliveries } from "next-vibe/tasks/background-agent/db";
import { runNextBackgroundDelivery } from "next-vibe/tasks/background-agent/deliveries";
import { enqueueBackgroundSchedule } from "next-vibe/tasks/background-agent/schedules";
import { cronTaskExecutions, cronTasks } from "next-vibe/tasks/cron/db";

import { chatMessages, chatThreads } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import { createE2EUser } from "../../../chat/testing/e2e-seed";
import { NO_SKILL_ID } from "../../../skills/constants";
import { agentUsageLedger } from "../../../usage-meter/db";
import { ChatModelId } from "../../models";
import { nativeReplayPrefix } from "../../providers/native-agent/tests/replay-samples";
import { isolateNativeIndexing } from "../../providers/native-agent/tests/replay-user";
import { AiStreamRepository } from "../../repository";
import { scopedTranslation } from "../../stream/i18n";
import { seedFixtureThread } from "../../testing/fixture-seed";
import { fixtures } from "../../testing/fixtures.db";
import endpoints from "../definition";
import { BackgroundAgentSetupRepository } from "./repository";

const cleanups: Array<() => Promise<void>> = [];
isolateNativeIndexing();
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

it.skipIf(process.env["VIBE_FIXTURE_REPLAY_ONLY"] !== "1")(
  "resumes a scheduled main twice while two recorded native children complete and a tool awaits approval",
  async () => {
    const logger = createEndpointLogger(false, defaultLocale);
    const instanceId = `rehearsal-${crypto.randomUUID()}`;
    // A real pulse only considers its own instance. These schedules can only
    // be delivered by the explicit test ticks below.
    const instance = spyOn(
      RemoteConnectionRepository,
      "resolveSystemInstanceId",
    ).mockResolvedValue(instanceId);
    cleanups.push(async () => {
      instance.mockRestore();
    });
    const account = await createE2EUser(
      `rehearsal-${crypto.randomUUID()}@example.invalid`,
    );
    const user = {
      ...account.user,
      roles: [...account.user.roles, UserPermissionRole.ADMIN],
    };
    const scopes: string[] = [];
    cleanups.push(async () => {
      if (scopes.length)
        await db.delete(fixtures).where(inArray(fixtures.threadId, scopes));
      await db
        .delete(cronTasks)
        .where(
          and(
            eq(cronTasks.targetInstance, instanceId),
            eq(cronTasks.userId, user.id),
          ),
        );
      await db
        .delete(agentUsageLedger)
        .where(eq(agentUsageLedger.actorId, user.id));
      await db.delete(userRoles).where(eq(userRoles.userId, user.id));
      await db.delete(userLeadLinks).where(eq(userLeadLinks.userId, user.id));
      await db.delete(users).where(eq(users.id, user.id));
      await db.delete(leads).where(eq(leads.id, user.leadId));
    });
    await db
      .insert(userRoles)
      .values({ userId: user.id, role: UserPermissionRole.ADMIN });
    const main = await BackgroundAgentSetupRepository.configure(
      {
        action: "main",
        title: "Rehearsal",
        model: ChatModelId.NATIVE_CLAUDE_HAIKU,
        skill: NO_SKILL_ID,
      },
      user,
      defaultLocale,
      logger,
    );
    expect(main.success).toBe(true);
    if (!main.success) return;
    const { threadId } = main.data;
    scopes.push(threadId);
    await seedFixtureThread(
      threadId,
      await nativeReplayPrefix("native-claude-continuation", cleanups),
      false,
    );
    const approvalId = crypto.randomUUID();
    const toolCall = {
      toolCallId: "synthetic-approval",
      toolName: "execute-tool",
      args: {},
      waitingForConfirmation: true,
      isConfirmed: false,
    };
    await db.insert(chatMessages).values({
      id: approvalId,
      threadId,
      role: ChatMessageRole.TOOL,
      metadata: { toolCall },
    });
    const tick = new Date(Date.now() + 120000);
    const scheduleIds: string[] = [];
    for (const [title, prompt] of [
      [
        "Remember",
        "Remember the codeword SAPPHIRE. Do not use any tools. Reply exactly ACK_ONE.",
      ],
      [
        "Recall",
        "Do not use any tools. Reply exactly with the codeword I gave you on the first turn.",
      ],
    ] as const) {
      const bound = await BackgroundAgentSetupRepository.configure(
        {
          action: "schedule",
          threadId,
          title,
          prompt,
          schedule: "* * * * *",
          timezone: "UTC",
          enabled: true,
        },
        user,
        defaultLocale,
        logger,
      );
      const scheduleId = bound.success && bound.data.scheduleId;
      expect(scheduleId).toBeTruthy();
      if (!scheduleId) return;
      scheduleIds.push(scheduleId);
      expect(
        await enqueueBackgroundSchedule(scheduleId, instanceId, tick, logger),
      ).toBe("enqueued");
    }

    const children = await Promise.all(
      [ChatModelId.NATIVE_CODEX_SOL, ChatModelId.NATIVE_AGY_NEON].map(
        async (model) => {
          const scope = crypto.randomUUID();
          scopes.push(scope);
          await seedFixtureThread(scope, "native-subscription-smoke", false);
          const context = makeHeadlessContext(undefined, undefined, "UTC");
          context.threadId = threadId;
          context.callerToolCallId = scope;
          context.fixtureScopeId = scope;
          const child = await AiStreamRepository.runAndWait({
            user,
            logger,
            locale: defaultLocale,
            t: scopedTranslation.scopedT(defaultLocale).t,
            toolExecutionContext: context,
            data: endpoints.POST.requestSchema.parse({
              model,
              prompt: "Reply with exactly NATIVE_PARITY_OK. Use no tools.",
              excludeMemories: true,
              availableTools: [],
            }),
          });
          expect(child).toMatchObject({
            success: true,
            data: { text: "NATIVE_PARITY_OK" },
          });
          if (!child.success || !child.data.threadId) {
            return Promise.reject(new Error("Missing recorded child thread"));
          }
          return child.data.threadId;
        },
      ),
    );
    const rows = await db
      .select({ id: chatThreads.id })
      .from(chatThreads)
      .where(eq(chatThreads.parentThreadId, threadId));
    expect(rows.map((row) => row.id).sort()).toEqual(children.toSorted());
    for (const scheduleId of scheduleIds) {
      expect(
        await runNextBackgroundDelivery(instanceId, defaultLocale, logger),
      ).toBe(true);
      const [delivery] = await db
        .select()
        .from(backgroundAgentDeliveries)
        .where(eq(backgroundAgentDeliveries.scheduleId, scheduleId));
      expect(delivery?.consumedAt).toBeInstanceOf(Date);
      const [execution] = await db
        .select()
        .from(cronTaskExecutions)
        .where(eq(cronTaskExecutions.taskId, scheduleId));
      expect(execution).toMatchObject({
        executionId: delivery?.id,
        config: { threadId },
        result: { deliveryId: delivery?.id },
      });
    }
    const transcript = await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.threadId, threadId));
    expect(
      transcript.find((row) => row.id === approvalId)?.metadata?.toolCall,
    ).toEqual(toolCall);
    expect(
      transcript
        .filter((row) => row.role === ChatMessageRole.ASSISTANT)
        .map((row) => row.content),
    ).toEqual(expect.arrayContaining(["ACK_ONE", "SAPPHIRE"]));
    expect(
      await runNextBackgroundDelivery(instanceId, defaultLocale, logger),
    ).toBe(false);
  },
  60000,
);
