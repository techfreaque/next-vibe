/** Custom skill content carried by cursor sync. Publication is instance-local. */

import { iconSchema } from "next-vibe/core/definition/common.schema";
import { z } from "zod";

import { chatModelSelectionSchema } from "../../ai-stream/models";
import {
  audioVisionModelSelectionSchema,
  imageVisionModelSelectionSchema,
  videoVisionModelSelectionSchema,
} from "../../ai-stream/vision-models";
import { imageGenModelSelectionSchema } from "../../media/image-generation/models";
import { musicGenModelSelectionSchema } from "../../media/music-generation/models";
import { sttModelSelectionSchema } from "../../media/speech-to-text/models";
import { voiceModelSelectionSchema } from "../../media/text-to-speech/models";
import { videoGenModelSelectionSchema } from "../../media/video-generation/models";
import { SkillCategory, SkillOwnershipType, SkillType } from "../enum";

const toolRefSchema = z.object({
  toolId: z.string(),
  requiresConfirmation: z.boolean(),
});

/**
 * One skill variant, serialized for cross-instance events. Mirrors the
 * `skillVariantSchema` in `./db` (client-safe — only model selection schemas)
 * but kept inline here so this module stays free of any db/drizzle import.
 */
const skillVariantSchema = z.object({
  id: z
    .string()
    .regex(
      /^[a-z0-9-]+$/,
      "Variant ID must be a slug (lowercase letters, numbers, hyphens only)",
    ),
  displayName: z.string().max(50).optional(),
  description: z.string().max(200).optional(),
  strength: z.string().max(120).optional(),
  weakness: z.string().max(120).optional(),
  modelSelection: chatModelSelectionSchema,
  imageGenModelSelection: imageGenModelSelectionSchema.nullable().optional(),
  musicGenModelSelection: musicGenModelSelectionSchema.nullable().optional(),
  videoGenModelSelection: videoGenModelSelectionSchema.nullable().optional(),
  voiceModelSelection: voiceModelSelectionSchema.nullable().optional(),
  sttModelSelection: sttModelSelectionSchema.nullable().optional(),
  imageVisionModelSelection: imageVisionModelSelectionSchema
    .nullable()
    .optional(),
  videoVisionModelSelection: videoVisionModelSelectionSchema
    .nullable()
    .optional(),
  audioVisionModelSelection: audioVisionModelSelectionSchema
    .nullable()
    .optional(),
  isDefault: z.boolean().optional(),
});

/** One custom-skill row, serialized for cross-instance events. */
export const syncedSkillSchema = z.object({
  id: z.string().uuid(),
  slug: z.string(),
  name: z.string(),
  description: z.string(),
  tagline: z.string(),
  icon: iconSchema,
  systemPrompt: z.string().nullable(),
  category: z.enum([
    SkillCategory.COMPANION,
    SkillCategory.ASSISTANT,
    SkillCategory.CODING,
    SkillCategory.CREATIVE,
    SkillCategory.WRITING,
    SkillCategory.ANALYSIS,
    SkillCategory.ROLEPLAY,
    SkillCategory.EDUCATION,
    SkillCategory.CONTROVERSIAL,
    SkillCategory.BACKGROUND,
  ]),
  ownershipType: z.enum([
    SkillOwnershipType.SYSTEM,
    SkillOwnershipType.USER,
    SkillOwnershipType.PUBLIC,
  ]),
  // Model selections
  voiceModelSelection: voiceModelSelectionSchema.nullable().optional(),
  sttModelSelection: sttModelSelectionSchema.nullable().optional(),
  imageVisionModelSelection: imageVisionModelSelectionSchema
    .nullable()
    .optional(),
  videoVisionModelSelection: videoVisionModelSelectionSchema
    .nullable()
    .optional(),
  audioVisionModelSelection: audioVisionModelSelectionSchema
    .nullable()
    .optional(),
  imageGenModelSelection: imageGenModelSelectionSchema.nullable().optional(),
  musicGenModelSelection: musicGenModelSelectionSchema.nullable().optional(),
  videoGenModelId: z.string().nullable().optional(),
  // Variants
  variants: z.array(skillVariantSchema).nullable().optional(),
  // Behavior
  compactTrigger: z.number().int().nullable().optional(),
  memoryLimit: z.number().int().nullable().optional(),
  availableTools: z.array(toolRefSchema).nullable().optional(),
  pinnedTools: z.array(toolRefSchema).nullable().optional(),
  deniedTools: z.array(toolRefSchema).nullable().optional(),
  skillType: z
    .enum([SkillType.PERSONA, SkillType.SPECIALIST, SkillType.TOOL_BUNDLE])
    .nullable()
    .optional(),
  companionPrompt: z.string().nullable().optional(),
  longContent: z.string().nullable().optional(),
  // Timestamps
  updatedAt: z.string(),
  isDeleted: z.boolean().optional(),
});

export type SyncedSkill = z.infer<typeof syncedSkillSchema>;
