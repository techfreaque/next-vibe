import { mockV1Providers } from "@/v1/test-providers";
/**
 * Mail model counts come from the same helper as the website
 * (getAvailableChatModelCount, scope "all"), never the "current" lineup.
 */

import { getAvailableChatModelCount } from "next-vibe/agent/models/all-models";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { getEnvAvailability } from "@/vibe/agent/availability/env-availability";

import { loadModelCounts } from "./emails";

let restoreProviders: () => void;
beforeEach(() => {
  restoreProviders = mockV1Providers({ openRouter: false, uncensoredAI: true, nanoGPT: true, falAi: true, modelsLab: true });
});
afterEach(() => restoreProviders());

describe("mail model count", () => {
  it("equals the site's model count", async () => {
    const counts = await loadModelCounts();
    const site = getAvailableChatModelCount(false, await getEnvAvailability());
    expect(counts.modelCount).toBe(site);
    expect(counts.modelCount).toBeGreaterThan(0);
  });
});
