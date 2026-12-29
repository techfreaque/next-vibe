import { describe, expect, test } from "bun:test";

import { chatModelOptions } from "../../ai-stream/models";
import { imageGenModelOptions } from "../../media/image-generation/models";
import { ModelSortDirection, ModelSortField } from "../../skills/enum";
import { ttsModelOptions } from "../../media/text-to-speech/models";
import {
  MODEL_KIND_PROFILES,
  MODEL_KINDS,
  modelFactsFor,
  modelKindFromRoles,
  sortForKind,
} from "./model-kind";

describe("modelKindFromRoles", () => {
  test("maps every profile role back to its kind, no roles = chat", () => {
    for (const kind of MODEL_KINDS) {
      expect(modelKindFromRoles([MODEL_KIND_PROFILES[kind].role])).toBe(kind);
    }
    expect(modelKindFromRoles(undefined)).toBe("chat");
  });
});

describe("sortForKind", () => {
  const skillSort = {
    sortBy: ModelSortField.CONTENT,
    sortDirection: ModelSortDirection.DESC,
    sortBy2: ModelSortField.INTELLIGENCE,
    sortDirection2: ModelSortDirection.DESC,
  };

  test("chat keeps the full order", () => {
    expect(sortForKind(skillSort, MODEL_KIND_PROFILES.chat)).toEqual(
      skillSort,
    );
  });

  test("voices drop filter level and intelligence", () => {
    expect(sortForKind(skillSort, MODEL_KIND_PROFILES.tts).sortBy).toBe(
      undefined,
    );
  });

  test("image models keep filter level, drop intelligence", () => {
    const sort = sortForKind(skillSort, MODEL_KIND_PROFILES.imageGen);
    expect(sort.sortBy).toBe(ModelSortField.CONTENT);
    expect(sort.sortBy2).toBe(undefined);
  });

  test("a dropped primary promotes an allowed secondary", () => {
    const sort = sortForKind(
      {
        sortBy: ModelSortField.INTELLIGENCE,
        sortDirection: ModelSortDirection.DESC,
        sortBy2: ModelSortField.PRICE,
        sortDirection2: ModelSortDirection.ASC,
      },
      MODEL_KIND_PROFILES.stt,
    );
    expect(sort.sortBy).toBe(ModelSortField.PRICE);
    expect(sort.sortDirection).toBe(ModelSortDirection.ASC);
  });
});

describe("modelFactsFor", () => {
  test("chat rows report the catalog limitations for every model that has them", () => {
    const modelsWithWeaknesses = chatModelOptions.filter(
      (model) => model.weaknesses?.length,
    );
    expect(modelsWithWeaknesses.length).toBeGreaterThan(1);
    for (const model of modelsWithWeaknesses) {
      expect(modelFactsFor(model, "chat")).toContainEqual({
        key: "weakerAt",
        tasks: model.weaknesses ?? [],
      });
    }
  });

  test("voices show gender and language", () => {
    const voice = ttsModelOptions.find(
      (option) => option.voiceMeta?.gender && option.voiceMeta.language,
    );
    if (!voice) {
      expect.unreachable("A voice with gender and language is needed");
    }
    const keys = modelFactsFor(voice, "tts").map((fact) => fact.key);
    expect(keys).toContain("voiceGender");
    expect(keys).toContain("voiceLanguage");
  });

  test("image models that take an image say they edit images", () => {
    const editor = imageGenModelOptions.find((option) =>
      option.inputs.includes("image"),
    );
    if (!editor) {
      expect.unreachable("An image model with image input is needed");
    }
    expect(modelFactsFor(editor, "imageGen")).toEqual([
      { key: "editsImages" },
    ]);
  });

  test("chat facts never leak into voice rows", () => {
    const voice = ttsModelOptions[0];
    if (!voice) {
      expect.unreachable("A voice is needed");
    }
    expect(
      modelFactsFor(voice, "tts").some((fact) => fact.key === "context"),
    ).toBe(false);
  });
});
