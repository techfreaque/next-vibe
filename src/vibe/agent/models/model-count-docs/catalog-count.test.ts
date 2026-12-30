import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { listModelFacts } from "next-vibe/agent/models/public-catalog/model-facts";
import { listMediaFacts } from "next-vibe/agent/models/public-catalog/model-media-facts";
import { getProjectRoot } from "@/env/paths";

import {
  getTtsEngineId,
  ttsModelDefinitions,
  TtsModelId,
} from "../../media/text-to-speech/models";
import {
  allModelDefinitions,
  getModelCatalogCounts,
  getPublicChatModelCount,
  type ModelCatalogScope,
} from "../all-models";
import { formatModelCountClaim } from "./model-count-claim";
import type { ModelDefinition } from "../models";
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
  it("uses the full public catalog for product copy even where admin routes exist", () => {
    const availability = {
      ...PRODUCTION_CATALOG_AVAILABILITY,
      claudeCode: true,
    };
    const catalog = getModelCatalogCounts(false, availability, "all");
    const adminCatalog = getModelCatalogCounts(true, availability, "all");

    expect(adminCatalog.chat.total).toBeGreaterThan(catalog.chat.total);
    expect(getPublicChatModelCount(availability)).toBe(catalog.chat.total);
  });


  it("counts voices, performance presets and route aliases under the same engine", () => {
    const engine = (id: TtsModelId): string | undefined =>
      getTtsEngineId(ttsModelDefinitions[id]);
    expect(engine(TtsModelId.GEMINI_ZEPHYR)).toBe(
      "google/gemini-3.8-flash-lite-tts",
    );
    expect(engine(TtsModelId.GEMINI_PUCK)).toBe(
      engine(TtsModelId.GEMINI_ZEPHYR),
    );
    expect(engine(TtsModelId.VOXTRAL_PAUL_SAD)).toBe(
      engine(TtsModelId.VOXTRAL_PAUL),
    );
    expect(engine(TtsModelId.KOKORO_AOEDE)).toBe(
      engine(TtsModelId.KOKORO_BELLA),
    );
    expect(engine(TtsModelId.OPENAI_NOVA)).toBe(
      engine(TtsModelId.OPENAI_ALLOY),
    );
    expect(engine(TtsModelId.OPENAI_MINI_ALLOY)).not.toBe(
      engine(TtsModelId.OPENAI_ALLOY),
    );
    expect(engine(TtsModelId.ELEVENLABS_RACHEL)).not.toBe(
      engine(TtsModelId.ELEVENLABS_RACHEL_TURBO),
    );
  });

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
      const definitions = new Map<string, ModelDefinition>(
        allModelDefinitions.flatMap((definition) =>
          definition.providers.map(({ id }) => [id, definition] as const),
        ),
      );
      const distinct = (type: (typeof media)[number]["type"]): number =>
        new Set(
          media
            .filter((model) => model.type === type)
            .map(({ modelId }) => {
              const definition = definitions.get(modelId);
              expect(definition).toBeDefined();
              return (
                (type === "tts" && definition
                  ? getTtsEngineId(definition)
                  : undefined) ??
                definition?.catalogModelId ??
                modelId
              );
            }),
        ).size;
      expect(counts.media.image).toBe(distinct("image"));
      expect(counts.media.video).toBe(distinct("video"));
      expect(counts.media.music).toBe(distinct("audio"));
      expect(counts.media.textToSpeech).toBe(distinct("tts"));
      expect(counts.media.speechToText).toBe(distinct("stt"));
      expect(counts.media.speech).toBe(
        counts.media.textToSpeech + counts.media.speechToText,
      );
      expect(counts.media.total).toBe(
        counts.media.image +
          counts.media.video +
          counts.media.music +
          counts.media.speech,
      );
      expect(counts.media.textToSpeech).toBeLessThan(
        media.filter((model) => model.type === "tts").length,
      );
      expect(counts.total).toBe(counts.chat.total + counts.media.total);
    });
  }
});
