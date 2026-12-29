/**
 * The compact trigger a built-in skill id asks for: the variant's own value,
 * else the skill's, else null (the caller falls back to COMPACT_TRIGGER).
 *
 * The one place that reads `compactTrigger` off built-in skills. Stream setup,
 * the skill detail response and the favorite's context slider all use it, so a
 * variant can never run on one trigger and show another. The model's window
 * and route cap are applied by resolveEffectiveCompactTrigger.
 */

import { parseSkillId } from "../../chat/slugify";
import { DEFAULT_SKILLS } from "../config";

export function getBuiltInCompactTrigger(
  rawSkillId: string | null | undefined,
): number | null {
  if (!rawSkillId) {
    return null;
  }
  // Parses merged ids ("thea__hacker") and legacy aliases.
  const { skillId, variantId } = parseSkillId(rawSkillId);
  const skill = DEFAULT_SKILLS.find((candidate) => candidate.id === skillId);
  if (!skill) {
    return null;
  }
  const variant = variantId
    ? skill.variants.find((candidate) => candidate.id === variantId)
    : skill.variants.find((candidate) => candidate.isDefault);
  return variant?.compactTrigger ?? skill.compactTrigger ?? null;
}
