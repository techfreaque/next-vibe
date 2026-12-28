import "server-only";

/**
 * Whether a scheduled run has anything to work on. Checked before the model is
 * asked: a night on which nothing changed costs nothing.
 */
import type { WidgetData } from "next-vibe/core/utils/json";

import {
  dreamInput,
  dreamProgress,
  isDreamRun,
} from "../../../cortex/dream/input";

export interface ScheduledRun {
  userId: string | null;
  taskInput: Record<string, WidgetData>;
}

/**
 * True when the Dreamer has read everything there is. A run with instructions
 * of its own always goes ahead: what it needs is up to them.
 */
export async function hasNothingNew(
  { userId, taskInput: { skill, prompt } }: ScheduledRun,
  now: Date,
): Promise<boolean> {
  if (
    userId === null ||
    typeof skill !== "string" ||
    typeof prompt !== "string" ||
    !isDreamRun({ skill, prompt })
  ) {
    return false;
  }
  const { items } = await dreamInput(
    userId,
    await dreamProgress(userId, now),
    now,
  );
  return items.length === 0;
}
