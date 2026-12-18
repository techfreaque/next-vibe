import type { EndpointLogger } from "next-vibe/logger/types";

import { parseSkillId } from "../../../chat/slugify";
import type { FavoriteConfig } from "../../../skills/favorites/db";

/**
 * The turn's skill is the composer's current selection (`data.skill`). The
 * favorite comes from the stored activeFavoriteId (or the client's local
 * copy), which can still point at the skill the thread started with: the
 * settings write after a switch is fire-and-forget. The tool cascade lets a
 * favorite win over the request skill, so a stale favorite kept the first
 * skill's whitelist while the prompt already followed the new skill (T-146:
 * switched coder -> researcher, contact-form still refused). A favorite only
 * applies to a turn of its own skill. Explicit headless favorite overrides
 * keep their own resolution.
 */
export function dropFavoriteForOtherSkill(params: {
  favorite: FavoriteConfig | null;
  turnSkill: string | null | undefined;
  favoriteIdOverride: string | undefined;
  logger: EndpointLogger;
}): FavoriteConfig | null {
  const { favorite, turnSkill, favoriteIdOverride, logger } = params;
  if (!favorite || !turnSkill || favoriteIdOverride) {
    return favorite;
  }
  const turnBase = parseSkillId(turnSkill).skillId;
  const favoriteBase = parseSkillId(favorite.skillId).skillId;
  if (turnBase === favoriteBase) {
    return favorite;
  }
  logger.debug("[Setup] Active favorite belongs to another skill - ignored", {
    favoriteId: favorite.id,
    favoriteSkill: favoriteBase,
    turnSkill: turnBase,
  });
  return null;
}
