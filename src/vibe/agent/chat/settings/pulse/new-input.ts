import "server-only";

/**
 * Whether the nightly memory run has anything to work on. Checked before the
 * model is asked: a night on which nothing changed costs nothing.
 */
import { CORTEX_DREAM_RUN_ALIAS } from "../../../cortex/dream/constants";
import { dreamInput, dreamProgress } from "../../../cortex/dream/input";

export interface ScheduledRun {
  routeId: string;
  userId: string | null;
}

/** True when the memory run has read everything there is. */
export async function hasNothingNew(
  { routeId, userId }: ScheduledRun,
  now: Date,
): Promise<boolean> {
  if (userId === null || routeId !== CORTEX_DREAM_RUN_ALIAS) {
    return false;
  }
  const { items } = await dreamInput(
    userId,
    await dreamProgress(userId, now),
    now,
  );
  return items.length === 0;
}
