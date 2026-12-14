import { NO_SKILL_ID } from "../../agent/skills/constants";

/**
 * Which model a revived turn runs on. The original turn already resolved its
 * model: the task may carry it, and an owned tool row in the same thread
 * recovers it when the task only kept a favorite id (prod X3eTHnJMuNVw-0Md:
 * "No model resolved" for favoriteId thea__hacker). Public callers, foreign
 * threads and tool rows from another thread never lend their model.
 */
export function recordedRevivalModel<M extends string>(input: {
  taskModelId: M | undefined;
  taskSkillId: string | undefined;
  toolRow: {
    threadId: string;
    model: M | null;
    skill: string | null;
  } | null;
  favoriteId: string | undefined;
  isPublic: boolean;
  threadOwnerId: string | null | undefined;
  userId: string | undefined;
  threadId: string;
}): { modelId: M; skillId: string } | null {
  const { toolRow } = input;
  const modelId = input.taskModelId ?? toolRow?.model ?? undefined;
  if (
    !modelId ||
    !input.favoriteId ||
    input.isPublic ||
    !input.userId ||
    input.threadOwnerId !== input.userId ||
    toolRow?.threadId !== input.threadId
  ) {
    return null;
  }
  return {
    modelId,
    skillId: input.taskSkillId ?? toolRow.skill ?? NO_SKILL_ID,
  };
}
