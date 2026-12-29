import { afterEach, describe, expect, it, mock } from "bun:test";
import { coreEnv } from "next-vibe/core/env";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { VibeMode } from "next-vibe/env/env-util";
import { createEndpointLogger } from "next-vibe/logger/server";

import { selfHostPageUrl } from "../agent/tools/fetch-url-content/self-host-guidance";
import {
  buildSystemPrompt,
  type SystemPromptParams,
} from "../agent/ai-stream/system-prompt/builder";
import {
  UNFULFILLED_REQUEST_INSTRUCTION,
  unfulfilledRequestFragment,
} from "./system-prompt";

// Prompt rendering uses the model catalog without any remote inference connections.
mock.module("next-vibe/remote-connection/inference-state", () => ({
  getInstanceInferenceState: async (): Promise<{
    hasSystem: boolean;
    forceSystem: boolean;
  }> => ({ hasSystem: false, forceSystem: false }),
  invalidateInstanceInferenceState: (): void => undefined,
}));

const initialVibeMode = coreEnv.NEXT_PUBLIC_VIBE_MODE;

afterEach(() => {
  coreEnv.NEXT_PUBLIC_VIBE_MODE = initialVibeMode;
});

function makeSystemPromptParams(
  overrides: Partial<SystemPromptParams> = {},
): SystemPromptParams {
  const locale = overrides.locale ?? defaultLocale;
  return {
    toolExecutionContext: rootlessToolExecutionContext(),
    skillId: null,
    user: { isPublic: true, leadId: crypto.randomUUID(), roles: [] },
    logger: createEndpointLogger(false, locale),
    locale,
    rootFolderId: DefaultFolderId.INCOGNITO,
    subFolderId: null,
    callMode: false,
    subAgentDepth: 0,
    threadId: crypto.randomUUID(),
    incognitoThreadTitle: "New Chat",
    ...overrides,
  };
}

describe("unfulfilled-request system prompt fragment", () => {
  it("instructs the model to state blockers plainly and ask before paid substitutes on every instance mode", async () => {
    for (const mode of [VibeMode.CLOUD, VibeMode.AGENT, VibeMode.DEV]) {
      coreEnv.NEXT_PUBLIC_VIBE_MODE = mode;

      const { systemPrompt } = await buildSystemPrompt(
        makeSystemPromptParams(),
      );

      expect(systemPrompt).toContain(UNFULFILLED_REQUEST_INSTRUCTION);
      expect(systemPrompt.indexOf("## Tool Execution")).toBeGreaterThan(-1);
      expect(
        systemPrompt.indexOf(UNFULFILLED_REQUEST_INSTRUCTION),
      ).toBeGreaterThan(systemPrompt.indexOf("## Tool Execution"));
    }
  });

  it("stays present on connected local instance relays and tool-disabled turns", async () => {
    coreEnv.NEXT_PUBLIC_VIBE_MODE = VibeMode.CLOUD;

    const relayed = await buildSystemPrompt(
      makeSystemPromptParams({ suppressSelfIdentity: true }),
    );
    expect(relayed.systemPrompt).toContain(UNFULFILLED_REQUEST_INSTRUCTION);

    const toolFree = await buildSystemPrompt(
      makeSystemPromptParams({ toolsDisabled: true }),
    );
    expect(toolFree.systemPrompt).toContain(UNFULFILLED_REQUEST_INSTRUCTION);
  });

  it("gives Hermes Hacker the original-source rule before a tool has failed", async () => {
    const { systemPrompt } = await buildSystemPrompt(
      makeSystemPromptParams({ skillId: "hermes__hacker" }),
    );

    expect(systemPrompt).toContain("decisive, protective, and strategic");
    expect(systemPrompt).toContain(
      "even if you have not tried a lookup or no tool has returned an error",
    );
    expect(systemPrompt).toContain(
      "Claim that a site blocked access only if a tool result shows it",
    );
    expect(systemPrompt).toContain(
      "When the user directly requests original generation, use the normal generation workflow",
    );
  });

  it("pairs with the hosted self-host browser link only on hosted cloud", async () => {
    // The hosted web tools hint was rewritten on 2026-12-15 (2c0b12fd24,
    // hosted fetch filters): it still points to the self-hosted browser.
    const selfHostLink = `The self-hosted browser runs on the user's own infrastructure. Link ${selfHostPageUrl(defaultLocale)}.`;

    coreEnv.NEXT_PUBLIC_VIBE_MODE = VibeMode.CLOUD;
    const hosted = await buildSystemPrompt(makeSystemPromptParams());
    expect(hosted.systemPrompt).toContain(UNFULFILLED_REQUEST_INSTRUCTION);
    expect(hosted.systemPrompt).toContain(selfHostLink);

    coreEnv.NEXT_PUBLIC_VIBE_MODE = VibeMode.AGENT;
    const selfHosted = await buildSystemPrompt(makeSystemPromptParams());
    expect(selfHosted.systemPrompt).toContain(UNFULFILLED_REQUEST_INSTRUCTION);
    expect(selfHosted.systemPrompt).not.toContain(selfHostLink);
  });

  it("registers between tool-execution-control (70) and media-capabilities (75)", () => {
    expect(unfulfilledRequestFragment.id).toBe("unfulfilled-request");
    expect(unfulfilledRequestFragment.placement).toBe("leading");
    expect(unfulfilledRequestFragment.priority).toBe(72);
  });
});
