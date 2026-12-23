import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { z } from "zod";

import { ChatModelId } from "../../ai-stream/models";
import { NO_SKILL_ID } from "../../skills/constants";
import { ChatMessageRole } from "../enum";
import { parseSkillId } from "../slugify";

export interface ChatSelection {
  activeFavoriteId: string | null;
  selectedSkill: string;
  selectedModel: ChatModelId | null;
}

/** The message fields the selection is read from (list response shape). */
export interface SelectionSourceMessage {
  role: ChatMessageRole;
  model: ChatModelId | null;
  skill: string | null;
  createdAt: Date | string;
  errorType?: string | null;
  metadata?: { isOptimistic?: boolean; isStreaming?: boolean } | null;
}

/** The favorite card fields used to map a skill + model back to a favorite. */
export interface SelectionFavoriteCard {
  id: string;
  skillId: string;
  modelId: ChatModelId | null;
}

/** Skill + model of the thread's latest AI reply, null when it has none. */
export function threadLastSelection(
  messages: readonly SelectionSourceMessage[],
): { model: ChatModelId; skill: string } | null {
  let latest: SelectionSourceMessage | null = null;
  let latestTime = Number.NEGATIVE_INFINITY;
  for (const message of messages) {
    if (
      message.role !== ChatMessageRole.ASSISTANT ||
      !message.model ||
      message.errorType ||
      message.metadata?.isOptimistic ||
      message.metadata?.isStreaming
    ) {
      continue;
    }
    const time = new Date(message.createdAt).getTime();
    if (latest === null || time >= latestTime) {
      latest = message;
      latestTime = time;
    }
  }
  if (!latest?.model) {
    return null;
  }
  return { model: latest.model, skill: latest.skill || NO_SKILL_ID };
}

/**
 * The selection that reproduces a thread's latest reply: the favorite for
 * that skill (preferring the one pinned to the same model), the skill and the
 * model. A model that can no longer run falls back to the favorite's model.
 */
export function resolveThreadSelection(params: {
  last: { model: ChatModelId; skill: string };
  favorites: readonly SelectionFavoriteCard[];
  isUsableModel: (modelId: ChatModelId) => boolean;
}): ChatSelection {
  const { last, favorites, isUsableModel } = params;
  const wanted = parseSkillId(last.skill);
  const sameBase = favorites.filter(
    (fav) => parseSkillId(fav.skillId).skillId === wanted.skillId,
  );
  const exact = sameBase.filter(
    (fav) => parseSkillId(fav.skillId).variantId === wanted.variantId,
  );
  const candidates = exact.length > 0 ? exact : sameBase;
  const favorite =
    candidates.find((fav) => fav.modelId === last.model) ??
    candidates[0] ??
    null;
  const model = isUsableModel(last.model)
    ? last.model
    : (favorite?.modelId ?? null);
  return {
    activeFavoriteId: favorite?.id ?? null,
    selectedSkill: last.skill,
    selectedModel: model,
  };
}

export function ownsComposerSelection(
  user: JwtPayloadType,
  thread: { userId: string | null; leadId: string | null },
): boolean {
  if (thread.userId !== null) {
    return !user.isPublic && user.id === thread.userId;
  }
  return thread.leadId !== null && user.leadId === thread.leadId;
}

export function usesBrowserComposerSelection(
  rootFolderId: DefaultFolderId,
): boolean {
  // Background defaults carry named/scheduled execution identity. Remote
  // snapshots replace mirror defaults with the origin's authoritative copy.
  return (
    rootFolderId === DefaultFolderId.BACKGROUND ||
    rootFolderId === DefaultFolderId.REMOTE
  );
}

/**
 * Incognito threads live only in local browser storage; if another tab or
 * storage clear deletes the thread while this tab is hidden, refetching
 * `threadById.GET` on focus bypasses the existence check and logs a 404
 * warning on every tab return (prod 5cj9pCaau-M0_6VI, ftJTugvQK44VAhM0).
 */
export function shouldRefetchThreadSelectionOnFocus(
  rootFolderId: DefaultFolderId,
): boolean {
  return rootFolderId !== DefaultFolderId.INCOGNITO;
}

/**
 * Incognito threads live only in local browser storage: verify the thread
 * still exists before firing `threadById.PATCH` so a cleared or deleted
 * incognito thread does not trigger a 404 client-route rejection warning
 * (prod dhbe0FBaB1gOHP99).
 */
export function shouldVerifyIncognitoThreadBeforePatch(
  rootFolderId: DefaultFolderId,
): boolean {
  return rootFolderId === DefaultFolderId.INCOGNITO;
}

export const composerSelectionSchema = z.object({
  activeFavoriteId: z.string().nullable(),
  selectedSkill: z.string(),
  selectedModel: z.enum(ChatModelId).nullable(),
});

export function resolveComposerSelection(params: {
  thread: { defaultModel: string | null; defaultSkill: string | null };
  account: ChatSelection;
  messages: readonly SelectionSourceMessage[];
  favorites: readonly SelectionFavoriteCard[];
  isUsableModel: (model: ChatModelId) => boolean;
}): ChatSelection {
  const { thread, account, messages, favorites, isUsableModel } = params;
  if (thread.defaultModel !== null || thread.defaultSkill !== null) {
    const model = composerSelectionSchema.shape.selectedModel.safeParse(
      thread.defaultModel,
    ).data;
    const skill = thread.defaultSkill ?? account.selectedSkill;
    const matchingFavorite = favorites.find(
      (item) =>
        item.skillId === skill &&
        (thread.defaultModel === null || item.modelId === model),
    );
    return {
      selectedModel:
        thread.defaultModel === null
          ? (matchingFavorite?.modelId ?? account.selectedModel)
          : (model ?? null),
      selectedSkill: skill,
      activeFavoriteId: matchingFavorite?.id ?? null,
    };
  }
  const last = threadLastSelection(messages);
  if (!last) {
    return account;
  }
  const legacy = resolveThreadSelection({ last, favorites, isUsableModel });
  return {
    ...legacy,
    selectedModel: legacy.selectedModel ?? account.selectedModel,
  };
}
