import {
  existsSync,
  mkdirSync,
  readFileSync,
  rmdirSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";

import { expect, it, spyOn } from "bun:test";
import { eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { drainBackgroundWork } from "next-vibe/core/utils/background-work";
import { db } from "next-vibe/database";
import { RouteExecuteRepository } from "next-vibe/execute-tool/repository";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  chatMessages,
  chatThreads,
  type ToolCall,
} from "../../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../../chat/enum";
import * as messageEmbedding from "../../../cortex/embeddings/message-embed";
import * as embeddingService from "../../../cortex/embeddings/service";
import { NO_SKILL_ID } from "../../../skills/constants";
import { ChatModelId } from "../../models";
import { AiStreamRepository } from "../../repository";
import { activeAiWork } from "../../repository/run-state/active-loops";
import { publishWakeUpSignal } from "../../repository/revival/revival";
import { createE2ECreditUser } from "../../testing/e2e-credit-user";
import { until } from "../../testing/e2e-chat";
import { cacheDir, isFixtureReplayOnly } from "../../testing/fetch-cache";
import { seedFixtureThread } from "../../testing/fixture-seed";
import { fixtures } from "../../testing/fixtures.db";
import { scopedTranslation } from "../i18n";

const logger = createEndpointLogger(false, defaultLocale);
const model = ChatModelId.UNCENSORED_LM_V1_2;
const reply = "The picture shows a goldfinch.";
const endLoopRename = `[{"name":"execute-tool","arguments":{"toolName":"rename-thread","input":{"title":"Goldfinch"},"callbackMode":"endLoop"}}]`;

// Search embeddings are independent of the turn and its recording.
spyOn(embeddingService, "generateEmbeddingWithCost").mockResolvedValue(null);
spyOn(messageEmbedding, "embedMessageContent").mockResolvedValue(null);
spyOn(messageEmbedding, "embedAssistantMessageRow").mockResolvedValue();

/** One synthetic answer of the model, in the recording's own format. */
function recording(content: string): string {
  const template = readFileSync(
    join(cacheDir("flat-request-billing"), "0001-atlas-uncensored-lm-res.json"),
    "utf8",
  );
  const start = template.indexOf('"events"');
  const chunk = (delta: { content?: string }, finish: string | null): string =>
    `data: ${JSON.stringify({
      id: "fixture-wake-up",
      model: "uncensored-lm",
      choices: [{ index: 0, delta, finish_reason: finish }],
    })}`;
  const events = [chunk({ content }, null), chunk({}, "stop"), "data: [DONE]"];
  return `${template.slice(0, start)}"events": ${JSON.stringify(events)}\n}\n`;
}

// Prod 2026-12-24 and 12-25: an image finished in the background while the
// turn that started it ended with rename-thread (endLoop). The image arrived,
// the announced reply did not.
it("replies to a background image that finishes while its turn ends by endLoop", async () => {
  // Synthetic answers only: a missing recording fails instead of being paid.
  const replayMode = process.env["VIBE_FIXTURE_REPLAY_ONLY"];
  process.env["VIBE_FIXTURE_REPLAY_ONLY"] = "1";
  const buyer = await createE2ECreditUser("wake-up-end-loop", 50);
  const threadId = crypto.randomUUID();
  const prefix = `wake-up-end-loop-${threadId}`;
  const files = [`I am drawing it. <tool_calls>${endLoopRename}</tool_calls>`, reply].map(
    (content, index) => ({
      path: join(cacheDir(prefix), `000${index + 1}-atlas-uncensored-lm-res.json`),
      content: recording(content),
    }),
  );
  const image: ToolCall = {
    toolCallId: "background-image",
    toolName: "generate_image",
    args: {},
    status: "completed",
  };
  const realExecute = RouteExecuteRepository.execute.bind(
    RouteExecuteRepository,
  );
  let delivered = false;
  const execute = spyOn(RouteExecuteRepository, "execute").mockImplementation(
    async (...args) => {
      const result = await realExecute(...args);
      if (args[0].toolName === "rename-thread" && !delivered) {
        // The image is ready while the turn's last tool still runs.
        const [call] = await db
          .select({ id: chatMessages.id })
          .from(chatMessages)
          .where(eq(chatMessages.threadId, threadId))
          .limit(1);
        delivered = await publishWakeUpSignal(
          threadId,
          {
            toolMessageId: call?.id ?? "",
            authorId: buyer.user.id,
            originalSequenceId: null,
            originalToolCall: image,
            wakeUpResult: { modelUsed: "fixture" },
            wakeUpStatus: "completed",
            resolvedModel: model,
            resolvedSkill: NO_SKILL_ID,
            leafMessageId: undefined,
            favoriteId: undefined,
          },
          buyer.user,
          logger,
        );
      }
      return result;
    },
  );
  try {
    expect(isFixtureReplayOnly(undefined)).toBe(true);
    mkdirSync(cacheDir(prefix), { recursive: true });
    for (const file of files) {
      writeFileSync(file.path, file.content);
    }
    await seedFixtureThread(threadId, prefix, false);
    const started = await AiStreamRepository.createAiStream({
      locale: defaultLocale,
      logger,
      user: buyer.user,
      request: undefined,
      t: scopedTranslation.scopedT(defaultLocale).t,
      subAgentDepth: 0,
      excludeMemories: true,
      skipUncensoredConsentGate: true,
      fixtureScopeId: threadId,
      data: {
        operation: "send",
        rootFolderId: DefaultFolderId.PRIVATE,
        threadId,
        userMessageId: crypto.randomUUID(),
        parentMessageId: null,
        content: "Draw a goldfinch.",
        role: ChatMessageRole.USER,
        model,
        skill: NO_SKILL_ID,
        favoriteConfig: null,
        toolConfirmations: null,
        messageHistory: [],
        voiceMode: { enabled: false },
        audioInput: { file: null },
        resumeToken: null,
        timezone: "UTC",
        attachments: null,
        executionContext: { mode: "local" },
      },
    });
    expect(started.success).toBe(true);
    await until(
      "the turn and the reply after it have ended",
      async () => {
        const [thread] = await db
          .select({ state: chatThreads.streamingState })
          .from(chatThreads)
          .where(eq(chatThreads.id, threadId));
        return (
          delivered &&
          thread?.state === ThreadStreamingState.IDLE &&
          !activeAiWork().runs.some((run) => run.threadId === threadId)
        );
      },
      20_000,
    );
    expect(await drainBackgroundWork(20_000)).toBe(true);

    const messages = await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.threadId, threadId));
    const deferred = messages.filter(
      (row) => row.metadata?.toolCall?.isDeferred,
    );
    const replies = messages.filter((row) => row.content?.includes(reply));
    expect(deferred).toHaveLength(1);
    expect(replies).toHaveLength(1);
    expect(replies[0]?.parentId).toBe(deferred[0]?.id);
    const [counter] = await db
      .select()
      .from(fixtures)
      .where(eq(fixtures.threadId, threadId));
    expect(counter?.counter).toBe(2);
  } finally {
    if (replayMode === undefined) {
      delete process.env["VIBE_FIXTURE_REPLAY_ONLY"];
    } else {
      process.env["VIBE_FIXTURE_REPLAY_ONLY"] = replayMode;
    }
    execute.mockRestore();
    await db.delete(fixtures).where(eq(fixtures.threadId, threadId));
    await buyer.remove();
    for (const { path } of files) {
      if (existsSync(path)) {
        unlinkSync(path);
      }
    }
    if (existsSync(cacheDir(prefix))) {
      rmdirSync(cacheDir(prefix));
    }
  }
}, 60_000);
