import { afterEach, describe, expect, it, mock } from "bun:test";
import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";

import {
  agentEnv,
  resolveUncensoredAiApiKey,
  resolveWalletProviderApiKey,
} from "../../../env";
import { ChatModelId, getChatModelById } from "../../models";
import { getMissingProviderKeyMessage } from "../../repository/setup/model-credit-phase";
import { hasActiveFixtureReplay } from "../../testing/fetch-cache";
import { seedFixtureThread } from "../../testing/fixture-seed";
import { fixtures } from "../../testing/fixtures.db";
import { createUncensoredAI } from "./uncensored-ai";

const originalKey = agentEnv.UNCENSORED_AI_API_KEY;
const originalReplayOnly = process.env["VIBE_FIXTURE_REPLAY_ONLY"];
const fixtureCleanups: Array<() => Promise<void>> = [];

afterEach(async () => {
  agentEnv.UNCENSORED_AI_API_KEY = originalKey;
  if (originalReplayOnly === undefined) {
    delete process.env["VIBE_FIXTURE_REPLAY_ONLY"];
  } else {
    process.env["VIBE_FIXTURE_REPLAY_ONLY"] = originalReplayOnly;
  }
  for (const cleanup of fixtureCleanups.splice(0).reverse()) {
    await cleanup();
  }
});

describe("provider API keys", () => {
  it("reports the plain key name when uncensored.ai is unavailable", () => {
    agentEnv.UNCENSORED_AI_API_KEY = "   ";
    expect(resolveUncensoredAiApiKey()).toBeUndefined();
    const modelConfig = getChatModelById(ChatModelId.UNCENSORED_LM_V1_2);
    expect(getMissingProviderKeyMessage(modelConfig)).toContain(
      "UNCENSORED_AI_API_KEY",
    );
  });

  it.each([
    ["nanoGPT", "NANO_GPT_API_KEY"],
    ["veniceAI", "VENICE_AI_API_KEY"],
    ["modelsLab", "MODELSLAB_API_KEY"],
  ] as const)("reads and trims the instance key for %s", (provider, envKey) => {
    const original = agentEnv[envKey];
    try {
      agentEnv[envKey] = "   ";
      expect(resolveWalletProviderApiKey(provider)).toBeUndefined();
      agentEnv[envKey] = " fixture-key ";
      expect(resolveWalletProviderApiKey(provider)).toBe("fixture-key");
    } finally {
      agentEnv[envKey] = original;
    }
  });

  it("authenticates uncensored.ai with the instance key", async () => {
    agentEnv.UNCENSORED_AI_API_KEY = " instance-secret-fixture ";

    const modelConfig = getChatModelById(ChatModelId.UNCENSORED_LM_V1_2);
    expect(getMissingProviderKeyMessage(modelConfig)).toBeNull();

    const seenAuthHeaders: Array<string | null> = [];
    const fakeFetch = mock(
      (_input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
        const headers = new Headers(init?.headers);
        seenAuthHeaders.push(headers.get("authorization"));
        return Promise.resolve(
          Response.json({
            id: "fixture",
            model: "uncensored-lm",
            choices: [
              {
                index: 0,
                message: { role: "assistant", content: "ok" },
                finish_reason: "stop",
              },
            ],
          }),
        );
      },
    );

    const provider = createUncensoredAI(
      createEndpointLogger(false, defaultLocale),
      Object.assign(fakeFetch, { preconnect: fetch.preconnect }),
    );
    await provider.chat("uncensored-lm").doGenerate({
      prompt: [{ role: "user", content: [{ type: "text", text: "hi" }] }],
    });

    expect(seenAuthHeaders).toEqual(["Bearer instance-secret-fixture"]);
  });

  it("allows fixture replay only when VIBE_FIXTURE_REPLAY_ONLY and a fixtures row exist", async () => {
    const scopeId = crypto.randomUUID();
    fixtureCleanups.push(async () => {
      await db.delete(fixtures).where(eq(fixtures.threadId, scopeId));
    });
    await seedFixtureThread(scopeId, "flat-request-billing", false);

    // Without VIBE_FIXTURE_REPLAY_ONLY, fixture bypass stays off (no live leak).
    delete process.env["VIBE_FIXTURE_REPLAY_ONLY"];
    expect(await hasActiveFixtureReplay({ fixtureScopeId: scopeId })).toBe(
      false,
    );

    // With VIBE_FIXTURE_REPLAY_ONLY=1 and a seeded fixtures row, replay is allowed.
    process.env["VIBE_FIXTURE_REPLAY_ONLY"] = "1";
    expect(await hasActiveFixtureReplay({ fixtureScopeId: scopeId })).toBe(
      true,
    );

    // Unknown thread without a fixtures row is still rejected.
    expect(
      await hasActiveFixtureReplay({ fixtureScopeId: crypto.randomUUID() }),
    ).toBe(false);
  });
});
