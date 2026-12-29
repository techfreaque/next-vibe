/**
 * When a media call stops holding on to whoever waits for it.
 *
 * A provider can keep an accepted job queued for a long time: ModelsLab held a
 * z-image-base image for 35 minutes with the browser waiting (prod 2026-12-26),
 * and a scheduled run waited inside generate_video until its own 30-minute
 * limit killed the whole turn, clip included (prod 2026-12-24). The job is never
 * given up here. Past the usual time of its kind the call lets the waiter go
 * and the result arrives later: Studio saves it to the history, a scheduled run
 * is woken up with it.
 */

import "server-only";

import type { CreateKind } from "next-vibe/agent/media/media-studio/create-kinds";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

const MINUTE_MS = 60_000;

/**
 * Well past a normal job of each kind: images take about 35 s, clips and songs
 * up to about 6 minutes. Speech and transcripts have no queued provider jobs.
 */
const SLOW_AFTER_MS: Partial<Record<CreateKind, number>> = {
  image: 2 * MINUTE_MS,
  sound: 2 * MINUTE_MS,
  video: 10 * MINUTE_MS,
  music: 10 * MINUTE_MS,
};

/** Calls `onSlow` once when the job is slow for its kind; returns the stop. */
export function onSlowMediaJob(
  kind: CreateKind,
  onSlow: () => void,
): () => void {
  const afterMs = SLOW_AFTER_MS[kind];
  if (afterMs === undefined) {
    return (): void => undefined;
  }
  const timer = setTimeout(onSlow, afterMs);
  return (): void => clearTimeout(timer);
}

/**
 * A scheduled run has nobody who could move the slow call to the background, so
 * it moves itself: the same wake-up conversion the chat's control tool uses (the
 * job keeps running, the turn ends, the thread resumes with the result). In a
 * live chat the person decides.
 */
export function moveSlowCallToBackground(params: {
  toolExecutionContext: ToolExecutionContext;
  user: JwtPayloadType;
  logger: EndpointLogger;
}): void {
  const { toolExecutionContext, user, logger } = params;
  const { cronTaskId, threadId, callerToolCallId } = toolExecutionContext;
  if (!cronTaskId || !threadId || !callerToolCallId || user.isPublic) {
    return;
  }
  void import("next-vibe/execute-tool/repository/control-signals")
    .then(({ ControlSignals }) =>
      ControlSignals.deliver(callerToolCallId, "wakeUp", user, logger),
    )
    .catch((error: Error) => {
      logger.error(
        "[MediaStudio] Could not move the slow call to the background",
        {
          taskId: cronTaskId,
          error: error.message,
        },
      );
    });
}
