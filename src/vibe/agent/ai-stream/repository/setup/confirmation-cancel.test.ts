/**
 * Cancel of a tool-confirmation run while the confirmed tool still executes.
 *
 * Regression for prod (2026-12-14): the user approved a parked generate_video
 * call. The confirmation POST returned at once and its run took the thread's
 * streaming claim while the video tool ran on (it does not stop on abort).
 * The user pressed stop: the cancel aborted that run's controller directly,
 * but the run only cleared its streaming state when setup returned, i.e. when
 * the video finished ~30 s later. Until the 8 s orphan reap fired ("No live
 * stream finalized the cancel"), the thread stayed ABORTING and the stop
 * button stuck. An aborted confirmation run must finalize its own state at
 * once.
 */

import { afterAll, beforeAll, describe, expect, it, spyOn } from "bun:test";
import { eq } from "drizzle-orm";
import { TurnTiming } from "next-vibe/agent/ai-stream/repository/core/turn-timing";
import { ToolConfirmationProcessor } from "next-vibe/agent/ai-stream/repository/handlers/tool-confirmation-handler";
import cancelEndpoints from "next-vibe/agent/ai-stream/cancel/definition";
import streamDefinition from "next-vibe/agent/ai-stream/stream/definition";
import { scopedTranslation } from "next-vibe/agent/ai-stream/stream/i18n";
import { chatThreads, type ToolCall } from "next-vibe/agent/chat/db";
import { ChatMessageRole, ThreadStreamingState } from "next-vibe/agent/chat/enum";
import { createMessagesEmitter } from "next-vibe/agent/chat/threads/[threadId]/messages/emitter";
import { NO_SKILL_ID } from "next-vibe/agent/skills/constants";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { success } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { ConfirmedExecution } from "next-vibe/execute-tool/repository/confirmed";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import { z } from "zod";

import { setupAiStream } from "./setup";

const logger = createEndpointLogger(false, defaultLocale);

const published = z.object({
  streamingState: z.string().optional(),
  messages: z
    .array(z.object({ metadata: z.object({ toolCall: z.custom<ToolCall>() }) }))
    .optional(),
});

async function readState(
  threadId: string,
): Promise<{ state: string | null; runId: string | null }> {
  const [row] = await db
    .select({
      state: chatThreads.streamingState,
      runId: chatThreads.streamingRunId,
    })
    .from(chatThreads)
    .where(eq(chatThreads.id, threadId))
    .limit(1);
  return { state: row?.state ?? null, runId: row?.runId ?? null };
}

