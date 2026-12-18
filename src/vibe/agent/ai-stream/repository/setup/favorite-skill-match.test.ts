import { describe, expect, it } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { buildFavoriteConfig } from "../../../skills/favorites/repository";
import { dropFavoriteForOtherSkill } from "./favorite-skill-match";

const logger = createEndpointLogger(false, defaultLocale);
const coderFavorite = buildFavoriteConfig({
  id: "00000000-0000-4000-8000-0000000000c1",
  skillId: "uncensored-coder",
  variantId: "deepseek",
});

describe("dropFavoriteForOtherSkill (T-146)", () => {
  it("drops a stored favorite of the skill the thread started with after a switch", () => {
    expect(
      dropFavoriteForOtherSkill({
        favorite: coderFavorite,
        turnSkill: "researcher__fast",
        favoriteIdOverride: undefined,
        logger,
      }),
    ).toBeNull();
  });

  it("keeps the favorite for a turn of its own skill, any variant", () => {
    expect(
      dropFavoriteForOtherSkill({
        favorite: coderFavorite,
        turnSkill: "uncensored-coder__deepseek",
        favoriteIdOverride: undefined,
        logger,
      }),
    ).toBe(coderFavorite);
  });

  it("keeps an explicit headless favorite override as is", () => {
    expect(
      dropFavoriteForOtherSkill({
        favorite: coderFavorite,
        turnSkill: "researcher",
        favoriteIdOverride: coderFavorite.id,
        logger,
      }),
    ).toBe(coderFavorite);
  });

  it("keeps the favorite when the turn names no skill", () => {
    expect(
      dropFavoriteForOtherSkill({
        favorite: coderFavorite,
        turnSkill: undefined,
        favoriteIdOverride: undefined,
        logger,
      }),
    ).toBe(coderFavorite);
  });
});
