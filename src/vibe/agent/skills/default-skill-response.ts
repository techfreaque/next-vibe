/**
 * Pure client- and server-safe builder for built-in default skill responses.
 * Shared by SkillsRepository.getSkillById (server) and useSkill (client) so
 * switching between built-in skills or variants (e.g. thea__brilliant <->
 * thea__uncensored) resolves synchronously from DEFAULT_SKILLS without
 * firing redundant HTTP requests or aborting in-flight streams.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { parseSkillId } from "../chat/slugify";
import type { SkillGetResponseOutput } from "./[id]/definition";
import { getBuiltInCompactTrigger } from "./compact-trigger";
import { DEFAULT_SKILLS, NO_SKILL, type SkillVariant } from "./config";
import { NO_SKILL_ID } from "./constants";
import { SkillOwnershipType } from "./enum";
import { scopedTranslation } from "./i18n";

export function buildDefaultSkillGetResponse(
  rawSkillId: string | undefined,
  locale: CountryLanguage,
): SkillGetResponseOutput | null {
  if (!rawSkillId) {
    return null;
  }
  const { skillId } = parseSkillId(rawSkillId);
  const { t } = scopedTranslation.scopedT(locale);

  const defaultSkill = DEFAULT_SKILLS.find((p) => p.id === skillId);
  if (defaultSkill) {
    return {
      internalId: null,
      icon: defaultSkill.icon,
      name: t(defaultSkill.name),
      tagline: t(defaultSkill.tagline),
      description: t(defaultSkill.description),
      category: defaultSkill.category,
      isPublic: false,
      systemPrompt: defaultSkill.systemPrompt,
      skillOwnership: SkillOwnershipType.SYSTEM,
      compactTrigger: getBuiltInCompactTrigger(rawSkillId),
      availableTools: defaultSkill.availableTools
        ? defaultSkill.availableTools.map((tool) => ({
            toolId: tool.toolId,
            requiresConfirmation: tool.requiresConfirmation ?? false,
          }))
        : null,
      pinnedTools: defaultSkill.pinnedTools
        ? defaultSkill.pinnedTools.map((tool) => ({
            toolId: tool.toolId,
            requiresConfirmation: tool.requiresConfirmation ?? false,
          }))
        : null,
      toolGuardrails: defaultSkill.toolGuardrails ?? null,
      variants: defaultSkill.variants.map((v) => ({
        id: v.id,
        displayName: t(v.variantName),
        description: v.description ? t(v.description) : undefined,
        strength: v.strength ? t(v.strength) : undefined,
        weakness: v.weakness ? t(v.weakness) : undefined,
        modelSelection: v.modelSelection,
        isDefault: v.isDefault,
        voiceModelSelection: v.voiceModelSelection,
        sttModelSelection: v.sttModelSelection,
        imageVisionModelSelection: v.imageVisionModelSelection,
        videoVisionModelSelection: v.videoVisionModelSelection,
        audioVisionModelSelection: v.audioVisionModelSelection,
        imageGenModelSelection: v.imageGenModelSelection,
        musicGenModelSelection: v.musicGenModelSelection,
        videoGenModelSelection: v.videoGenModelSelection,
      })),
      longContent: null,
      favoritesCount: 0,
      creatorProfile: null,
      importedFrom: null,
      voteCount: null,
      userVote: null,
    };
  }

  if (skillId === NO_SKILL_ID) {
    const noSkillVariants: readonly SkillVariant[] = NO_SKILL.variants;
    return {
      internalId: null,
      icon: null,
      name: null,
      tagline: null,
      description: null,
      category: NO_SKILL.category,
      isPublic: false,
      systemPrompt: null,
      skillOwnership: SkillOwnershipType.SYSTEM,
      compactTrigger: null,
      availableTools: null,
      pinnedTools: null,
      toolGuardrails: null,
      variants: noSkillVariants.map((v) => ({
        id: v.id,
        modelSelection: v.modelSelection,
        isDefault: v.isDefault,
        voiceModelSelection: v.voiceModelSelection,
        sttModelSelection: v.sttModelSelection,
        imageVisionModelSelection: v.imageVisionModelSelection,
        videoVisionModelSelection: v.videoVisionModelSelection,
        audioVisionModelSelection: v.audioVisionModelSelection,
        imageGenModelSelection: v.imageGenModelSelection,
        musicGenModelSelection: v.musicGenModelSelection,
        videoGenModelSelection: v.videoGenModelSelection,
      })),
      longContent: null,
      favoritesCount: 0,
      creatorProfile: null,
      importedFrom: null,
      voteCount: null,
      userVote: null,
    };
  }

  return null;
}
