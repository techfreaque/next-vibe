import { mockV1Providers } from "@/v1/test-providers";
import { getEnvAvailability } from "next-vibe/agent/availability/env-availability";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { buildModelGuideData } from "./guide-data";

let restoreProviders: () => void;
beforeEach(() => {
  restoreProviders = mockV1Providers({
    openRouter: false,
    uncensoredAI: true,
    nanoGPT: true,
    falAi: true,
    modelsLab: true,
  });
});
afterEach(() => restoreProviders());

describe("buildModelGuideData", () => {
  it("builds catalog-backed task recommendations including animatePhoto and uncensoredWriting", async () => {
    const availability = await getEnvAvailability();
    const data = buildModelGuideData("en-US", availability);

    expect(data.totalCatalogModels).toBeGreaterThan(0);
    expect(data.sections.length).toBeGreaterThanOrEqual(5);

    const byId = new Map(data.sections.map((s) => [s.id, s]));

    const animate = byId.get("animatePhoto");
    expect(animate).toBeDefined();
    expect(animate?.actionHref).toBe("/en-US/media-studio/video");
    expect(animate?.picks.length).toBeGreaterThan(0);
    for (const pick of animate?.picks ?? []) {
      expect(pick.tryHref).toContain("/en-US/media-studio/video?model=");
      expect(pick.modelPageHref).toContain("/en-US/models/");
      expect(pick.priceLabel.length).toBeGreaterThan(0);
    }

    const editImage = byId.get("editImage");
    expect(editImage).toBeDefined();
    expect(editImage?.actionHref).toBe("/en-US/media-studio/image?mode=edit");
    expect(editImage?.picks.length).toBeGreaterThan(0);

    const uncensored = byId.get("uncensoredWriting");
    expect(uncensored).toBeDefined();
    expect(uncensored?.picks.length).toBeGreaterThan(0);

    const coding = byId.get("coding");
    expect(coding).toBeDefined();
    expect(coding?.picks.length).toBeGreaterThan(0);

    for (const section of data.sections) {
      const ids = section.picks.map((p) => p.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });
});
