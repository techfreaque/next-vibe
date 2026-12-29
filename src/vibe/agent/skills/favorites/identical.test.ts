import { describe, expect, it } from "bun:test";

import { ModelSelectionType } from "../enum";
import type { FavoriteCard } from "./definition";
import {
  distinctFavorites,
  favoriteSettingsKey,
  markIdenticalFavorites,
  withIdenticalFavorites,
} from "./identical";

function card(id: string, active = false): FavoriteCard {
  // oxlint-disable-next-line no-unsafe-type-assertion -- test fixture
  return { id, activeBadge: active ? "active" : null } as FavoriteCard;
}

describe("identical favorites", () => {
  it("compares settings, not the order of stored keys or missing fields", () => {
    const base = { skillId: "thea", variantId: "uncensored" };
    expect(favoriteSettingsKey({ ...base, modelSelection: null })).toBe(
      favoriteSettingsKey(base),
    );
    expect(
      favoriteSettingsKey({
        ...base,
        pinnedTools: [{ toolId: "a", requiresConfirmation: true }],
      }),
    ).toBe(
      favoriteSettingsKey({
        ...base,
        pinnedTools: [{ requiresConfirmation: true, toolId: "a" }],
      }),
    );
    for (const change of [
      { variantId: "cheap" },
      { customVariantName: "Mine" },
      { promptAppend: "Short answers." },
      { modelSelection: { selectionType: ModelSelectionType.FILTERS } },
    ]) {
      expect(favoriteSettingsKey({ ...base, ...change })).not.toBe(
        favoriteSettingsKey(base),
      );
    }
  });

  it("shows identical entries once, the active one first, and removes them together", () => {
    const uncensored = { skillId: "thea", variantId: "uncensored" };
    const marked = markIdenticalFavorites([
      { card: card("u1"), settings: uncensored },
      { card: card("smart"), settings: { skillId: "thea" } },
      { card: card("u2", true), settings: uncensored },
      { card: card("u3"), settings: uncensored },
    ]);
    expect(marked.map((favorite) => favorite.identicalTo)).toEqual([
      undefined,
      undefined,
      "u1",
      "u1",
    ]);
    expect(distinctFavorites(marked).map(({ id }) => id)).toEqual([
      "u2",
      "smart",
    ]);
    expect(withIdenticalFavorites(["u2"], marked).toSorted()).toEqual([
      "u1",
      "u2",
      "u3",
    ]);
    expect(withIdenticalFavorites(["smart"], marked)).toEqual(["smart"]);
  });
});
