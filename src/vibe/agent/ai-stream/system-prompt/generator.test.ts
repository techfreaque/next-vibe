import { describe, expect, it, mock, spyOn } from "bun:test";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { PromptFragmentsGenerator } from "./generator";
import type { SystemPromptServerParams } from "./types";

mock.module("next-vibe/remote-connection/inference-state", () => ({
  getInstanceInferenceState: async (): Promise<{
    hasSystem: boolean;
    forceSystem: boolean;
  }> => ({ hasSystem: false, forceSystem: false }),
  invalidateInstanceInferenceState: (): void => undefined,
}));

function makeParams(): SystemPromptServerParams {
  return {
    toolExecutionContext: rootlessToolExecutionContext(),
    user: { isPublic: true, leadId: crypto.randomUUID(), roles: [] },
    logger: createEndpointLogger(false, defaultLocale),
    locale: defaultLocale,
    rootFolderId: DefaultFolderId.INCOGNITO,
    subFolderId: null,
    skillId: null,
    isIncognito: true,
    isExposedFolder: false,
    excludeMemories: false,
    toolsDisabled: false,
    headless: false,
    suppressSelfIdentity: false,
    relayCallerInstanceId: null,
    subAgentDepth: 0,
    callMode: false,
    extraInstructions: "",
    memoryLimit: null,
    mediaCapabilities: {
      nativeOutputs: ["text"],
      imageGenModelName: null,
      musicGenModelName: null,
      videoGenModelName: null,
      imageGenIsSameAsChatModel: false,
      musicGenIsSameAsChatModel: false,
      videoGenIsSameAsChatModel: false,
      videoGenCapabilities: null,
    },
    threadId: crypto.randomUUID(),
    threadlessPreview: false,
    incognitoThreadTitle: "New Chat",
    incognitoThreadDescription: null,
  };
}

describe("PromptFragmentsGenerator cold-start event-loop yielding", () => {
  it("generates a cold-start timer stagger and warm parallel fast path", () => {
    const content = PromptFragmentsGenerator.generateServerContent([
      {
        id: "alpha",
        ownExportName: "alphaFragment",
        fragmentExportNames: ["alphaFragment"],
        placement: "leading",
        promptImportPath: "@/example/alpha/system-prompt",
      },
      {
        id: "beta",
        ownExportName: "betaFragment",
        fragmentExportNames: ["betaFragment"],
        placement: "trailing",
        promptImportPath: "@/example/beta/system-prompt",
      },
    ]);

    expect(content).toContain("function yieldPromptFragmentTurn(): Promise<void>");
    expect(content).toContain("async function runPromptFragmentBuilds(");
    expect(content).toContain("fullPromptFragmentsWarmed = true;");
    expect(content).toContain("trailingPromptFragmentsWarmed = true;");
    expect(content).toContain(
      "trailingOnly ? null : () => alphaFragment.build(enrichedParams),",
    );
    expect(content).toContain("() => betaFragment.build(enrichedParams),");
  });

  it("yields timer turns between fragment launches once on cold boot and runs warm calls without extra timers", async () => {
    // The warm flags live in the generated module. Any earlier test that
    // built a prompt in the same process (builder.test) warmed the shared
    // instance, so this test saw no cold start in a shared run. A query
    // suffix loads a private instance with its own flags.
    const { loadAllPromptFragments }: typeof import("@/generated/prompt-fragments/server") =
      await import(`@/generated/prompt-fragments/server?cold=${crypto.randomUUID()}`);
    const setTimeoutSpy = spyOn(globalThis, "setTimeout");
    try {
      const zeroDelayCount = (): number =>
        setTimeoutSpy.mock.calls.filter((call) => call[1] === 0).length;

      const coldStartCount = zeroDelayCount();
      const first = await loadAllPromptFragments(makeParams(), false);
      const coldZeroTimers = zeroDelayCount() - coldStartCount;

      expect(first.leading.length).toBeGreaterThan(0);
      expect(coldZeroTimers).toBeGreaterThanOrEqual(20);

      const warmStartCount = zeroDelayCount();
      const second = await loadAllPromptFragments(makeParams(), false);
      const warmZeroTimers = zeroDelayCount() - warmStartCount;

      expect(second.leading.length).toBe(first.leading.length);
      expect(second.trailing.length).toBe(first.trailing.length);
      expect(warmZeroTimers).toBe(0);
    } finally {
      setTimeoutSpy.mockRestore();
    }
  });
});
