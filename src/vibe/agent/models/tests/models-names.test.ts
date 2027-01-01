import { describe, expect, test } from "bun:test";

import {
  allModelDefinitions,
  CHAT_MODEL_PAGE_ALIASES,
  findModelDefinition,
} from "../all-models";

/** A person can still pick every definition that is not switched off. */
const aliases = new Set(
  [...CHAT_MODEL_PAGE_ALIASES.keys()].map((id) => findModelDefinition(id)),
);
const pickable = allModelDefinitions.filter(
  (def) =>
    (def.enabled !== false || def.enabledWithoutPrice === true) &&
    !aliases.has(def),
);

describe("model names", () => {
  test("no two models that can be picked share a name", () => {
    const names = pickable.map((def) => def.name);
    expect(names.filter((name, i) => names.indexOf(name) !== i)).toEqual([]);
  });

  test("no name carries a build date", () => {
    // 1214, 2407 or 20251101. Versions and sizes have fewer digits in a row.
    expect(
      allModelDefinitions
        .map((def) => def.name)
        .filter((name) => /(?<![\w.-])(\d{4}|\d{8})(?![\w.-])/.test(name)),
    ).toEqual([]);
  });
});
