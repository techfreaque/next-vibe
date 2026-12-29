/**
 * Inbound tool-execute-result handler and revival logic. Extracted from
 * RouteExecuteRepository to isolate DB/drizzle/cron imports from index.ts.
 */

import "server-only";

import { and, desc, eq, lt, notExists, sql as sqlFn } from "drizzle-orm";
import { z } from "zod";

import { chatMessages, chatThreads } from "../../agent/chat/db";
import {
  type CountryLanguage,
  defaultLocale,
} from "../../core/i18n/core/config";
import type { RemoteEventHandlerProps } from "../../core/route/handler-realtime";
import { type WidgetData, WidgetDataSchema } from "../../core/utils/json";
import { db } from "../../database";
import type { JwtPrivatePayloadType } from "../../identity/auth/types";
import type { EndpointLogger } from "../../logger/types";
import { cronTasks, dbUserIdToOwner } from "../../tasks/cron/db";
import { resolveTaskOwnerUser } from "../../tasks/cron/resolve-task-user";
import { CallbackMode } from "../constants";
import { pendingCallResults } from "../db";
import type executeDefinition from "../definition";
import { TaskCompletion } from "./completion";
import { pendingResultKey } from "./inbound-guards";
import { PendingCalls } from "./pending-calls";
import { ResultSignals } from "./result-signals";
import { PARKED_RESUME_TASK_PREFIX } from "./task-id";

/**
 * Restart-safe revival fallback: when no in-memory pending call exists (the
 * requester process restarted), find the parked tool message that stored this
 * callId and revive from its persisted metadata. resume-stream reconstructs the
 * remaining context (skill/favorite/leaf) from the thread itself.
 *
 * WAKE_UP is correct by construction here: revival only targets PARKED
 * messages — wakeUp dispatches (./remote.ts), the WAIT auto-upgrade, and
 * await-task parks (await-task/repository.ts) all want exactly this
 * deferred-insert + revival-ack treatment. Detach never stores a callId —
 * its no-revival contract survives requester restarts. An inline WAIT stores
 * its anchor with pendingCallInline=true (the stream is live and blocked in
 * PendingCalls.awaitResult): those are skipped — the durable handoff row
 * written by handleToolResult delivers the result to the live waiter, and
 * reviving would double-deliver.
 *
 * Scoped to `userId` (the account whose connection delivered the result):
 * only tool messages in THAT user's threads are candidates, and the revival
 * runs as the thread owner — never as the wire-influenced message authorId.
 */
export async function reviveFromToolMessage(
  callId: string,
  status: "completed" | "failed",
  output: Record<string, WidgetData> | null,
  logger: EndpointLogger,
  userId: string,
): Promise<void> {
  // Deterministic callIds (fixture mode strips the random tail) recur across
  // streams, so several historical tool messages can carry this pendingCallId.
  // Newest-first + skip already-settled messages targets the CURRENTLY parked
  // dispatch instead of no-op-reviving a stale thread from an earlier run.
  const candidates = (
    await db
      .select({ message: chatMessages })
      .from(chatMessages)
      .innerJoin(chatThreads, eq(chatThreads.id, chatMessages.threadId))
      .where(
        and(
          eq(chatThreads.userId, userId),
          sqlFn`${chatMessages.metadata}->'toolCall'->>'pendingCallId' = ${callId}`,
        ),
      )
      .orderBy(desc(chatMessages.createdAt))
      .limit(5)
  ).map((r) => r.message);
  const msg =
    candidates.find((m) => {
      const s = m.metadata?.toolCall?.status;
      return s !== "completed" && s !== "failed";
    }) ?? candidates[0];
  if (msg?.metadata?.toolCall?.pendingCallInline === true) {
    logger.debug(
      "[RouteExecute] tool-execute-result: anchor belongs to a LIVE inline WAIT — handoff row delivers, skipping revival",
      { callId, toolMessageId: msg.id },
    );
    return;
  }
  if (!msg?.authorId || msg.authorId === "local") {
    logger.debug(
      "[RouteExecute] tool-execute-result: no pending call and no revivable tool message — dropped",
      { callId },
    );
    return;
  }

  // Owner = the thread owner (enforced by the join above), not authorId.
  const ownerCtx = await resolveTaskOwnerUser(
    dbUserIdToOwner(userId),
    defaultLocale,
    logger,
  );
  if (!ownerCtx) {
    return;
  }

  await TaskCompletion.handle({
    toolMessageId: msg.id,
    threadId: msg.threadId,
    callbackMode: CallbackMode.WAKE_UP,
    status,
    output,
    taskId: callId,
    modelId: msg.model,
    ownerUser: ownerCtx.user,
    logger,
    directResumeLocale: defaultLocale,
    abortSignal: new AbortController().signal,
    subAgentDepth: 0,
  });
}

