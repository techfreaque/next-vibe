/**
 * How a run learns that its wakeUp call on a connected instance is answered.
 *
 * The result can arrive in another process than the one that waits, and the
 * thread answers it there. That process says so once its follow-up turn, and
 * the calls this turn started, are over. Same primitive as ResultSignals,
 * which only says that the result is there.
 */

import "server-only";

import { eq } from "drizzle-orm";
import { z } from "zod";

import { chatThreads } from "../../agent/chat/db";
import { ThreadStreamingState } from "../../agent/chat/enum";
import { onRunHeartbeat } from "../../core/run-liveness";
import { parseError } from "../../core/utils/parse-error";
import { db } from "../../database";
import type { JwtPayloadType } from "../../identity/auth/types";
import type { EndpointLogger } from "../../logger/types";
import {
  KeyedRemoteSignal,
  type KeyedSignalRef,
} from "../../realtime/server/keyed-signal";
import { cronTasks } from "../../tasks/cron/db";
import executeDefinition from "../definition";
import {
  type FollowUpTurn,
  followUpTurnSchema,
  type WakeUpWatch,
  watchesOf,
} from "./background-calls";
import { PARKED_RESUME_TASK_PREFIX } from "./task-id";

const answeredSchema = z.object({
  callId: z.string(),
  turns: z.array(followUpTurnSchema),
});

function answeredRef(callId: string): KeyedSignalRef {
  return {
    endpoint: executeDefinition.POST,
    eventName: "wake-up-answered",
    key: callId,
  };
}

/** Tells whoever waits for the call that the thread has answered it. */
export function announceAnswered(
  callId: string,
  turns: readonly FollowUpTurn[],
  user: JwtPayloadType,
  logger: EndpointLogger,
): void {
  KeyedRemoteSignal.deliver({
    ref: answeredRef(callId),
    payload: { callId, turns: turns.map((turn) => ({ ...turn })) },
    user,
    logger,
  });
}

/**
 * Lets work that outlives its turn learn that the chat was stopped: the Stop
 * announces the parked call before the work has a result.
 */
export function onParkedCallOver(
  callId: string,
  user: JwtPayloadType,
  logger: EndpointLogger,
  listener: () => void,
): () => void {
  const subscription = KeyedRemoteSignal.subscribe({
    ref: answeredRef(callId),
    user,
    parse: (payload) => {
      const parsed = answeredSchema.safeParse(payload);
      return parsed.success && parsed.data.callId === callId
        ? parsed.data
        : null;
    },
    logger,
  });
  void subscription.signal.then(listener);
  return () => subscription.cancel();
}

/** Whether nothing will answer the call any more: stopped, taken over or lost. */
export async function isOverWithoutAnswer(
  callId: string,
  threadId: string,
): Promise<boolean> {
  const [parked] = await db
    .select({
      input: cronTasks.taskInput,
      enabled: cronTasks.enabled,
    })
    .from(cronTasks)
    .where(eq(cronTasks.id, `${PARKED_RESUME_TASK_PREFIX}${callId}`))
    .limit(1);
  const stillExpected =
    parked !== undefined && (parked.enabled || !parked.input["wakeUpStatus"]);
  if (stillExpected) {
    return false;
  }
  const [thread] = await db
    .select({ state: chatThreads.streamingState })
    .from(chatThreads)
    .where(eq(chatThreads.id, threadId))
    .limit(1);
  return !thread || thread.state === ThreadStreamingState.IDLE;
}

/**
 * Lets the runs of this process that watch the thread wait for the call. Call
 * it before the request leaves: an answer nobody listens for is gone.
 * `withdrawn` ends the wait when the running turn takes the result itself.
 */
export async function watchRemoteWakeUp(call: {
  callId: string;
  threadId: string | undefined;
  withdrawn: Promise<void>;
  user: JwtPayloadType;
  logger: EndpointLogger;
}): Promise<void> {
  const { threadId } = call;
  if (threadId === undefined) {
    return;
  }
  await Promise.all(
    watchesOf(threadId).map((watch) => {
      const { listening, answered } = waitForAnswer(watch, {
        ...call,
        threadId,
      });
      watch.add(answered);
      return listening;
    }),
  );
}

function waitForAnswer(
  watch: WakeUpWatch,
  call: {
    callId: string;
    threadId: string;
    withdrawn: Promise<void>;
    user: JwtPayloadType;
    logger: EndpointLogger;
  },
): { listening: Promise<void>; answered: Promise<void> } {
  const { callId, threadId, withdrawn, user, logger } = call;
  const subscription = KeyedRemoteSignal.subscribe({
    ref: answeredRef(callId),
    user,
    parse: (payload) => {
      const parsed = answeredSchema.safeParse(payload);
      return parsed.success && parsed.data.callId === callId
        ? parsed.data.turns
        : null;
    },
    logger,
  });

  // No answer is announced when the answering process dies.
  // Twice in a row, as a revival claims the thread a moment after its result.
  const over = Promise.withResolvers<void>();
  let quietChecks = 0;
  const stopChecking = onRunHeartbeat(() => {
    void isOverWithoutAnswer(callId, threadId)
      .then((isOver) => {
        quietChecks = isOver ? quietChecks + 1 : 0;
        if (quietChecks >= 2) {
          over.resolve();
        }
        return undefined;
      })
      .catch((error: Error) => {
        logger.warn("[WakeUp] Could not check a remote call for its answer", {
          callId,
          error: parseError(error).message,
        });
      });
  });

  const answered = Promise.race([
    subscription.signal.then((turns) => {
      for (const turn of turns) {
        watch.note(turn);
      }
      return undefined;
    }),
    withdrawn,
    over.promise,
    watch.closed,
  ]).finally(() => {
    stopChecking();
    subscription.cancel();
  });
  return {
    // A lost hub leaves the check above, so it must not hold the call back.
    listening: Promise.race([
      subscription.ready,
      subscription.lost.then(() => undefined),
    ]),
    answered,
  };
}
