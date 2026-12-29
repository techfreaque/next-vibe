import type { JwtPayloadType } from "next-vibe/identity/auth/types";

import {
  ChatModelId,
  chatModelOptionsIndex,
  chatModelOptionsPool,
  getBestChatModel,
  isRetiredChatModel,
} from "../../ai-stream/models";
import {
  AudioVisionModelId,
  getBestAudioVisionModel,
  getBestImageVisionModel,
  getBestVideoVisionModel,
  ImageVisionModelId,
  VideoVisionModelId,
} from "../../ai-stream/vision-models";
import type { AgentEnvAvailability } from "../../availability/env-availability";
import {
  type EndedRoute,
  isRouteProviderPaused,
} from "../../availability/route-availability";
import {
  getBestImageGenModel,
  ImageGenModelId,
  imageGenModelOptions,
} from "../../media/image-generation/models";
import {
  getBestMusicGenModel,
  MusicGenModelId,
  musicGenModelOptions,
} from "../../media/music-generation/models";
import {
  getBestSttModel,
  SttModelId,
  sttModelOptions,
} from "../../media/speech-to-text/models";
import {
  getBestTtsModel,
  TtsModelId,
  ttsModelOptions,
} from "../../media/text-to-speech/models";
import {
  getBestVideoGenModel,
  VideoGenModelId,
  videoGenModelOptions,
} from "../../media/video-generation/models";
import { ModelSelectionType } from "../../skills/enum";
import {
  type AnyModelOptionWithVision,
  findModelDefinition,
} from "../all-models";
import type { ModelRole } from "../enum";
import type { AnyModelId, AnyModelOption } from "../models";
import { endedChatModelRoute } from "../selection/model-retirement";
import type { AnyRoleModelSelection } from "../selection/selection";

/**
 * Look up a model option by ID across all roles.
 * Local implementation - avoids importing cross-role utility from models.ts.
 */
export function lookupModelById(id: AnyModelId): AnyModelOption | undefined {
  const chat = chatModelOptionsIndex[id];
  return chat && isRetiredChatModel(chat.id) ? undefined : catalogModelById(id);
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
 * The route of the picked model for one role, or null if it cannot run here.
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
  | "retired"
  | "noRoute"
  | "providerPaused"
  | "lacksImage"
  | "lacksVideo"
  | "lacksAudio"
  | "lacksRole";

export interface UnservableManualPick {
  /** The saved model, for its name and icon on the card. */
  model: Pick<AnyModelOption, "name" | "icon"> & { id: AnyModelId };
  reason: UnservablePickReason;
  ended?: EndedRoute;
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
  user?: JwtPayloadType,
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
    const definition = findModelDefinition(pickedId);
    if (!definition) {
      return null;
    }
    return {
      model: { id: pickedId, name: definition.name, icon: definition.icon },
      reason:
        definition.enabled === false && !definition.enabledWithoutPrice
          ? "retired"
          : "noRoute",
    };
  }
  const chat = chatModelOptionsIndex[pickedId];
  const ended =
    availability && endedChatModelRoute(pickedId, availability, user);
  if (ended || (chat && isRetiredChatModel(chat.id))) {
    return { model, reason: "retired", ended };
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
