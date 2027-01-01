import "server-only";

import type { JSONSchema7 } from "ai";
import { getFullPath, getPreferredName } from "next-vibe/core/core-utils/path";

import { CONTACT_FORM_ALIAS } from "@/contact/constants";
import { SUPPORT_TICKET_ALIAS } from "@/contact/tickets/constants";

import { CORTEX_SAVE_MEDIA_ALIAS } from "../../agent/cortex/constants";
import { AUDIO_TRIM_ALIAS } from "../../agent/media/audio-trim/constants";
import { DESCRIBE_AUDIO_ALIAS } from "../../agent/media/describe-audio/constants";
import { DESCRIBE_IMAGE_ALIAS } from "../../agent/media/describe-image/constants";
import { DESCRIBE_VIDEO_ALIAS } from "../../agent/media/describe-video/constants";
import { IMAGE_CONCAT_ALIAS } from "../../agent/media/image-concat/constants";
import { IMAGE_CROP_ALIAS } from "../../agent/media/image-crop/constants";
import { IMAGE_GEN_ALIAS } from "../../agent/media/image-generation/constants";
import { UPSCALE_IMAGE_ALIAS } from "../../agent/media/image-upscale/constants";
import { MUSIC_GEN_ALIAS } from "../../agent/media/music-generation/constants";
import { SOUND_EFFECT_ALIAS } from "../../agent/media/sound-effects/constants";
import { TEXT_TO_SPEECH_ALIAS } from "../../agent/media/text-to-speech/constants";
import { VIDEO_AUDIO_MUX_ALIAS } from "../../agent/media/video-audio-mux/constants";
import { VIDEO_CONCAT_ALIAS } from "../../agent/media/video-concat/constants";
import { VIDEO_FRAME_ALIAS } from "../../agent/media/video-frame/constants";
import { VIDEO_GEN_ALIAS } from "../../agent/media/video-generation/constants";
import { MODEL_LIST_ALIAS } from "../../agent/models/list/constants";
import { FETCH_URL_ALIAS } from "../../agent/tools/fetch-url-content/constants";
import { toolSchemaSummary } from "./tool-arguments";

/** `tool-name`, `tool-name(...)`, an example call with its toolName, or "the tool-name tool". */
const NAMED_TOOL =
  /(?:`|"toolName":\s*")([a-z][\w-]{2,60})(?=[`("])|\bthe ([a-z][\w-]{2,60}) tool\b/g;

/**
 * The tools a system prompt tells the model about, by preferred name, each
 * with the name the prompt used for it. Prompt sections name far more tools
 * than the catalog shows (media, support, favorites, pages), and a model that
 * reads a name without its fields guesses them or sends an empty call to find
 * out: 45 of 129 refused calls on prod 2026-12-25..27 were generate_image
 * alone, almost all others such tools too (lx3yVHS6J9sOwvhq, efLshwn8_khjQ1G8).
 */
export function toolsNamedInPrompt(prompt: string): Map<string, string> {
  const named = new Map<string, string>();
  for (const [, quoted, spoken] of prompt.matchAll(NAMED_TOOL)) {
    const name = quoted ?? spoken;
    if (!name || getFullPath(name) === null) {
      continue;
    }
    const preferred = getPreferredName(name);
    if (!named.has(preferred)) {
      named.set(preferred, name);
    }
  }
  return named;
}

/**
 * The named tools whose fields the catalog lists, with the optional fields
 * worth a mention next to the required ones. Everyone pays for this text in
 * every message, so a tool is here only when models kept calling it wrongly
 * (at least two refused calls in 14 days on prod, 2026-12-14..28), and an
 * optional field only when models guessed it. For all others the first empty
 * or wrong call is answered with the fields.
 */
const LISTED_FIELDS: Readonly<Record<string, readonly string[]>> = {
  [IMAGE_GEN_ALIAS]: ["model", "aspectRatio", "inputMediaUrl"],
  [VIDEO_GEN_ALIAS]: [
    "model",
    "duration",
    "resolution",
    "aspectRatio",
    "frameReferences",
  ],
  [MUSIC_GEN_ALIAS]: ["model", "duration"],
  [FETCH_URL_ALIAS]: ["query", "saveTo"],
  [DESCRIBE_IMAGE_ALIAS]: ["context"],
  [DESCRIBE_VIDEO_ALIAS]: ["context"],
  [DESCRIBE_AUDIO_ALIAS]: ["context"],
  [IMAGE_CONCAT_ALIAS]: ["layout"],
  [IMAGE_CROP_ALIAS]: ["aspectRatio", "cropWidth", "cropHeight"],
  [UPSCALE_IMAGE_ALIAS]: ["scale"],
  [VIDEO_FRAME_ALIAS]: ["position", "timestamp"],
  [VIDEO_AUDIO_MUX_ALIAS]: [],
  [VIDEO_CONCAT_ALIAS]: [],
  [AUDIO_TRIM_ALIAS]: ["startMs", "endMs"],
  [SOUND_EFFECT_ALIAS]: ["durationSeconds"],
  [TEXT_TO_SPEECH_ALIAS]: ["voiceId"],
  [CORTEX_SAVE_MEDIA_ALIAS]: ["path"],
  [CONTACT_FORM_ALIAS]: [],
  [SUPPORT_TICKET_ALIAS]: [],
  [MODEL_LIST_ALIAS]: ["query", "modelType"],
};

/** `name(field: type, optional?: type)`, or null for a tool not listed. */
export function namedToolLine(
  preferredName: string,
  name: string,
  schema: JSONSchema7,
): string | null {
  const optional = Object.entries(LISTED_FIELDS).find(
    ([alias]) => getPreferredName(alias) === preferredName,
  )?.[1];
  if (!optional) {
    return null;
  }
  const shown = [...(schema.required ?? []), ...optional];
  const fields = toolSchemaSummary(
    {
      ...schema,
      properties: Object.fromEntries(
        Object.entries(schema.properties ?? {}).filter(([field]) =>
          shown.includes(field),
        ),
      ),
    },
    { brief: true },
  );
  return `${name}(${fields.replace(/^\{ ?| ?\}$/g, "")})`;
}
