import { onInstallationModels } from "../../models/access/installation-store";
import { registerSystemPick } from "../../models/access/system-picks";
import {
  ModelSelectionType,
  ModelSortDirection,
  ModelSortField,
} from "../../skills/enum";
import type { VoiceManualModelSelection } from "./models";
import { ttsModelDefinitions, TtsModelId } from "./models";

export const TEXT_TO_SPEECH_ALIAS = "text-to-speech" as const;

export const DEFAULT_TTS_MODEL_SELECTION: VoiceManualModelSelection = {
  selectionType: ModelSelectionType.MANUAL,
  manualModelId: TtsModelId.OPENAI_NOVA,
  sortBy: ModelSortField.INTELLIGENCE,
  sortDirection: ModelSortDirection.DESC,
  sortBy2: ModelSortField.PRICE,
  sortDirection2: ModelSortDirection.ASC,
};

registerSystemPick({
  kind: "voice",
  selection: DEFAULT_TTS_MODEL_SELECTION,
  catalog: ttsModelDefinitions,
  source: "default",
});

/** The voice that speaks when nobody chose one. Follows the selection above. */
export let DEFAULT_TTS_VOICE_ID: TtsModelId =
  DEFAULT_TTS_MODEL_SELECTION.manualModelId;
onInstallationModels(DEFAULT_TTS_MODEL_SELECTION, () => {
  DEFAULT_TTS_VOICE_ID = DEFAULT_TTS_MODEL_SELECTION.manualModelId;
});

/** Audio formats a TTS call can ask for (OpenAI's response_format values). */
export const TTS_OUTPUT_FORMATS = [
  "mp3",
  "opus",
  "aac",
  "flac",
  "wav",
  "pcm",
] as const;
export type TtsOutputFormat = (typeof TTS_OUTPUT_FORMATS)[number];

/** https://docs.cloud.google.com/gemini/platform/models/gemini/3-8-flash-tts */
export const GEMINI_FLASH_LITE_TTS_LANGUAGE_COUNT = 103;
