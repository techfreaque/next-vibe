import type { ChatModelId } from "../../ai-stream/models";
import { parseSkillId } from "../../chat/slugify";

/** A saved slot as the rule sees it: list cards and stored rows both fit. */
export interface SavedSlot {
  /** Slug, row id, or a guest's local id. */
  id: string;
  /** Row id when `id` is the slug. */
  rowId?: string;
  /** Merged "skill__variant". */
  skillId: string;
  modelId: ChatModelId | null;
}

/**
 * The saved slot a stored favorite id means, null when nothing is saved under
 * it: the slot was deleted, or the account picked a mode before it had any.
 * Accounts saved before this rule can hold a merged "skill__variant" there.
 */
export function findSlot<Slot extends SavedSlot>(
  slots: readonly Slot[],
  id: string | null | undefined,
): Slot | null {
  if (!id) {
    return null;
  }
  return (
    slots.find((slot) => slot.id === id || slot.rowId === id) ??
    slots.find((slot) => slot.skillId === id) ??
    null
  );
}

/**
 * Which saved slot a chat uses. The composer and the run both ask here, so
 * the settings a chat shows are the settings its next message gets.
 *
 * 1. The slot the chat remembers, as long as it exists and is still of the
 *    chat's skill.
 * 2. In a new chat only: the slot picked in the account, same condition.
 *    An existing chat never looks at the account: a pick made elsewhere must
 *    not change it.
 * 3. The only saved slot with exactly this skill, variant and model. With two
 *    of them nothing says which one is meant.
 * 4. None: the skill's own settings apply.
 */
export function pickSlot<Slot extends SavedSlot>(params: {
  slots: readonly Slot[];
  rememberedId: string | null | undefined;
  /** Pass it for a new chat only. */
  accountId: string | null | undefined;
  /** Merged "skill__variant" of the turn; null when it names none. */
  skill: string | null | undefined;
  /** undefined = the chat fixes no model; null = a model unknown here. */
  modelId: ChatModelId | null | undefined;
}): Slot | null {
  const { slots, rememberedId, accountId, skill, modelId } = params;
  const base = skill ? parseSkillId(skill).skillId : null;
  for (const id of [rememberedId, accountId]) {
    const slot = findSlot(slots, id);
    if (
      slot &&
      (base === null || parseSkillId(slot.skillId).skillId === base)
    ) {
      return slot;
    }
  }
  if (!skill || modelId === null) {
    return null;
  }
  const fitting = slots.filter(
    (slot) =>
      slot.skillId === skill &&
      (modelId === undefined || slot.modelId === modelId),
  );
  return fitting.length === 1 ? (fitting[0] ?? null) : null;
}
