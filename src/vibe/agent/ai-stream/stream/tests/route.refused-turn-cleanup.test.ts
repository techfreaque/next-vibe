/**
 * A turn refused before its first model call (the balance is too low for the
 * prepared request) ends like every other one: nothing of it listens any more.
 */
import { afterEach, expect, it, spyOn } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";
import { KeyedRemoteSignal } from "next-vibe/realtime/server/keyed-signal";

import { DefaultFolderId } from "../../../../core/execution-context";
import { envAvailability } from "../../../availability/env-availability";
import { ChatMessageRole } from "../../../chat/enum";
import { agentEnv } from "../../../env";
import { NO_SKILL_ID } from "../../../skills/constants";
import { ChatModelId } from "../../models";
import { AiStreamRepository } from "../../repository";
import { StreamLoop } from "../../repository/loop/loop";
import { createE2ECreditUser } from "../../testing/e2e-credit-user";
import { scopedTranslation } from "../i18n";

const cleanups: Array<() => Promise<void> | void> = [];

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) {
    await cleanup();
  }
});

it("stops listening for Stop and for background results after a refusal", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  // Setup asks for a key. The model is never called.
  const originalKey = agentEnv.UNCENSORED_AI_API_KEY;
  const { uncensoredAI } = envAvailability;
  agentEnv.UNCENSORED_AI_API_KEY = "never-called";
  envAvailability.uncensoredAI = true;
  cleanups.push(() => {
    agentEnv.UNCENSORED_AI_API_KEY = originalKey;
    envAvailability.uncensoredAI = uncensoredAI;
  });
  const buyer = await createE2ECreditUser("refused-turn-cleanup", 50);
  cleanups.push(buyer.remove);

  const threadId = crypto.randomUUID();
  const listening = new Set<string>();
  const heard: string[] = [];
  const subscribe = KeyedRemoteSignal.subscribe.bind(KeyedRemoteSignal);
  const subscriptions = spyOn(KeyedRemoteSignal, "subscribe");
  subscriptions.mockImplementation((params) => {
    const subscription = subscribe(params);
    if (params.ref.key !== threadId) {
      return subscription;
    }
    const { eventName } = params.ref;
    listening.add(eventName);
    heard.push(eventName);
    return {
      ...subscription,
      cancel: (): void => {
        listening.delete(eventName);
        subscription.cancel();
      },
    };
  });
  cleanups.push(() => subscriptions.mockRestore());

  const refusal = fail({
    message: t("post.errors.server.title"),
    errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
  });
  const loop = spyOn(StreamLoop.prototype, "run").mockResolvedValue(refusal);
  cleanups.push(() => loop.mockRestore());

  const result = await AiStreamRepository.createAiStream({
    awaitResult: true,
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
      userMessageId: crypto.randomUUID(),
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
  });

  expect(loop).toHaveBeenCalledTimes(1);
  expect(result.success).toBe(false);
  expect(heard).toContain("stream-control");
  expect(heard).toContain("stream-wake-up");
  expect([...listening]).toEqual([]);
}, 60_000);
