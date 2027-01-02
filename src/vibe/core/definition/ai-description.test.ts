import { describe, expect, it } from "bun:test";

import { endpointsMeta as german } from "@/generated/endpoints/meta/de";
import { endpointsMeta as english } from "@/generated/endpoints/meta/en";

import {
  serializeMeta,
  serializeMetaMinimal,
} from "../../help-tool/repository/serialize";
import { aiDescriptionOf } from "./ai-description";

/** Sentences that only tell a model how to call a tool or show its result. */
const WRITTEN_FOR_MODELS =
  /character for character|as a markdown link|never (?:type|rebuild)|\bPass \w+(?: and \w+)?:/;

/** Form pages print the description as their intro up to this length. */
const INTRO_LENGTH = 160;

describe("the two texts of a tool", () => {
  const withOwnText = english.filter(({ aiDescription }) => aiDescription);

  it("keep instructions for models out of the text for people", () => {
    expect(
      english
        .filter(({ description }) => WRITTEN_FOR_MODELS.test(description))
        .map(({ toolName }) => toolName),
    ).toEqual([]);
  });

  it("leave a short intro for people in every tool that has both", () => {
    expect(withOwnText.length).toBeGreaterThan(0);
    for (const catalog of [english, german]) {
      expect(
        catalog
          .filter(
            ({ aiDescription, description }) =>
              aiDescription && description.length > INTRO_LENGTH,
          )
          .map(({ toolName }) => toolName),
      ).toEqual([]);
    }
  });

  it("reach models on compact platforms and people elsewhere", () => {
    const [tool] = withOwnText;
    expect(tool).toBeDefined();
    if (!tool) {
      return;
    }
    for (const serialize of [
      serializeMeta(tool, undefined, true, undefined, true),
      serializeMetaMinimal(tool, undefined, true),
    ]) {
      expect(serialize.description).toBe(aiDescriptionOf(tool));
      expect(serialize.aiDescription).toBeUndefined();
    }
    const listed = serializeMeta(tool);
    expect(listed.description).toBe(tool.description);
    expect(listed.aiDescription).toBeUndefined();
    expect(serializeMeta(tool, undefined, true).aiDescription).toBe(
      tool.aiDescription,
    );
  });

  it("are one text when the tool has no own text for models", () => {
    expect(aiDescriptionOf({ description: "a" })).toBe("a");
    expect(aiDescriptionOf({ description: "a", aiDescription: "b" })).toBe("b");
  });
});
