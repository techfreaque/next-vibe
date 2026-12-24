/**
 * Mail model counts come from the same helper as the website
 * (getAvailableChatModelCount, scope "all"), never the "current" lineup.
 */

import { getAvailableChatModelCount } from "next-vibe/agent/models/all-models";
import { describe, expect, it } from "vitest";

import { getEnvAvailability } from "@/vibe/agent/env-availability";

import { loadModelCounts } from "./emails";

describe("mail model count", () => {
  it("equals the site's model count", async () => {
    const counts = await loadModelCounts();
    const site = getAvailableChatModelCount(false, await getEnvAvailability());
    expect(counts.modelCount).toBe(site);
    expect(counts.modelCount).toBeGreaterThan(0);
  });
});
