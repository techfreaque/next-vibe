import { describe, expect, it } from "bun:test";
import type { JSONSchema7 } from "json-schema";

import {
  addFieldDescriptions,
  type FieldDescriptionMeta,
} from "./field-descriptions";

const texts: Record<string, string> = {
  "f.path.label": "Path",
  "f.path.description": "Which file to edit",
  "f.name.label": "Name",
  "f.name.description": "Name.",
  "f.box.description": "The crop box",
  "f.box.w.description": "Width in pixels",
  "f.items.label": "Items",
  "f.items.id.description": "Item id",
};
const translate = (key: string): string => texts[key] ?? key;

function schema(): JSONSchema7 {
  return {
    type: "object",
    properties: {
      path: { type: "string" },
      name: { type: "string" },
      empty: { type: "string" },
      kept: { type: "string", description: "Already set" },
      box: {
        anyOf: [
          { type: "object", properties: { w: { type: "integer" } } },
          { type: "null" },
        ],
      },
      items: {
        type: "array",
        items: { type: "object", properties: { id: { type: "string" } } },
      },
    },
  };
}

const fields: FieldDescriptionMeta = {
  children: {
    path: { label: "f.path.label", description: "f.path.description" },
    name: { label: "f.name.label", description: "f.name.description" },
    empty: { description: "f.empty.description" },
    kept: { description: "f.path.description" },
    box: {
      description: "f.box.description",
      children: { w: { description: "f.box.w.description" } },
    },
    items: {
      label: "f.items.label",
      child: { children: { id: { description: "f.items.id.description" } } },
    },
  },
};

describe("addFieldDescriptions", () => {
  it("sets translated descriptions, nested and in array items", () => {
    const result = addFieldDescriptions(schema(), fields, translate);
    const props = result.properties ?? {};
    expect(props["path"]).toMatchObject({ description: "Which file to edit" });
    expect(props["box"]).toMatchObject({
      description: "The crop box",
      anyOf: [
        { properties: { w: { description: "Width in pixels" } } },
        { type: "null" },
      ],
    });
    expect(props["items"]).toMatchObject({
      items: { properties: { id: { description: "Item id" } } },
    });
  });

  it("leaves out descriptions that repeat the label or are untranslated, keeps existing ones", () => {
    const props = addFieldDescriptions(schema(), fields, translate).properties ?? {};
    expect(props["name"]).toEqual({ type: "string" });
    expect(props["empty"]).toEqual({ type: "string" });
    expect(props["kept"]).toEqual({ type: "string", description: "Already set" });
  });
});
