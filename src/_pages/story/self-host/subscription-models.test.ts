import {
  chatModelDefinitions,
  ChatModelId,
  ChatModelIdOptions,
  chatModelSuccessors,
  getChatModelById,
  isLegacyChatModel,
} from "next-vibe/agent/ai-stream/models";
import { ApiProvider } from "next-vibe/agent/models/models";
import { describe, expect, it } from "vitest";

import { getSubscriptionModelNames } from "./subscription-models";

describe("self-host subscription model chips", () => {
  it("shows every current subscription model from the provider catalog", () => {
    const expected = {
      chatgpt: new Set<string>(),
      claude: new Set<string>(),
      google: new Set<string>(),
    };
    for (const id of Object.values(ChatModelId)) {
      if (isLegacyChatModel(id) || chatModelSuccessors[id]) {
        continue;
      }
      const definition = chatModelDefinitions[id];
      const name = definition.name.replace(/ \((Codex|Claude Code|Antigravity|native agent)\)$/, "");
      for (const { apiProvider, providerModel } of definition.providers) {
        if (apiProvider === ApiProvider.CLAUDE_CODE) {
          expected.claude.add(name);
        }
        if (apiProvider !== ApiProvider.NATIVE_AGENT) {
          continue;
        }
        const [cli] = providerModel.split(":");
        switch (cli) {
          case "codex":
            expected.chatgpt.add(name);
            break;
          case "claude":
            expected.claude.add(name);
            break;
          case "agy":
          case "antigravity":
            expected.google.add(name);
            break;
        }
      }
    }

    expect(getSubscriptionModelNames("chatgpt").toSorted()).toEqual([...expected.chatgpt].toSorted());
    expect(getSubscriptionModelNames("claude").toSorted()).toEqual([...expected.claude].toSorted());
    expect(getSubscriptionModelNames("google").toSorted()).toEqual([...expected.google].toSorted());
  });

  // Representative provider IDs from the Codex cache and `agy models`.
  const requiredRoutes = [
    [ChatModelId.NATIVE_CODEX_ASTRA_63, "codex:gpt-6.3-astra"],
    [ChatModelId.NATIVE_CODEX_SOL, "codex:gpt-6.2-sol"],
    [ChatModelId.NATIVE_CODEX_TERRA, "codex:gpt-6.1-terra"],
    [ChatModelId.NATIVE_CODEX_LUNA, "codex:gpt-6-luna"],
    [ChatModelId.NATIVE_AGY_NEON, "agy:gemini-4-neon-high"],
    [ChatModelId.NATIVE_AGY_CARBON, "agy:gemini-4-carbon-high"],
    [ChatModelId.NATIVE_AGY_HYDROGEN, "agy:gemini-4-hydrogen-high"],
    [ChatModelId.NATIVE_AGY_HELIUM, "agy:gemini-helium-high"],
    [ChatModelId.NATIVE_AGY_ORCHESTRATOR, "agy:gemini-pro-orchestrator"],
    [ChatModelId.NATIVE_AGY_CLAUDE_OPUS, "agy:claude-opus-5-5-high"],
    [ChatModelId.NATIVE_AGY_CLAUDE_SONNET, "agy:claude-sonnet-5-5-high"],
  ] as const;

  it.each(requiredRoutes)("offers %s in the chat model selector", (id, providerModel) => {
    expect(ChatModelIdOptions.some((option) => option.value === id)).toBe(true);
    expect(getChatModelById(id)).toMatchObject({
      id,
      providerModel,
      apiProvider: ApiProvider.NATIVE_AGENT,
      adminOnly: true,
    });
  });
});
