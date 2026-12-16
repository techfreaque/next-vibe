import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { listModelFacts } from "@/_pages/models/_shared/model-facts";
import { listMediaFacts } from "@/_pages/models/_shared/model-media-facts";
import { getProjectRoot } from "@/env/paths";

import { getModelCatalogCounts, type ModelCatalogScope } from "../all-models";
import { formatModelCountClaim } from "../model-count-claim";
import {
  getCatalogChatModelCount,
  PRODUCTION_CATALOG_AVAILABILITY,
} from "./catalog-count";
import {
  applyModelCountClaim,
  MODEL_COUNT_DOC_FILES,
  MODEL_COUNT_MARKER,
  renderModelCountMarker,
} from "./doc-markers";

describe("model count claim", () => {
  it("rounds down to the nearest ten, never above the live count", () => {
    expect(formatModelCountClaim(119)).toBe("110+");
    expect(formatModelCountClaim(120)).toBe("120+");
    expect(formatModelCountClaim(126)).toBe("120+");
    expect(formatModelCountClaim(129)).toBe("120+");
    expect(formatModelCountClaim(130)).toBe("130+");
  });

  it("rewrites every marker and leaves other text alone", () => {
    const text = `A ${renderModelCountMarker("110+")} b ${renderModelCountMarker("197")} c 197`;
    expect(applyModelCountClaim(text, "120+")).toBe(
      `A ${renderModelCountMarker("120+")} b ${renderModelCountMarker("120+")} c 197`,
    );
  });

  it("README and docs carry the current catalog claim (run vibe gen when this fails)", () => {
    const count = getCatalogChatModelCount();
    expect(count).toBeGreaterThan(0);
    const claim = formatModelCountClaim(count);
    for (const path of MODEL_COUNT_DOC_FILES) {
      const text = readFileSync(join(getProjectRoot(), path), "utf8");
      const markers = text.match(MODEL_COUNT_MARKER) ?? [];
      expect({ path, markers: markers.length > 0 }).toEqual({
        path,
        markers: true,
      });
      for (const marker of markers) {
        expect({ path, marker }).toEqual({
          path,
          marker: renderModelCountMarker(claim),
        });
      }
    }
  });
});

describe("model catalog counts", () => {
  const scopes: ModelCatalogScope[] = ["all", "current"];
  for (const scope of scopes) {
    it(`reconciles all model types and chat tiers in the ${scope} catalog`, () => {
      const availability = PRODUCTION_CATALOG_AVAILABILITY;
      const counts = getModelCatalogCounts(false, availability, scope);
      const chat = listModelFacts(availability).filter(
        (model) => scope === "all" || !model.isLegacy,
      );
      const media = listMediaFacts(availability).filter(
        (model) => scope === "all" || !model.isLegacy,
      );
      const { mainstream, open, uncensored } = counts.chat.tiers;
      expect(counts.chat.total).toBe(mainstream + open + uncensored);
      expect(counts.chat.total).toBe(chat.length);
      expect(counts.media.image).toBe(
        media.filter((model) => model.type === "image").length,
      );
      expect(counts.media.video).toBe(
        media.filter((model) => model.type === "video").length,
      );
      expect(counts.media.music).toBe(
        media.filter((model) => model.type === "audio").length,
      );
      expect(counts.media.textToSpeech).toBe(
        media.filter((model) => model.type === "tts").length,
      );
      expect(counts.media.speechToText).toBe(
        media.filter((model) => model.type === "stt").length,
      );
      expect(counts.media.speech).toBe(
        counts.media.textToSpeech + counts.media.speechToText,
      );
      expect(counts.media.total).toBe(media.length);
      expect(counts.total).toBe(counts.chat.total + counts.media.total);
    });
  }
});
