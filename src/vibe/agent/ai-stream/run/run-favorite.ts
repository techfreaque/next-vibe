import "server-only";

/** The favorite a headless run works with, before its model is resolved. */
import { and, eq, isNull } from "drizzle-orm";
import { db } from "next-vibe/database";

import { isSkillVariantId, isUuid, parseSkillId } from "../../chat/slugify";
import {
  chatFavorites,
  FAVORITE_CONFIG_COLUMNS,
  type FavoriteConfig,
} from "../../skills/favorites/db";

export async function resolveRunFavorite({
  favoriteId,
  skill,
  userId,
}: {
  favoriteId: string | undefined;
  skill: string | null | undefined;
  userId: string | undefined;
}): Promise<{
  favoriteId: string | undefined;
  config: FavoriteConfig | null;
}> {
  if (!favoriteId || !userId) {
    return { favoriteId, config: null };
  }
  const { skillId, variantId } = parseSkillId(favoriteId);
  const [invoking] = await db
    .select({ subAgentFavoriteId: chatFavorites.subAgentFavoriteId })
    .from(chatFavorites)
    .where(
      and(
        isUuid(favoriteId)
          ? eq(chatFavorites.id, favoriteId)
          : isSkillVariantId(favoriteId)
            ? and(
                eq(chatFavorites.skillId, skillId),
                variantId === null
                  ? isNull(chatFavorites.variantId)
                  : eq(chatFavorites.variantId, variantId),
              )
            : eq(chatFavorites.slug, favoriteId),
        eq(chatFavorites.userId, userId),
      ),
    )
    .limit(1);
  if (!invoking) {
    // Legacy pulse rows stored the same skill slug in both fields. Prefer an
    // owned favorite when one exists, otherwise use the skill.
    return {
      favoriteId: skill === favoriteId ? undefined : favoriteId,
      config: null,
    };
  }
  if (!invoking.subAgentFavoriteId) {
    return { favoriteId, config: null };
  }
  const [config] = await db
    .select(FAVORITE_CONFIG_COLUMNS)
    .from(chatFavorites)
    .where(
      and(
        eq(chatFavorites.id, invoking.subAgentFavoriteId),
        eq(chatFavorites.userId, userId),
      ),
    )
    .limit(1);
  return { favoriteId: invoking.subAgentFavoriteId, config: config ?? null };
}
