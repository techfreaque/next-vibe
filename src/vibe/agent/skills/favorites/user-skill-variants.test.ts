import { describe, expect, it } from "bun:test";

import type { FavoriteCard } from "./definition";
import { resolveUserSkillVariants } from "./user-skill-variants";

const variants = [
  { id: "a", isDefault: true },
  { id: "b", isDefault: false },
  { id: "c", isDefault: false },
];

function fav(
  id: string,
  skillId: string,
  position: number,
  customVariantName: string | null = null,
): FavoriteCard {
  // oxlint-disable-next-line no-unsafe-type-assertion -- test fixture
  return { id, skillId, position, customVariantName } as FavoriteCard;
}

describe("resolveUserSkillVariants", () => {
  it("falls back to the default variants without favorites (guest)", () => {
    const res = resolveUserSkillVariants({
      skillId: "thea",
      variants,
      favorites: [],
    });
    expect(res.map((e) => e.variant.id)).toEqual(["a", "b", "c"]);
    expect(res.every((e) => e.favorite === null)).toBe(true);
  });

  it("falls back when favorites exist only for other skills", () => {
    const res = resolveUserSkillVariants({
      skillId: "thea",
      variants,
      favorites: [fav("1", "hermes__a", 0)],
    });
    expect(res).toHaveLength(3);
  });

  it("uses exactly the user's variants, order and names", () => {
    const res = resolveUserSkillVariants({
      skillId: "thea",
      variants,
      favorites: [
        fav("2", "thea__c", 5, "Mine"),
        fav("1", "thea__b", 1),
        fav("9", "hermes__a", 0),
      ],
    });
    expect(res.map((e) => e.favorite?.id)).toEqual(["1", "2"]);
    expect(res.map((e) => e.variant.id)).toEqual(["b", "c"]);
    expect(res[1]?.customName).toBe("Mine");
  });

  it("maps a stale or missing variant id to the default variant", () => {
    const res = resolveUserSkillVariants({
      skillId: "thea",
      variants,
      favorites: [fav("1", "thea__gone", 0), fav("2", "thea", 1)],
    });
    expect(res.map((e) => e.variant.id)).toEqual(["a", "a"]);
  });
});
