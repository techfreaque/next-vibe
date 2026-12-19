import type { JwtPayloadType } from "next-vibe/identity/auth/types";

import {
  ChatModelId,
  chatModelOptionsIndex,
  chatModelOptionsPool,
  getBestChatModel,
  isRetiredChatModel,
  resolveChatModelSuccessor,
} from "../../ai-stream/models";
import {
  AudioVisionModelId,
  getBestAudioVisionModel,
  getBestImageVisionModel,
  getBestVideoVisionModel,
  ImageVisionModelId,
  VideoVisionModelId,
} from "../../ai-stream/vision-models";
import type { AgentEnvAvailability } from "../../env-availability";
import {
  getBestImageGenModel,
  ImageGenModelId,
  imageGenModelOptions,
} from "../../image-generation/models";
import {
  getBestMusicGenModel,
  MusicGenModelId,
  musicGenModelOptions,
} from "../../music-generation/models";
import { isRouteProviderPaused } from "../../route-availability";
import { ModelSelectionType } from "../../skills/enum";
import {
  getBestSttModel,
  SttModelId,
  sttModelOptions,
} from "../../speech-to-text/models";
import {
  getBestTtsModel,
  TtsModelId,
  ttsModelOptions,
} from "../../text-to-speech/models";
import {
  getBestVideoGenModel,
  VideoGenModelId,
  videoGenModelOptions,
} from "../../video-generation/models";
import type { AnyModelOptionWithVision } from "../all-models";
import type { ModelRole } from "../enum";
import type { AnyModelId, AnyModelOption } from "../models";
import type { AnyRoleModelSelection } from "../selection";

/**
 * Look up a model option by ID across all roles.
 * Local implementation - avoids importing cross-role utility from models.ts.
 */
export function lookupModelById(
  id: AnyModelId,
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
): AnyModelOption | undefined {
  const chat = chatModelOptionsIndex[id];
  if (chat && isRetiredChatModel(chat.id)) {
    const successor = resolveChatModelSuccessor(chat.id);
    const best = getBestChatModel(
      { selectionType: ModelSelectionType.MANUAL, manualModelId: chat.id },
      user,
      availability,
    );
    return best?.id === successor ? best : undefined;
  }
  return (
    chat ??
    imageGenModelOptions.find((m) => m.id === id) ??
    musicGenModelOptions.find((m) => m.id === id) ??
    videoGenModelOptions.find((m) => m.id === id) ??
    ttsModelOptions.find((m) => m.id === id) ??
    sttModelOptions.find((m) => m.id === id)
  );
}

/** True when `id` is a model of `role` (catalog membership, no availability). */
export function modelIdMatchesRole(id: string, role: ModelRole): boolean {
  const isOf = (values: readonly string[]): boolean => values.includes(id);
  switch (role) {
    case "llm":
      return isOf(Object.values(ChatModelId));
    case "tts":
      return isOf(Object.values(TtsModelId));
    case "stt":
      return isOf(Object.values(SttModelId));
    case "image-gen":
      return isOf(Object.values(ImageGenModelId));
    case "video-gen":
      return isOf(Object.values(VideoGenModelId));
    case "audio-gen":
      return isOf(Object.values(MusicGenModelId));
    case "image-vision":
      return isOf(Object.values(ImageVisionModelId));
    case "video-vision":
      return isOf(Object.values(VideoVisionModelId));
    case "audio-vision":
      return isOf(Object.values(AudioVisionModelId));
    default:
      return false;
  }
}

function pickOf<TId extends string>(
  values: readonly TId[],
  id: string,
): TId | undefined {
  return values.find((value) => value === id);
}

/**
 * The route a MANUAL pick runs on for one role: the picked model itself (or a
 * retired chat model's servable successor), or null when it cannot run for
 * this user here. Never another model (Max 2026-12-18): the role filters
 * return only the pick's own routes.
 */
