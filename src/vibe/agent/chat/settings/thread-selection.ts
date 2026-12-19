/**
 * Per-thread model/skill selection.
 *
 * The composer's selection (favorite + skill + model) lives in the user's chat
 * settings, one row per user. Without this layer, picking a skill for a new
 * chat also changed what an existing thread sent next: reopening a researcher
 * thread after starting a coder chat showed (and ran) coder.
 *
 * Rules:
 * - Opening an existing thread restores that thread's own selection: the
 *   choice made inside it during this session, else the skill + model of its
 *   latest AI reply.
 * - The selection in effect when the user first entered a thread is the
 *   new-chat default; returning to a new chat restores it, so a choice made
 *   (or restored) inside a thread never leaks into new chats.
 * - A choice made on the new-chat view stays the default.
 */

import type { ChatModelId } from "../../ai-stream/models";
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
    if (message.role !== ChatMessageRole.ASSISTANT || !message.model) {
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

/** Same skill and model: the turn would run the same way. */
export function sameSkillAndModel(a: ChatSelection, b: ChatSelection): boolean {
  return (
    a.selectedSkill === b.selectedSkill &&
    (b.selectedModel === null || a.selectedModel === b.selectedModel)
  );
}

export function sameSelection(a: ChatSelection, b: ChatSelection): boolean {
  return (
    a.activeFavoriteId === b.activeFavoriteId &&
    a.selectedSkill === b.selectedSkill &&
    a.selectedModel === b.selectedModel
  );
}

export function toChatSelection(settings: {
  activeFavoriteId: string | null;
  selectedSkill: string;
  selectedModel?: ChatModelId | null;
}): ChatSelection {
  return {
    activeFavoriteId: settings.activeFavoriteId,
    selectedSkill: settings.selectedSkill,
    selectedModel: settings.selectedModel ?? null,
  };
}

/**
 * Per-tab memory: the new-chat default and the choices made inside threads
 * this session (an unsent in-thread choice survives switching threads).
 */
class ThreadSelectionMemory {
  private newChatDefault: ChatSelection | null = null;
  private readonly threadChoices = new Map<string, ChatSelection>();

  getNewChatDefault(): ChatSelection | null {
    return this.newChatDefault;
  }

  /** Keeps the first default: later thread switches must not overwrite it. */
  rememberNewChatDefault(selection: ChatSelection): void {
    this.newChatDefault ??= selection;
  }

  clearNewChatDefault(): void {
    this.newChatDefault = null;
  }

  getThreadChoice(threadId: string): ChatSelection | null {
    return this.threadChoices.get(threadId) ?? null;
  }

  setThreadChoice(threadId: string, selection: ChatSelection): void {
    this.threadChoices.set(threadId, selection);
  }

  reset(): void {
    this.newChatDefault = null;
    this.threadChoices.clear();
  }
}

export const threadSelectionMemory = new ThreadSelectionMemory();

/**
 * What a thread opening should select: its in-session choice, else its latest
 * reply. null = keep the current selection (empty thread, nothing to restore).
 */
export function threadSelectionTarget(params: {
  threadId: string;
  messages: readonly SelectionSourceMessage[];
  favorites: readonly SelectionFavoriteCard[];
  isUsableModel: (modelId: ChatModelId) => boolean;
}): ChatSelection | null {
  const choice = threadSelectionMemory.getThreadChoice(params.threadId);
  if (choice) {
    return choice;
  }
  const last = threadLastSelection(params.messages);
  if (!last) {
    return null;
  }
  return resolveThreadSelection({
    last,
    favorites: params.favorites,
    isUsableModel: params.isUsableModel,
  });
}

/** Per-mount progress: which thread was restored and the selection last seen. */
export interface ThreadSelectionCursor {
  restoredFor: string | null;
  observed: ChatSelection | null;
  /** The new-chat view was entered (default restored) in this mount. */
  newChatEntered?: boolean;
}

/**
 * One pass of the per-thread rules (the hook runs it on every change).
 * Returns the next cursor and the selection to apply, if any; updates the
 * per-tab memory (new-chat default, in-thread choices).
 */
export function planThreadSelection(params: {
  cursor: ThreadSelectionCursor;
  /** The open thread, null on the new-chat view. */
  threadId: string | null;
  /** The viewer's own thread: another member's skill is never adopted. */
  ownThread: boolean;
  /** This thread's messages, undefined until they (and the favorites) loaded. */
  messages: readonly SelectionSourceMessage[] | undefined;
  favorites: readonly SelectionFavoriteCard[];
  current: ChatSelection;
  isUsableModel: (modelId: ChatModelId) => boolean;
}): { cursor: ThreadSelectionCursor; apply: ChatSelection | null } {
  const { cursor, threadId, ownThread, messages, current } = params;

  if (!threadId) {
    // Once per entry: a later pass on this view (favorites refetched while a
    // thread opens) must not consume the default the thread just remembered.
    if (cursor.newChatEntered) {
      return { cursor, apply: null };
    }
    const fallback = threadSelectionMemory.getNewChatDefault();
    threadSelectionMemory.clearNewChatDefault();
    return {
      cursor: { restoredFor: null, observed: current, newChatEntered: true },
      apply: fallback && !sameSelection(current, fallback) ? fallback : null,
    };
  }

  // Entering threads from the new-chat view: what is selected now is the
  // default the next new chat starts from.
  threadSelectionMemory.rememberNewChatDefault(current);

  if (cursor.restoredFor === threadId) {
    // A change while this thread is open belongs to this thread only.
    if (cursor.observed && !sameSelection(cursor.observed, current)) {
      threadSelectionMemory.setThreadChoice(threadId, current);
    }
    return {
      cursor: { restoredFor: threadId, observed: current },
      apply: null,
    };
  }

  if (!ownThread) {
    return {
      cursor: { restoredFor: threadId, observed: current },
      apply: null,
    };
  }
  if (messages === undefined) {
    return { cursor, apply: null };
  }

  // Later passes compare against the selection before the restore, so the
  // restore's own (async) settings write reads as this thread's choice.
  const nextCursor = { restoredFor: threadId, observed: current };
  const target = threadSelectionTarget({
    threadId,
    messages,
    favorites: params.favorites,
    isUsableModel: params.isUsableModel,
  });
  if (!target || sameSkillAndModel(current, target)) {
    return { cursor: nextCursor, apply: null };
  }
  return { cursor: nextCursor, apply: target };
}
