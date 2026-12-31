/**
 * Every public image, video and music model page shows a price per use.
 * Testers and buyers copy these numbers into their own cost tables; a page
 * without one (reported for Seedream 5.5 Uncensored) leaves the model out.
 */

import { describe, expect, it } from "bun:test";
import type { AgentEnvAvailability } from "next-vibe/agent/availability/env-availability";

import { ContentLevel } from "next-vibe/agent/skills/enum";

import { listCatalogEntries } from "./model-catalog-entries";
import {
  findMediaFacts,
  listMediaFacts,
  type MediaType,
} from "./model-media-facts";
import { mediaModelMeta } from "./model-seo";

/** Every provider key configured, AI/ML API included. */
const ALL: AgentEnvAvailability = {
  openRouter: true,
  claudeCode: true,
  voice: true,
  braveSearch: true,
  kagiSearch: true,
  anySearch: true,
  mojeekSearch: true,
  yepSearch: true,
  uncensoredAI: true,
  freedomGPT: true,
  gabAI: true,
  veniceAI: true,
  nanoGPT: true,
  openUncensored: true,
  scrappey: true,
  openAiImages: true,
  openAiStt: true,
  replicate: true,
  falAi: true,
  modelsLab: true,
  aimlApi: true,
  edenAiStt: true,
  deepgram: true,
  openAiTts: true,
  edenAiTts: true,
  elevenlabs: true,
  unbottledSystem: false,
  unbottledForce: false,
};

const PRICED_TYPES: readonly MediaType[] = ["image", "video", "audio"];

describe("media model pages", () => {
  const facts = listMediaFacts(ALL);

  it("exist for every public image, video and music catalog row", () => {
    for (const type of PRICED_TYPES) {
      const slugs = new Set(
        facts.filter((f) => f.type === type).map((f) => f.slug),
      );
      const rows = listCatalogEntries(type, { availability: ALL }).filter(
        (entry) => entry.slug !== null,
      );
      expect(rows.length).toBeGreaterThan(0);
      for (const row of rows) {
        expect({ type, slug: row.slug, page: slugs.has(row.slug ?? "") }).toEqual(
          { type, slug: row.slug, page: true },
        );
      }
    }
  });

  it("find nothing for an address that does not decode", () => {
    expect(findMediaFacts("hy4-uncensored%'", ALL)).toBeNull();
  });

  it("show a price per use for every image, video and music model", () => {
    const pages = facts.filter((f) => PRICED_TYPES.includes(f.type));
    expect(pages.length).toBeGreaterThan(50);
    for (const page of pages) {
      expect({
        slug: page.slug,
        variablePrice: page.variablePrice,
        priced: page.price !== null && page.price.credits > 0,
      }).toEqual({ slug: page.slug, variablePrice: false, priced: true });
    }
  });

  it("show the filtered AI/ML API Seedream route at its per-image price", () => {
    const seedream = facts.find((f) => f.slug === "seedream-5-5-uncensored");
    expect(seedream).toMatchObject({
      name: "Seedream 5.5 (AI/ML API)",
      content: ContentLevel.OPEN,
    });
    expect(seedream?.price).toMatchObject({
      provider: "AI/ML API",
      unit: "image",
    });
    expect(seedream?.price?.credits).toBeGreaterThan(0);
    if (seedream) {
      const meta = mediaModelMeta(seedream, "en-US");
      expect(meta.title).not.toMatch(/uncensored/i);
      expect(meta.description).not.toMatch(/uncensored/i);
    }
  });
});
