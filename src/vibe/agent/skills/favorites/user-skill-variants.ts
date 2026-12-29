/**
 * The variants a user actually holds for one skill.
 *
 * Single source of truth for "which variants does this user have for skill X,
 * in what order, under what name": their favorites for that skill (position
 * order, own names). A user with no favorite for the skill yet gets the
 * skill's default variants. Pure and client-safe, so every picker (new-thread
 * view, selectors) resolves the same list.
 */

import { parseSkillId } from "../../chat/slugify";
import { pickSkillVariant } from "../variants/pick-variant";
import type { FavoriteCard } from "./definition";
import { distinctFavorites } from "./identical";

export interface UserSkillVariantEntry<
  TVariant extends { id: string; isDefault?: boolean | null },
> {
  /** The favorite this entry comes from; null for a default variant. */
  favorite: FavoriteCard | null;
  /** The skill variant the entry runs (stale ids fall back to the default). */
  variant: TVariant;
  /** The user's own name for it, when they gave one. */
  customName: string | null;
}

export function resolveUserSkillVariants<
  TVariant extends { id: string; isDefault?: boolean | null },
>(params: {
  skillId: string;
  variants: readonly TVariant[];
  favorites: readonly FavoriteCard[];
}): UserSkillVariantEntry<TVariant>[] {
  const { skillId, variants, favorites } = params;
  const entries: UserSkillVariantEntry<TVariant>[] = [];
  const own = distinctFavorites(favorites)
    .filter((f) => parseSkillId(f.skillId).skillId === skillId)
    .toSorted((a, b) => a.position - b.position);
  for (const favorite of own) {
    const variant = pickSkillVariant(
      variants,
      parseSkillId(favorite.skillId).variantId,
    );
    if (variant) {
      entries.push({
        favorite,
        variant,
        customName: favorite.customVariantName ?? null,
      });
    }
  }
  if (entries.length > 0) {
    return entries;
  }
  return variants.map((variant) => ({
    favorite: null,
    variant,
    customName: null,
  }));
}
