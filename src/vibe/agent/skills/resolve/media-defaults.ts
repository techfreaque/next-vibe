import type { CustomSkill, SkillVariantData } from "../db";
import { ModelSelectionType } from "../enum";

type StoredMediaDefaults = Pick<
  CustomSkill,
  | "imageGenModelSelection"
  | "musicGenModelSelection"
  | "videoGenModelId"
  | "voiceModelSelection"
  | "sttModelSelection"
>;

/** Rows created before named variants stored their media defaults in columns. */
export function getStoredSkillMediaDefaults(
  row: StoredMediaDefaults,
): Pick<
  SkillVariantData,
  | "imageGenModelSelection"
  | "musicGenModelSelection"
  | "videoGenModelSelection"
  | "voiceModelSelection"
  | "sttModelSelection"
> {
  return {
    imageGenModelSelection: row.imageGenModelSelection ?? undefined,
    musicGenModelSelection: row.musicGenModelSelection ?? undefined,
    videoGenModelSelection: row.videoGenModelId
      ? {
          selectionType: ModelSelectionType.MANUAL,
          manualModelId: row.videoGenModelId,
        }
      : undefined,
    voiceModelSelection: row.voiceModelSelection ?? undefined,
    sttModelSelection: row.sttModelSelection ?? undefined,
  };
}