/**
 * Validate and apply an inbound tool-execute-result wire payload.
 * Completes the pending-call registry entry so the blocked
 * PendingCalls.awaitResult() call resumes.
 */
export async function handleToolResult(
  props: RemoteEventHandlerProps<
    typeof executeDefinition.POST,
    "tool-execute-result"
  >,
): Promise<void> {
  const { responseData, logger } = props;
  const { taskId, result, hint } = responseData;
  if (!taskId) {
    logger.warn("[RouteExecute] tool-execute-result: missing taskId — dropped");
    return;
  }
  const deliveredMedia = z
    .object({
      mediaReceiptId: z.uuid(),
      mediaResult: WidgetDataSchema,
    })
    .safeParse(result);
  // A negotiated media result carries its durable delivery receipt.
  let output = PendingCalls.toOutputObject(
    deliveredMedia.success ? deliveredMedia.data.mediaResult : result,
  );
  // Explicit wire status; hint-presence fallback only for peers on the old
  // wire shape (a success carrying a hint is misread as failed there).
  const status: "completed" | "failed" =
    responseData.status ?? (hint ? "failed" : "completed");
  // Failure fidelity: emitToolResult carries the peer's fail() message in
  // `hint` (result is null on failure). Surface it as output.message so the
  // requester's WAIT/inline mapping shows the REAL remote error instead of
  // an opaque "Tool Not Found".
  if (status === "failed" && hint && output?.["message"] === undefined) {
    output = { ...(output ?? {}), message: hint };
  }

  if (deliveredMedia.success) {
    const { PeerMediaDelivery } = await import("./peer-media-delivery");
    await PeerMediaDelivery.acceptResult({
      callId: taskId,
      receiptId: deliveredMedia.data.mediaReceiptId,
      instanceId: props.originInstanceId,
      status,
      output,
      user: props.user,
      locale: props.locale,
      logger,
    });
    return;
  }
  await settleRemoteCallResult({
    callId: taskId,
    status,
    output,
    hint,
    user: props.user,
    locale: props.locale,
    logger,
  });
}

/**
 * Settle a dispatched remote call with its outcome: the ONE path every way a
 * remote call can end goes through (the peer's tool-execute-result, or a
 * failure this side establishes, e.g. the peer's socket gone), so WAIT,
 * END_LOOP, DETACH, WAKE_UP and await-task parks all resume the same way
 * whoever settled them.
 */
