import { describe, expect, it } from "bun:test";

import { endpointsMeta as german } from "@/generated/endpoints/meta/de";
import { endpointsMeta as english } from "@/generated/endpoints/meta/en";

import {
  endpointMetaText,
  translateEndpointsMeta,
} from "./endpoints-meta-translation";

describe("translated endpoint catalogs", () => {
  it("store only the texts that differ and give back the whole entry", () => {
    const [source] = english;
    expect(source).toBeDefined();
    if (!source) {
      return;
    }
    const translated = { ...source, title: "Titel", tags: ["Eins", "Zwei"] };
    const text = endpointMetaText(translated, source);

    expect(text).toEqual({ title: "Titel", tags: ["Eins", "Zwei"] });
    expect(endpointMetaText(source, source)).toEqual({});
    expect(
      translateEndpointsMeta([source], { [source.toolName]: text }),
    ).toEqual([translated]);
  });

  it("share everything but the texts with the English catalog", () => {
    expect(german.map(({ toolName }) => toolName)).toEqual(
      english.map(({ toolName }) => toolName),
    );
    expect(
      german.every((entry, index) => entry.path === english[index]?.path),
    ).toBe(true);
    expect(
      german.filter((entry, index) => entry.title !== english[index]?.title)
        .length,
    ).toBeGreaterThan(english.length / 2);
  });

  it("have one name per tool, which is how their texts are found", () => {
    expect(new Set(english.map(({ toolName }) => toolName)).size).toBe(
      english.length,
    );
  });
});
