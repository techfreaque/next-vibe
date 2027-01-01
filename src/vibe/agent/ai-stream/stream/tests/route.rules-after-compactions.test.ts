/**
 * A pinned rule stands in every request of a chat, however often the chat was
 * condensed (T-198, T-243, T-297). The summaries here never mention the rule,
 * so only the pinned block can carry it.
 */
import type {
  LanguageModelV4Prompt,
  LanguageModelV4StreamPart,
} from "@ai-sdk/provider";
import { simulateReadableStream } from "ai";
import { MockLanguageModelV4 } from "ai/test";
import { afterEach, expect, it, spyOn } from "bun:test";
import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "../../../../core/execution-context";
import * as envAvailability from "../../../availability/env-availability";
import { chatMessages } from "../../../chat/db";
import writeEndpoint from "../../../cortex/write/definition";
import { agentEnv } from "../../../env";
import { ModelSelectionType } from "../../../skills/enum";
import favoriteCreate from "../../../skills/favorites/create/definition";
import { ChatModelId } from "../../models";
import { ProviderFactory } from "../../repository/model-choice/infra";
import { createE2ECreditUser } from "../../testing/e2e-credit-user";
import { runTestStream } from "../../testing/headless-test-runner";

const COMPACTIONS = 6;
const RULE = "Name the chat after every release.";
const CHANGED_RULE = "Name the chat after every second release.";
const RULES_PATH = "/memories/context/release-rules.md";

const cleanups: Array<() => Promise<void> | void> = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) {
    await cleanup();
  }
});

const say = (text: string): LanguageModelV4StreamPart[] => [
  { type: "stream-start", warnings: [] },
  { type: "text-start", id: "text" },
  { type: "text-delta", id: "text", delta: text },
  { type: "text-end", id: "text" },
  {
    type: "finish",
    finishReason: { unified: "stop", raw: "stop" },
    usage: {
      inputTokens: {
        total: 100,
        noCache: 100,
        cacheRead: undefined,
        cacheWrite: undefined,
      },
      outputTokens: { total: 20, text: 20, reasoning: undefined },
    },
  },
];

const count = (prompt: LanguageModelV4Prompt, text: string): number =>
  JSON.stringify(prompt).split(text).length - 1;

it("carries a pinned rule once in every request through six compactions", async () => {
  const buyer = await createE2ECreditUser("rules-compactions", 500);
  cleanups.push(buyer.remove);

  const answers: LanguageModelV4Prompt[] = [];
  const model = new MockLanguageModelV4({
    doStream: async ({ prompt, tools }) => {
      const summarizes = !tools?.length;
      if (!summarizes) {
        answers.push(structuredClone(prompt));
      }
      return {
        stream: simulateReadableStream({
          chunks: say(
            summarizes
              ? "- The person sent test logs and the assistant noted them."
              : "Noted.",
          ),
        }),
      };
    },
  });
  const originalKey = agentEnv.OPENROUTER_API_KEY;
  agentEnv.OPENROUTER_API_KEY = "never-called";
  const available = spyOn(
    envAvailability,
    "getEnvAvailability",
  ).mockResolvedValue({
    ...(await envAvailability.getEnvAvailability()),
    openRouter: true,
  });
  const provider = spyOn(
    ProviderFactory,
    "getProviderForModel",
  ).mockReturnValue({ chat: () => model });
  cleanups.push(() => {
    agentEnv.OPENROUTER_API_KEY = originalKey;
    available.mockRestore();
    provider.mockRestore();
  });

  const pin = async (rule: string): Promise<void> => {
    const saved = await sendTestRequest({
      endpoint: writeEndpoint.POST,
      user: buyer.user,
      toolExecutionContext: undefined,
      data: {
        path: RULES_PATH,
        content: `---\npinned: true\n---\n${rule}`,
        createParents: true,
      },
    });
    expect(saved.success && saved.data.pinned).toBe(true);
  };
  await pin(RULE);
  const favorite = await sendTestRequest({
    endpoint: favoriteCreate.POST,
    user: buyer.user,
    toolExecutionContext: undefined,
    data: {
      skillId: "thea",
      compactTrigger: 1_000,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.KIMI_K3,
      },
    },
  });
  if (!favorite.success) {
    expect.unreachable(favorite.message);
  }

  const threadId = crypto.randomUUID();
  const compactions = async (): Promise<number> =>
    (
      await db
        .select({ metadata: chatMessages.metadata })
        .from(chatMessages)
        .where(eq(chatMessages.threadId, threadId))
    ).filter(({ metadata }) => metadata?.isCompacting).length;

  let rule = RULE;
  for (let turn = 1; (await compactions()) < COMPACTIONS; turn++) {
    expect(turn, "the chat is not condensed").toBeLessThan(COMPACTIONS * 3);
    if (rule === RULE && (await compactions()) >= COMPACTIONS / 2) {
      // A rule changed in the middle of the chat counts from the next request.
      rule = CHANGED_RULE;
      await pin(rule);
    }
    answers.length = 0;
    const { result } = await runTestStream({
      prompt: `Log ${turn}:\n${`sensor ${turn} state idle value steady\n`.repeat(200)}`,
      user: buyer.user,
      favoriteId: favorite.data.id,
      rootFolderId: DefaultFolderId.PRIVATE,
      threadId,
      toolExecutionContext: { ...rootlessToolExecutionContext(), threadId },
    });
    expect(result.success, result.success ? "" : result.message).toBe(true);
    expect(answers.length).toBeGreaterThan(0);
    for (const prompt of answers) {
      const system = prompt.filter(({ role }) => role === "system");
      expect(count(system, rule), `turn ${turn}`).toBe(1);
      expect(count(prompt, rule), `turn ${turn}`).toBe(1);
      expect(count(prompt, rule === RULE ? CHANGED_RULE : RULE)).toBe(0);
    }
  }
  expect(rule).toBe(CHANGED_RULE);
}, 120_000);
