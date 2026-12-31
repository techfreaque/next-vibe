/**
 * A message says whether a person typed it or a run ordered it. Memory runs
 * read only what people typed, so a wrong mark empties them for everybody.
 */
import { afterEach, expect, it, spyOn } from "bun:test";
import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";

import { DefaultFolderId } from "../../../../core/execution-context";
import { chatMessages } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import * as envAvailability from "../../../availability/env-availability";
import { agentEnv } from "../../../env";
import { NO_SKILL_ID } from "../../../skills/constants";
import { ChatModelId } from "../../models";
import { AiStreamRepository } from "../../repository";
import { StreamLoop } from "../../repository/loop/loop";
import { createE2ECreditUser } from "../../testing/e2e-credit-user";
import { scopedTranslation } from "../i18n";

const cleanups: Array<() => Promise<void> | void> = [];

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).toReversed()) {
    await cleanup();
  }
});

it("marks the order of a run and never what a person typed", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  // Setup asks for a key. The model is never called.
  const originalKey = agentEnv.UNCENSORED_AI_API_KEY;
  agentEnv.UNCENSORED_AI_API_KEY = "never-called";
  // The providers of this machine must not decide what the test sees.
  const available = spyOn(
    envAvailability,
    "getEnvAvailability",
  ).mockResolvedValue({
    ...envAvailability.envAvailability,
    uncensoredAI: true,
  });
  cleanups.push(() => {
    agentEnv.UNCENSORED_AI_API_KEY = originalKey;
    available.mockRestore();
  });
  const buyer = await createE2ECreditUser("run-order-mark", 50);
  cleanups.push(buyer.remove);
  const loop = spyOn(StreamLoop.prototype, "run").mockResolvedValue(
    fail({
      message: t("post.errors.server.title"),
      errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
    }),
  );
  cleanups.push(() => loop.mockRestore());

  const markOf = async (awaitResult: boolean): Promise<boolean> => {
    const threadId = crypto.randomUUID();
    const userMessageId = crypto.randomUUID();
    const params: Parameters<typeof AiStreamRepository.createAiStream>[0] = {
      locale: defaultLocale,
      logger,
      user: buyer.user,
      request: undefined,
      t,
      subAgentDepth: 0,
      excludeMemories: true,
      skipUncensoredConsentGate: true,
      fixtureScopeId: threadId,
      toolsOverride: {},
      data: {
        operation: "send",
        rootFolderId: DefaultFolderId.PRIVATE,
        threadId,
        userMessageId,
        parentMessageId: null,
        content: "Hello",
        role: ChatMessageRole.USER,
        model: ChatModelId.UNCENSORED_LM_V1_2,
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
    };
    await (awaitResult
      ? AiStreamRepository.createAiStream({ ...params, awaitResult: true })
      : AiStreamRepository.createAiStream({ ...params, awaitResult: false }));
    const [row] = await db
      .select({ metadata: chatMessages.metadata })
      .from(chatMessages)
      .where(eq(chatMessages.id, userMessageId));
    if (!row) {
      expect.unreachable("the message is saved before the model answers");
    }
    return row.metadata?.isRunOrder === true;
  };

  expect(await markOf(false)).toBe(false);
  expect(await markOf(true)).toBe(true);
}, 60_000);
