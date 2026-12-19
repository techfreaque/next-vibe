/**
 * Effective compact trigger for one stream.
 *
 * Cascade: favorite → skill (built-in, then the prefetched custom skill) →
 * global default, always capped at floor(contextWindow * COMPACT_TRIGGER_PERCENTAGE).
 *
 * The turn's skill id may carry a variant ("uncensored-coder__glm") or a legacy
 * alias: the built-in lookup parses it to the base skill id first, so a skill's
 * own trigger applies to every one of its variants.
 */

import { parseSkillId } from "../../../chat/slugify";
import { DEFAULT_SKILLS } from "../../../skills/config";
import type { ChatModelOption } from "../../models";
import { COMPACT_TRIGGER, getCompactTriggerCap } from "../core/constants";

export function resolveEffectiveCompactTrigger(params: {
  modelConfig: Pick<ChatModelOption, "contextWindow">;
  favorite: { compactTrigger?: number | null } | null;
  customSkill: { compactTrigger?: number | null } | null;
  skill: string | undefined;
}): number {
  const { modelConfig, favorite, customSkill, skill } = params;
  const cap = getCompactTriggerCap(modelConfig.contextWindow);

  // 1. Favorite compactTrigger
  if (
    favorite?.compactTrigger !== null &&
    favorite?.compactTrigger !== undefined
  ) {
    return Math.min(favorite.compactTrigger, cap);
  }

  // 2. Skill compactTrigger (default skills first, then the prefetched custom skill)
  if (skill) {
    const { skillId } = parseSkillId(skill);
    const defaultSkill = DEFAULT_SKILLS.find((c) => c.id === skillId);
    if (
      defaultSkill?.compactTrigger !== null &&
      defaultSkill?.compactTrigger !== undefined
    ) {
      return Math.min(defaultSkill.compactTrigger, cap);
    }
    if (
      customSkill?.compactTrigger !== null &&
      customSkill?.compactTrigger !== undefined
    ) {
      return Math.min(customSkill.compactTrigger, cap);
    }
  }

  // 3. Global constant (also capped)
  return Math.min(COMPACT_TRIGGER, cap);
}
