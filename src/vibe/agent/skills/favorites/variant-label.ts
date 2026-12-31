import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { parseSkillId } from "../../chat/slugify";
import { DEFAULT_SKILLS } from "../config";
import { scopedTranslation as skillsScopedTranslation } from "../i18n";
import { pickSkillVariant } from "../variants/pick-variant";
import { getSkillVariantLabel } from "../variants/variant-label";
import type { FavoriteCard } from "./definition";

/**
 * Resolve the localized variant label for a favorite card.
 * A favorite's custom name overrides the resolved skill variant name.
 * Returns null for non-variant favorites or unknown variants.
 */
export function getVariantLabel(
  item: FavoriteCard,
  locale: CountryLanguage,
): string | null {
  if (item.customVariantName) {
    return item.customVariantName;
  }
  if (item.variantName) {
    return item.variantName;
  }
  const { skillId: baseSkillId, variantId } = parseSkillId(item.skillId);
  if (!variantId) {
    return null;
  }
  const skill = DEFAULT_SKILLS.find((s) => s.id === baseSkillId);
  const variant = pickSkillVariant(skill?.variants, variantId);
  if (!variant) {
    return null;
  }
  return variant.variantName
    ? getSkillVariantLabel(variant, skillsScopedTranslation.scopedT(locale).t)
    : null;
}
