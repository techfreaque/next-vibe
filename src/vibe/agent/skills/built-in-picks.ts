import { chatModelDefinitions } from "../ai-stream/models";
import { imageGenModelDefinitions } from "../media/image-generation/models";
import { musicGenModelDefinitions } from "../media/music-generation/models";
import { sttModelDefinitions } from "../media/speech-to-text/models";
import { ttsModelDefinitions } from "../media/text-to-speech/models";
import { videoGenModelDefinitions } from "../media/video-generation/models";
import { registerSystemPick } from "../models/access/system-picks";
import type { Skill } from "./config";

/**
 * Lets built-in skills run on the installation's default model where the
 * model they ship with is not set up or not approved for everybody.
 */
export function registerBuiltInSkillPicks(skills: readonly Skill[]): void {
  type SystemPick = Parameters<typeof registerSystemPick<string>>[0];
  // Variants share the media presets.
  const seen = new Set<SystemPick["selection"]>();
  const register = (pick: SystemPick): void => {
    if (!seen.has(pick.selection)) {
      seen.add(pick.selection);
      registerSystemPick(pick);
    }
  };
  for (const { variants } of skills) {
    for (const variant of variants) {
      register({
        kind: "chat",
        selection: variant.modelSelection,
        catalog: chatModelDefinitions,
        source: "skill",
      });
      if (variant.imageGenModelSelection) {
        register({
          kind: "image",
          selection: variant.imageGenModelSelection,
          catalog: imageGenModelDefinitions,
          source: "skill",
        });
      }
      if (variant.videoGenModelSelection) {
        register({
          kind: "video",
          selection: variant.videoGenModelSelection,
          catalog: videoGenModelDefinitions,
          source: "skill",
        });
      }
      if (variant.musicGenModelSelection) {
        register({
          kind: "music",
          selection: variant.musicGenModelSelection,
          catalog: musicGenModelDefinitions,
          source: "skill",
        });
      }
      if (variant.voiceModelSelection) {
        register({
          kind: "voice",
          selection: variant.voiceModelSelection,
          catalog: ttsModelDefinitions,
          source: "skill",
        });
      }
      if (variant.sttModelSelection) {
        register({
          kind: "transcription",
          selection: variant.sttModelSelection,
          catalog: sttModelDefinitions,
          source: "skill",
        });
      }
    }
  }
}
