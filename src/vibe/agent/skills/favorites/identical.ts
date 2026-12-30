/**
 * Saved entries that say the same: same skill and mode, same name, models and
 * settings. A second one adds nothing, so saving it again keeps the first, and
 * lists show the ones that already exist once.
 */

import type { FavoriteConfig } from "./db";
import type { FavoriteCard } from "./definition";

/** Everything a person can set on an entry. Position and use count are not. */
type FavoriteSettings = Partial<Omit<FavoriteConfig, "id" | "skillId">> & {
  skillId: string;
  customVariantName?: string | null;
  customIcon?: string | null;
  subAgentFavoriteId?: string | null;
};

/** Equal for two entries exactly when their settings are. */
export function favoriteSettingsKey(settings: FavoriteSettings): string {
  return JSON.stringify(
    [
      settings.skillId,
      settings.variantId,
      settings.customVariantName,
      settings.customIcon,
      settings.modelSelection,
      settings.voiceModelSelection,
      settings.sttModelSelection,
      settings.imageVisionModelSelection,
      settings.videoVisionModelSelection,
      settings.audioVisionModelSelection,
      settings.imageGenModelSelection,
      settings.musicGenModelSelection,
      settings.videoGenModelSelection,
      settings.availableTools,
      settings.pinnedTools,
      settings.deniedTools,
      settings.compactTrigger,
      settings.memoryLimit,
      settings.memoryEnabled ?? true,
      settings.promptAppend,
      settings.subAgentFavoriteId,
    ].map((value) => value ?? null),
    // The database returns object keys in its own order.
    (...[, value]) =>
      value !== null && typeof value === "object" && !Array.isArray(value)
        ? Object.fromEntries(
            Object.entries(value).toSorted(([a], [b]) => (a < b ? -1 : 1)),
          )
        : value,
  );
}

/** Points every later identical card at the first one, in the given order. */
export function markIdenticalFavorites(
  entries: readonly { card: FavoriteCard; settings: FavoriteSettings }[],
): FavoriteCard[] {
  const firstIds = new Map<string, string>();
  return entries.map(({ card, settings }) => {
    const key = favoriteSettingsKey(settings);
    const firstId = firstIds.get(key);
    if (firstId === undefined) {
      firstIds.set(key, card.id);
      return card;
    }
    return { ...card, identicalTo: firstId };
  });
}

function keyOf(favorite: FavoriteCard): string {
  return favorite.identicalTo ?? favorite.id;
}

/** Identical entries once, at the place of the first: the active one if any. */
export function distinctFavorites(
  favorites: readonly FavoriteCard[],
): FavoriteCard[] {
  const shown = new Map<string, FavoriteCard>();
  for (const favorite of favorites) {
    const key = keyOf(favorite);
    const current = shown.get(key);
    if (!current || (favorite.activeBadge && !current.activeBadge)) {
      shown.set(key, favorite);
    }
  }
  return [...shown.values()];
}

/** The given entries with all their identical ones, so none comes back. */
export function withIdenticalFavorites(
  ids: readonly string[],
  favorites: readonly FavoriteCard[],
): string[] {
  const wanted = new Set(ids);
  const keys = new Set(
    favorites.filter((favorite) => wanted.has(favorite.id)).map(keyOf),
  );
  return [
    ...new Set([
      ...ids,
      ...favorites
        .filter((favorite) => keys.has(keyOf(favorite)))
        .map((favorite) => favorite.id),
    ]),
  ];
}
