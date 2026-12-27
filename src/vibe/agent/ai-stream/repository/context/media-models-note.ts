/* eslint-disable i18next/no-literal-string */
import type { JwtPayloadType } from "next-vibe/identity/auth/types";

import type { AgentEnvAvailability } from "../../../env-availability";
import { IMAGE_GEN_ALIAS } from "../../../image-generation/constants";
import {
  filterImageGenModels,
  type ImageGenModelOption,
  imageGenModelsAcceptingReference,
} from "../../../image-generation/models";
import { getImagePromptLimit } from "../../../image-generation/prompt-limits";
import { getModelPrice } from "../../../models/models";
import { MUSIC_GEN_ALIAS } from "../../../music-generation/constants";
import {
  type MusicGenModelOption,
  musicModelTakesReference,
} from "../../../music-generation/models";
import { getMusicPromptLimit } from "../../../music-generation/prompt-limits";
import { VIDEO_GEN_ALIAS } from "../../../video-generation/constants";
import {
  type VideoGenModelOption,
  videoGenModelRequiresImage,
} from "../../../video-generation/models";
import { getVideoPromptLimit } from "../../../video-generation/prompt-limits";

/** The cheapest image model this user can run that edits an existing picture. */
export function cheapestImageEditModel(
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
): ImageGenModelOption | undefined {
  const offered = new Set(
    imageGenModelsAcceptingReference().map((model) => model.id),
  );
  return filterImageGenModels(null, user, availability)
    .filter((model) => offered.has(model.id))
    .toSorted((left, right) => getModelPrice(left) - getModelPrice(right))[0];
}

/** An edit model as an offer the user can say yes to: name, id, price, limit. */
export function imageEditOffer(model: ImageGenModelOption): string {
  const credits = Math.round(getModelPrice(model) * 10) / 10;
  return `${model.name} (\`${model.id}\`, about ${String(credits)} credits per edit, prompt of at most ${String(getImagePromptLimit(model.id, true))} characters)`;
}

function imageLine(
  model: ImageGenModelOption,
  editModel: ImageGenModelOption | undefined,
): string {
  const created = getImagePromptLimit(model.id, false);
  if (!model.inputs.includes("image")) {
    return `- ${IMAGE_GEN_ALIAS}: ${model.name} (${model.id}) makes new pictures from text and cannot use an existing one. Do not send inputMediaUrl with it. To change or build on a picture, first ask the user whether another model may do it${editModel ? `, for example ${imageEditOffer(editModel)}` : ""}, and send that id as model once they agree. A new picture from words alone needs no question. Prompt of at most ${String(created)} characters.`;
  }
  const edited = getImagePromptLimit(model.id, true);
  return `- ${IMAGE_GEN_ALIAS}: ${model.name} (${model.id}) makes new pictures from text and changes one existing picture sent as inputMediaUrl. Prompt of at most ${String(created)} characters${edited === created ? "" : `, ${String(edited)} with a picture`}.`;
}

function videoLine(model: VideoGenModelOption): string {
  const frames = model.supportedFrameImages ?? [];
  const roles = [
    frames.includes("first_frame") && '"first"',
    frames.includes("last_frame") && '"last"',
  ].filter(Boolean);
  const input = videoGenModelRequiresImage(model.id)
    ? 'animates a picture and cannot start from text alone. Send the picture in frameReferences with role "first". Without one, ask for a picture, or whether a text-to-video model may do it'
    : model.inputs.includes("image")
      ? `works from text alone and also takes pictures in frameReferences${roles.length > 0 ? ` (role ${roles.join(" or ")})` : ""}`
      : "works from text alone and cannot use a picture. Do not send frameReferences with it; ask whether another model may do it first";
  return `- ${VIDEO_GEN_ALIAS}: ${model.name} (${model.id}) ${input}. Prompt of at most ${String(getVideoPromptLimit(model.id))} characters.`;
}

function musicLine(model: MusicGenModelOption): string {
  return `- ${MUSIC_GEN_ALIAS}: ${model.name} (${model.id}) ${
    musicModelTakesReference(model)
      ? "works from text and can take one recording in inputMediaUrl"
      : "works from text alone and cannot use a recording. Do not send inputMediaUrl with it"
  }. Prompt of at most ${String(getMusicPromptLimit(model.id))} characters.`;
}

/**
 * What the media models set for this turn take. The system prompt says it too,
 * tens of thousands of characters before the call, and next to a list of files
 * models still sent a picture to a text-only model (prod PrQTqw83, 5 calls on
 * 2026-12-27). It stands behind the history with the files because the user can
 * change a model in the middle of a chat: the cached prompt stays the same, and
 * an earlier call that worked says nothing about the model set now.
 */
export function mediaModelsNote(params: {
  image: ImageGenModelOption | undefined;
  video: VideoGenModelOption | undefined;
  music: MusicGenModelOption | undefined;
  mayCall: (toolName: string) => boolean;
  user: JwtPayloadType;
  availability: AgentEnvAvailability;
}): string {
  const { image, video, music, mayCall, user, availability } = params;
  const lines = [
    image &&
      mayCall(IMAGE_GEN_ALIAS) &&
      imageLine(
        image,
        image.inputs.includes("image")
          ? undefined
          : cheapestImageEditModel(user, availability),
      ),
    video && mayCall(VIDEO_GEN_ALIAS) && videoLine(video),
    music && mayCall(MUSIC_GEN_ALIAS) && musicLine(music),
  ].filter((line): line is string => typeof line === "string");
  return lines.length === 0
    ? ""
    : [
        "[Media models set now. A call without a model id runs on them, whatever earlier calls in this chat used.]",
        ...lines,
      ].join("\n");
}