function manualPickForRole(
  id: string,
  role: ModelRole,
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
): AnyModelOptionWithVision | null {
  const manual = ModelSelectionType.MANUAL;
  switch (role) {
    case "llm": {
      const pick = pickOf(Object.values(ChatModelId), id);
      return pick
        ? getBestChatModel(
            { selectionType: manual, manualModelId: pick },
            user,
            availability,
          )
        : null;
    }
    case "tts": {
      const pick = pickOf(Object.values(TtsModelId), id);
      return pick
        ? getBestTtsModel(
            { selectionType: manual, manualModelId: pick },
            user,
            availability,
          )
        : null;
    }
    case "stt": {
      const pick = pickOf(Object.values(SttModelId), id);
      return pick
        ? getBestSttModel(
            { selectionType: manual, manualModelId: pick },
            user,
            availability,
          )
        : null;
    }
    case "image-gen": {
      const pick = pickOf(Object.values(ImageGenModelId), id);
      return pick
        ? getBestImageGenModel(
            { selectionType: manual, manualModelId: pick },
            user,
            availability,
          )
        : null;
    }
    case "video-gen": {
      const pick = pickOf(Object.values(VideoGenModelId), id);
      return pick
        ? getBestVideoGenModel(
            { selectionType: manual, manualModelId: pick },
            user,
            availability,
          )
        : null;
    }
    case "audio-gen": {
      const pick = pickOf(Object.values(MusicGenModelId), id);
      return pick
        ? getBestMusicGenModel(
            { selectionType: manual, manualModelId: pick },
            user,
            availability,
          )
        : null;
    }
    case "image-vision": {
      const pick = pickOf(Object.values(ImageVisionModelId), id);
      return pick
        ? getBestImageVisionModel(
            { selectionType: manual, manualModelId: pick },
            user,
            availability,
          )
        : null;
    }
    case "video-vision": {
      const pick = pickOf(Object.values(VideoVisionModelId), id);
      return pick
        ? getBestVideoVisionModel(
            { selectionType: manual, manualModelId: pick },
            user,
            availability,
          )
        : null;
    }
    case "audio-vision": {
      const pick = pickOf(Object.values(AudioVisionModelId), id);
      return pick
        ? getBestAudioVisionModel(
            { selectionType: manual, manualModelId: pick },
            user,
            availability,
          )
        : null;
    }
    default:
      return null;
  }
}

/**
 * What a MANUAL pick runs on for the first role that can serve it, or null.
 * The picker shows exactly this model; a null means the pick cannot run here
 * and the card says why ({@link unservableManualPick}).
 */
export function resolveManualPick(
  id: string,
  roles: readonly ModelRole[],
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
): AnyModelOptionWithVision | null {
  for (const role of roles) {
    const model = manualPickForRole(id, role, user, availability);
    if (model) {
      return model;
    }
  }
  return null;
}

/** Why a saved pick cannot run in this slot. */
export type UnservablePickReason =
  | "noRoute"
  | "providerPaused"
  | "lacksImage"
  | "lacksVideo"
  | "lacksAudio"
  | "lacksRole";

export interface UnservableManualPick {
  /** The saved model, for its name and icon on the card. */
  model: AnyModelOption;
  reason: UnservablePickReason;
  /** providerPaused: epoch ms the provider's hold on the last route ends. */
  until?: number;
}

/**
 * When every configured route of the model is one its provider reported
 * down, the earliest hold end (the model is back once one route is), else
 * undefined. Chat and vision picks check every route in the chat pool.
 */
function pausedUntil(
  id: AnyModelId,
  availability: AgentEnvAvailability,
): number | undefined {
  const routes: readonly { apiProvider: string; providerModel?: string }[] =
    chatModelOptionsIndex[id]
      ? chatModelOptionsPool.filter((route) => route.id === id)
      : [catalogModelById(id)].filter((route) => route !== undefined);
  let until: number | undefined;
  for (const route of routes) {
    if (!route.providerModel) {
      continue;
    }
    const held = isRouteProviderPaused(
      { apiProvider: route.apiProvider, providerModel: route.providerModel },
      availability,
    );
    if (!held) {
      continue;
    }
    until = until === undefined ? held.until : Math.min(until, held.until);
  }
  return until;
}

/** Catalog entry of any role by id, availability ignored (display only). */
function catalogModelById(id: AnyModelId): AnyModelOption | undefined {
  return (
    chatModelOptionsIndex[id] ??
    imageGenModelOptions.find((m) => m.id === id) ??
    musicGenModelOptions.find((m) => m.id === id) ??
    videoGenModelOptions.find((m) => m.id === id) ??
    ttsModelOptions.find((m) => m.id === id) ??
    sttModelOptions.find((m) => m.id === id)
  );
}

/**
 * A saved MANUAL pick that cannot run in this slot (`resolvedModel` is null),
 * with the reason: the model lacks the slot's capability (it cannot read
 * images, for example) or no provider serves it right now. The card shows the
 * saved model and asks for another pick; nothing runs in its place.
 */
export function unservableManualPick(
  selection: AnyRoleModelSelection | null,
  resolvedModel: AnyModelOptionWithVision | null,
  roles: readonly ModelRole[],
  availability?: AgentEnvAvailability,
): UnservableManualPick | null {
  if (
    resolvedModel ||
    !selection ||
    selection.selectionType !== ModelSelectionType.MANUAL ||
    !("manualModelId" in selection) ||
    !selection.manualModelId
  ) {
    return null;
  }
  const pickedId = selection.manualModelId;
  const model = catalogModelById(pickedId);
  if (!model) {
    return null;
  }
  if (roles.some((role) => modelIdMatchesRole(pickedId, role))) {
    const until = availability
      ? pausedUntil(pickedId, availability)
      : undefined;
    return until === undefined
      ? { model, reason: "noRoute" }
      : { model, reason: "providerPaused", until };
  }
  const reason: UnservablePickReason = roles.includes("image-vision")
    ? "lacksImage"
    : roles.includes("video-vision")
      ? "lacksVideo"
      : roles.includes("audio-vision")
        ? "lacksAudio"
        : "lacksRole";
  return { model, reason };
}
