import "server-only";

/**
 * Whether a scheduled run has anything to work on. Checked before the model is
 * asked: a night on which nothing changed costs nothing.
 */
import type { WidgetData } from "next-vibe/core/utils/json";

import { AI_RUN_ALIAS } from "../../../ai-stream/run/constants";
import { CORTEX_DREAM_RUN_ALIAS } from "../../../cortex/dream/constants";
import {
  dreamInput,
  dreamProgress,
  isDreamRun,
} from "../../../cortex/dream/input";

export interface ScheduledRun {
  routeId: string;
  userId: string | null;
  taskInput: Record<string, WidgetData>;
}

/** The Dreamer with its own instructions, by its route or as an AI run. */
function isMemoryRun({
  routeId,
  taskInput: { skill, prompt },
}: ScheduledRun): boolean {
  return (
    routeId === CORTEX_DREAM_RUN_ALIAS ||
    (routeId === AI_RUN_ALIAS &&
      typeof skill === "string" &&
      typeof prompt === "string" &&
      isDreamRun({ skill, prompt }))
  );
}

/**
 * True when the Dreamer has read everything there is. A run with instructions
 * of its own always goes ahead: what it needs is up to them.
 */
export async function hasNothingNew(
  task: ScheduledRun,
  now: Date,
): Promise<boolean> {
  const { userId } = task;
  if (userId === null || !isMemoryRun(task)) {
    return false;
  }
  const { items } = await dreamInput(
    userId,
    await dreamProgress(userId, now),
    now,
  );
  return items.length === 0;
}
