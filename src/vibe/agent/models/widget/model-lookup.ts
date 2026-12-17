import type { JwtPayloadType } from "next-vibe/identity/auth/types";

import {
  chatModelOptionsIndex,
  getBestChatModel,
  isRetiredChatModel,
  resolveChatModelSuccessor,
} from "../../ai-stream/models";
import type { AgentEnvAvailability } from "../../env-availability";
import { imageGenModelOptions } from "../../image-generation/models";
import { musicGenModelOptions } from "../../music-generation/models";
import { ModelSelectionType } from "../../skills/enum";
import { sttModelOptions } from "../../speech-to-text/models";
import { ttsModelOptions } from "../../text-to-speech/models";
import { videoGenModelOptions } from "../../video-generation/models";
import type { AnyModelOptionWithVision } from "../all-models";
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

/**
 * The name of a saved MANUAL pick whose model has no route right now, when
 * the selection resolved to another model instead (null otherwise). The
 * trigger card says which model runs instead of switching silently. Retired
 * models move to their successor on purpose and get no note.
 */
export function unavailableManualPickName(
  selection: AnyRoleModelSelection | null,
  resolvedModel: AnyModelOptionWithVision | null,
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
): string | null {
  if (
    !resolvedModel ||
    !selection ||
    selection.selectionType !== ModelSelectionType.MANUAL ||
    !("manualModelId" in selection) ||
    !selection.manualModelId ||
    selection.manualModelId === resolvedModel.id
  ) {
    return null;
  }
  const pickedId = selection.manualModelId;
  const chat = chatModelOptionsIndex[pickedId];
  if (chat && isRetiredChatModel(chat.id)) {
    return null;
  }
  return (lookupModelById(pickedId, user, availability) ?? chat)?.name ?? null;
}
