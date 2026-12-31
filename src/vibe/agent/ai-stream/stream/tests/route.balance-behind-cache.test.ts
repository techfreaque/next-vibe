/**
 * The balance changes with every answer. A provider reads a prompt from its
 * cache up to the first changed character, so the balance may only stand
 * behind everything that stays the same from turn to turn.
 */
import type { LanguageModelV4Prompt } from "@ai-sdk/provider";
import { asSchema, type ModelMessage } from "ai";
import { afterEach, expect, it, spyOn } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";

import { DefaultFolderId } from "../../../../core/execution-context";
import { ChatMessageRole } from "../../../chat/enum";
import * as envAvailability from "../../../availability/env-availability";
import { agentEnv } from "../../../env";
import { NO_SKILL_ID } from "../../../skills/constants";
import { ChatModelId } from "../../models";
import {
  nativeSystemPrompt,
  nativeTurnContext,
} from "../../providers/native-agent/structured-history";
import { AiStreamRepository } from "../../repository";
import { StreamLoop } from "../../repository/loop/loop";
import type { StreamLoopParams } from "../../repository/loop/state";
import { createE2ECreditUser } from "../../testing/e2e-credit-user";
import { scopedTranslation } from "../i18n";

const BALANCE = /The user had ([\d.]+) credits when this answer started/;
const cleanups: Array<() => Promise<void> | void> = [];

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).toReversed()) {
    await cleanup();
  }
});

interface SentTurn {
  system: string;
  tools: string;
  messages: ModelMessage[];
}

async function sentTurn(p: StreamLoopParams): Promise<SentTurn> {
  const tools = await Promise.all(
    Object.entries(p.tools ?? {}).map(async ([name, tool]) => ({
      name,
      description: tool.description,
      schema: await asSchema(tool.inputSchema).jsonSchema,
    })),
  );
  return {
    system: p.systemPrompt,
    tools: JSON.stringify(tools),
    messages: structuredClone(p.messages),
  };
}

const holdsBalance = (message: ModelMessage): boolean =>
  BALANCE.test(JSON.stringify(message));

/** The same prompt as an own subscription receives it. */
function nativePrompt({ system, messages }: SentTurn): LanguageModelV4Prompt {
  return [
    { role: "system", content: system },
    ...messages.map((message): LanguageModelV4Prompt[number] =>
      message.role === "system"
        ? { role: "system", content: message.content }
        : { role: "user", content: [{ type: "text", text: "Hello" }] },
    ),
  ];
}

it("changes nothing in front of the trailing message when the balance changes", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const { t: creditsT } = creditsScopedTranslation.scopedT(defaultLocale);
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
    // The balance stands next to the media models.
    veniceAI: true,
  });
  cleanups.push(() => {
    agentEnv.UNCENSORED_AI_API_KEY = originalKey;
    available.mockRestore();
  });
  const buyer = await createE2ECreditUser("balance-cache", 500);
  cleanups.push(buyer.remove);

  const turns: Promise<SentTurn>[] = [];
  const loop = spyOn(StreamLoop.prototype, "run").mockImplementation(function (
    this: StreamLoop,
  ) {
    turns.push(sentTurn(this.p));
    return Promise.resolve(
      fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
      }),
    );
  });
  cleanups.push(() => loop.mockRestore());

  const threadId = crypto.randomUUID();
  const send = async (
    userMessageId: string,
    parentMessageId: string | null,
  ): Promise<SentTurn> => {
    await AiStreamRepository.createAiStream({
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
      data: {
        operation: "send",
        rootFolderId: DefaultFolderId.PRIVATE,
        threadId,
        userMessageId,
        parentMessageId,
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
    const turn = await turns.at(-1);
    if (!turn) {
      expect.unreachable("the turn reaches the model loop");
    }
    return turn;
  };

  const firstMessageId = crypto.randomUUID();
  const first = await send(firstMessageId, null);
  const spent = await CreditRepository.deductCreditsForModelUsage(
    buyer.user,
    300,
    ChatModelId.UNCENSORED_LM_V1_2,
    logger,
    creditsT,
    defaultLocale,
  );
  expect(spent.success).toBe(true);
  const second = await send(crypto.randomUUID(), firstMessageId);

  const balances = [first, second].map(
    ({ messages }) => BALANCE.exec(JSON.stringify(messages))?.[1],
  );
  expect(balances[0]).toBeDefined();
  expect(balances[1]).toBeDefined();
  expect(balances[1]).not.toBe(balances[0]);

  expect(second.system).toBe(first.system);
  expect(first.system).not.toMatch(BALANCE);
  expect(first.tools.length).toBeGreaterThan(2);
  expect(second.tools).toBe(first.tools);
  expect(first.tools).not.toMatch(BALANCE);

  // One block holds it, behind the newest message of the person, and the next
  // turn repeats everything in front of it.
  const blocks = [first, second].map(({ messages }) => {
    expect(messages.filter(holdsBalance)).toHaveLength(1);
    const index = messages.findIndex(holdsBalance);
    expect(messages[index]?.role).toBe("system");
    expect(index).toBeGreaterThan(
      messages.findLastIndex(({ role }) => role === "user"),
    );
    return index;
  });
  const cached = first.messages.slice(0, blocks[0]);
  expect(cached.length).toBeGreaterThan(0);
  expect(second.messages.slice(0, cached.length)).toEqual(cached);

  // An own subscription gets it with the new message, not in its system prompt.
  const [nativeFirst, nativeSecond] = [first, second].map(nativePrompt);
  expect(nativeSystemPrompt(nativeSecond)).toBe(
    nativeSystemPrompt(nativeFirst),
  );
  expect(nativeTurnContext(nativeSecond)).toMatch(BALANCE);
}, 60_000);