export async function settleRemoteCallResult(params: {
  callId: string;
  status: "completed" | "failed";
  output: Record<string, WidgetData> | null;
  hint?: string;
  /** The account the call belongs to (the wire user for peer results). */
  user: JwtPrivatePayloadType;
  locale: CountryLanguage;
  logger: EndpointLogger;
}): Promise<void> {
  const { callId, status, output, hint, user, locale, logger } = params;
  // Publish the result to the dispatching call's pub/sub channel FIRST. The
  // dispatcher subscribed INLINE when it sent the request (ResultSignals) — the
  // bus crosses PROCESSES (proxy ↔ app; a test harness running the loop out of
  // the server process), so this resolves the waiter wherever it lives, without
  // relying on the in-memory PendingCalls being in THIS process.
  ResultSignals.deliver(callId, { status, output, hint }, user, logger);

  // User-scoped: a peer of account A must never resolve account B's call.
  const outcome = PendingCalls.complete(callId, { status, output }, user.id);
  if (outcome.kind === "foreign") {
    logger.warn(
      "[RouteExecute] tool-execute-result: pending call belongs to another user — dropped",
      { callId, userId: user.id },
    );
    return;
  }

  // The receiver relays its execute() data ({ result: <tool output> }); the
  // WAIT path peels that wrapper in remote.ts. Parked/revived tool messages
  // store the output verbatim, so peel it for them here — otherwise the
  // stored result nests one level too deep ({ result: { result: ... } }).
  const storedOutput: Record<string, WidgetData> | null =
    status === "completed" ? PendingCalls.peelReceiverEnvelope(output) : output;

  if (
    outcome.kind === "unknown" ||
    (outcome.kind === "completed" &&
      (outcome.threadId !== null || outcome.toolMessageId !== null))
  ) {
    // Keep an acknowledged result recoverable if this process exits before
    // the asynchronous park revival. WAIT starts with a null threadId and
    // can still park on its tool message after the inline window ends.
    await db
      .insert(pendingCallResults)
      .values({ callId: pendingResultKey(user.id, callId), status, output })
      .onConflictDoNothing()
      .catch((err: Error) => {
        logger.warn("[RouteExecute] failed to persist detached tool result", {
          callId,
          error: err.message,
        });
      });
    // A parked turn may outlive the handoff's ordinary retention window.
    // Keep its result until the owning park has been settled or removed.
    void db
      .delete(pendingCallResults)
      .where(
        and(
          lt(
            pendingCallResults.createdAt,
            sqlFn`CASE WHEN ${pendingCallResults.mediaReceiptId} IS NULL
              THEN now() - interval '1 hour' ELSE now() - interval '7 days' END`,
          ),
          notExists(
            db
              .select({ id: cronTasks.id })
              .from(cronTasks)
              .where(
                and(
                  eq(
                    cronTasks.id,
                    sqlFn`${PARKED_RESUME_TASK_PREFIX} || split_part(${pendingCallResults.callId}, ':', 2)`,
                  ),
                  sqlFn`${cronTasks.userId}::text = split_part(${pendingCallResults.callId}, ':', 1)`,
                  eq(cronTasks.enabled, false),
                  sqlFn`${cronTasks.taskInput}->>'wakeUpStatus' IS NULL`,
                ),
              ),
          ),
        ),
      )
      .catch(() => undefined);
  }

  if (outcome.kind === "completed") {
    // WAIT/END_LOOP callers are already unblocked by PendingCalls.complete's
    // waiters. A wakeUp (or auto-upgraded WAIT) has a parked resume-stream
    // task — enable+fire it asynchronously so remote-event-bridge/POST acks
    // delivery immediately instead of holding the HTTP POST open across an
    // unbounded resumed AI turn (prod 2026-12-14 y02TJwgC94BWAA_- /
    // _8wYN043PtjpiWpB: 90s default route timeout). Detach has no parked task.
    void TaskCompletion.enableAndFireParkedResumeTask({
      taskId: callId,
      status,
      output: storedOutput,
      locale,
      logger,
      abortSignal: new AbortController().signal,
      expectedUserId: user.id,
    })
      .then((firedParked) =>
        // DETACH has no revival, so nothing else sees its failure here. An
        // inline WAIT answers its own loop, which logs it.
        status === "failed" && !firedParked && outcome.toolMessageId
          ? TaskCompletion.logFailedOutcome({
              toolMessageId: outcome.toolMessageId,
              output,
              taskId: callId,
              onlyMode: CallbackMode.DETACH,
              logger,
            })
          : undefined,
      )
      .catch((err: Error) => {
        logger.error(
          "[RouteExecute] tool-execute-result: parked revival failed",
          { callId, error: err.message },
        );
      });
    return;
  }

  if (outcome.kind === "unknown") {
    // Parked-thread wakeUp: revive the thread asynchronously after the
    // durable result row has committed so the bridge POST acks delivery
    // immediately without blocking on the resumed AI turn. The parked
    // resume task carries the full revival context and survives restarts
    // (the process that parked it may be gone); the tool message anchor is
    // the fallback when nothing was parked.
    void TaskCompletion.enableAndFireParkedResumeTask({
      taskId: callId,
      status,
      output: storedOutput,
      locale,
      logger,
      abortSignal: new AbortController().signal,
      expectedUserId: user.id,
    })
      .then(async (firedParked) =>
        firedParked
          ? undefined
          : reviveFromToolMessage(
              callId,
              status,
              storedOutput,
              logger,
              user.id,
            ),
      )
      .catch((err: Error) => {
        logger.error(
          "[RouteExecute] tool-execute-result: fallback revival failed",
          { callId, error: err.message },
        );
      });
  }
}