describe("setupAiStream - cancel during a confirmed tool", () => {
  let admin: JwtPrivatePayloadType;
  const threadId = crypto.randomUUID();

  beforeAll(async () => {
    admin = await resolveTestAdminUser();
    await db.insert(chatThreads).values({
      id: threadId,
      userId: admin.id,
      leadId: admin.leadId,
      title: "confirmation-cancel test",
      rootFolderId: DefaultFolderId.PRIVATE,
      streamingState: ThreadStreamingState.IDLE,
    });
  });

  afterAll(async () => {
    await db.delete(chatThreads).where(eq(chatThreads.id, threadId));
  });

  it("clears the thread's streaming state as soon as the cancel aborts it", async () => {
    const claimed = Promise.withResolvers<void>();
    // The confirmed tool keeps running after the abort, like generate_video.
    const toolDone = Promise.withResolvers<void>();
    const processAll = spyOn(
      ToolConfirmationProcessor,
      "processAll",
    ).mockImplementation(async ({ onConfirmationClaimed }) => {
      await onConfirmationClaimed?.(threadId);
      claimed.resolve();
      await toolDone.promise;
      return success([]);
    });
    const t = scopedTranslation.scopedT(defaultLocale).t;
    const data = streamDefinition.POST.requestSchema.parse({
      ...streamDefinition.POST.examples?.requests?.default,
      operation: "send",
      skill: NO_SKILL_ID,
      rootFolderId: DefaultFolderId.PRIVATE,
      threadId,
      content: "",
      toolConfirmations: [
        { messageId: crypto.randomUUID(), confirmed: true },
      ],
    });
    let setupPromise: ReturnType<typeof setupAiStream> | undefined;
    try {
      setupPromise = setupAiStream({
        data,
        locale: defaultLocale,
        logger,
        aiStreamT: t,
        leadId: admin.leadId,
        user: admin,
        userId: admin.id,
        ipAddress: undefined,
        request: undefined,
        onCreditRefusal: () => undefined,
        extraInstructions: undefined,
        excludeMemories: undefined,
        headless: undefined,
        allowGuestBackgroundCreation: false,
        subAgentDepth: 0,
        isRevival: undefined,
        favoriteIdOverride: undefined,
        timing: new TurnTiming(performance.now()),
      });
      await claimed.promise;
      const live = await readState(threadId);
      expect(live.state).toBe(ThreadStreamingState.STREAMING);
      expect(live.runId).not.toBeNull();

      const cancel = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: cancelEndpoints.POST,
        user: admin,
        data: { threadId },
      });
      expect(cancel.success, JSON.stringify(cancel)).toBe(true);

      // Well below the 8 s orphan reap: the run itself must finalize.
      const deadline = Date.now() + 3_000;
      let current = await readState(threadId);
      while (
        current.state !== ThreadStreamingState.IDLE &&
        Date.now() < deadline
      ) {
        await new Promise((resolve) => setTimeout(resolve, 100));
        current = await readState(threadId);
      }
      expect(current.state).toBe(ThreadStreamingState.IDLE);
      expect(current.runId).toBeNull();
    } finally {
      toolDone.resolve();
      const result = await setupPromise;
      expect(result?.success).toBe(true);
      processAll.mockRestore();
    }
    // The late return of the tool must not reopen or re-clear the thread.
    expect((await readState(threadId)).state).toBe(ThreadStreamingState.IDLE);
  }, 30_000);

  it("shows and stops an incognito turn while its confirmed tool runs, and still delivers the result", async () => {
    const incognitoThreadId = crypto.randomUUID();
    const callId = crypto.randomUUID();
    const started = Promise.withResolvers<void>();
    const toolDone = Promise.withResolvers<void>();
    const finished = Promise.withResolvers<ThreadStreamingState>();
    const runTool = spyOn(ConfirmedExecution, "run").mockImplementation(
      async ({ toolCall }) => {
        started.resolve();
        await toolDone.promise;
        return {
          toolResult: { ok: true },
          toolError: undefined,
          baseArgs: toolCall.args ?? {},
          wakeUpPending: false,
        };
      },
    );
    const calls: ToolCall[] = [];
    let shownState: string | undefined;
    const emit = createMessagesEmitter(
      logger,
      admin,
      { threadId: incognitoThreadId, rootFolderId: DefaultFolderId.INCOGNITO },
      {
        observePublish: (event, envelope) => {
          const parsed = published.parse(envelope.responseData);
          if (event === "streaming-state-changed") {
            shownState = parsed.streamingState;
          }
          for (const message of parsed.messages ?? []) {
            calls.push(message.metadata.toolCall);
          }
          return undefined;
        },
      },
    );
    const waitingCall: ToolCall = {
      toolCallId: "call-incognito-stop",
      toolName: "generate_image",
      args: { prompt: "a red sky" },
      requiresConfirmation: true,
      waitingForConfirmation: true,
      isConfirmed: false,
    };
    const data = streamDefinition.POST.requestSchema.parse({
      ...streamDefinition.POST.examples?.requests?.default,
      operation: "send",
      skill: NO_SKILL_ID,
      rootFolderId: DefaultFolderId.INCOGNITO,
      threadId: incognitoThreadId,
      content: "",
      messageHistory: [
        {
          id: callId,
          threadId: incognitoThreadId,
          role: ChatMessageRole.TOOL,
          content: null,
          parentId: null,
          sequenceId: null,
          authorId: null,
          authorName: null,
          isAI: true,
          model: null,
          skill: null,
          errorType: null,
          errorMessage: null,
          errorCode: null,
          metadata: { toolCall: waitingCall },
          upvotes: 0,
          downvotes: 0,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ],
      toolConfirmations: [{ messageId: callId, confirmed: true }],
    });
    let setupPromise: ReturnType<typeof setupAiStream> | undefined;
    try {
      setupPromise = setupAiStream({
        data,
        locale: defaultLocale,
        logger,
        aiStreamT: scopedTranslation.scopedT(defaultLocale).t,
        leadId: admin.leadId,
        user: admin,
        userId: admin.id,
        ipAddress: undefined,
        request: undefined,
        onCreditRefusal: () => undefined,
        extraInstructions: undefined,
        excludeMemories: undefined,
        headless: undefined,
        allowGuestBackgroundCreation: false,
        subAgentDepth: 0,
        isRevival: undefined,
        favoriteIdOverride: undefined,
        timing: new TurnTiming(performance.now()),
        incognitoConfirmation: {
          emit,
          finish: async (state) => finished.resolve(state),
        },
      });
      await started.promise;
      // The page shows Stop from here on, and the card no longer asks.
      expect(shownState).toBe(ThreadStreamingState.STREAMING);
      expect(calls).toHaveLength(1);
      expect(calls[0]?.waitingForConfirmation).toBe(false);
      expect(calls[0]?.status).toBe("pending");

      const cancel = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: cancelEndpoints.POST,
        user: admin,
        data: { threadId: incognitoThreadId },
      });
      expect(cancel.success, JSON.stringify(cancel)).toBe(true);
      // The turn ends at the Stop, not when the tool returns.
      expect(await finished.promise).toBe(ThreadStreamingState.IDLE);
      expect(calls).toHaveLength(1);
    } finally {
      toolDone.resolve();
      const result = await setupPromise;
      runTool.mockRestore();
      expect(result?.success && "confirmationOnly" in result.data).toBe(true);
    }
    expect(calls).toHaveLength(2);
    expect(calls[1]?.status).toBe("completed");
    expect(calls[1]?.result).toEqual({ ok: true });
  }, 30_000);
});
