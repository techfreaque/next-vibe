/**
 * What becomes of a turn whose server is gone. Everything is decided from the
 * rows the lost run saved: finished steps and tool results stay and are paid
 * once, the step that was cut runs again or goes on in its text.
 *
 *   last row                          what follows
 *   the question, a tool result       the next model step
 *   a tool call without a result      its receipt, else a plain failure; then
 *                                     the next model step
 *   a half-written answer             the same message goes on
 *   a finished answer                 nothing: the turn is complete
 */

import "server-only";

import { and, eq, gt, inArray, sql } from "drizzle-orm";
import { AI_RUN_ALIAS } from "next-vibe/agent/ai-stream/run/constants";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes, fail } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { CallbackMode } from "next-vibe/execute-tool/constants";
import { pendingCallResults } from "next-vibe/execute-tool/db";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { DefaultFolderId } from "../../../../core/execution-context";
import {
  chatMessages,
  type MessageMetadata,
  type ToolCall,
} from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import { createMessagesEmitter } from "../../../chat/threads/[threadId]/messages/emitter";
import { sanitizeToolCallForJsonb } from "../../../chat/threads/[threadId]/messages/repository/tool-call-jsonb";
import {
  LOST_RUN_MAX_AGE_MS,
  LOST_RUN_MAX_TAKEOVERS,
} from "../../stale-runs/constants";
import type { scopedTranslation } from "../../stale-runs/i18n";
import { settleLostSteps } from "../billing/lost-run-charge";
import { answerPrefix } from "../loop/resume-answer";
import {
  type AnswerRun,
  parseAnswerRun,
  type TurnRecord,
  type UnfinishedAnswer,
} from "../run-state/turn-record";
import { toolCallTarget } from "../tools/tool-failure-log";
import { isRepeatableCall } from "../tools/tool-work";
import { shownText } from "./shown-text";

type StaleRunT = ReturnType<typeof scopedTranslation.scopedT>["t"];

export type LostRunPlan =
  | {
      kind: "continue";
      leafMessageId: string;
      sequenceId: string | null;
      stepLimit: number;
      creditLimit: number;
      answer?: UnfinishedAnswer;
    }
  /** Nothing is owed any more: the answer is complete or waits for the person. */
  | { kind: "complete" }
  /** The person already wrote on: their message starts, this answer stays cut. */
  | { kind: "queue" }
  | { kind: "card"; reason: "too-old" | "repeated" };

interface LostRow {
  id: string;
  role: ChatMessageRole;
  parentId: string | null;
  sequenceId: string | null;
  content: string | null;
  createdAt: Date;
  updatedAt: Date;
  metadata: MessageMetadata | null;
  answerRun: AnswerRun | null;
}

interface LostRun {
  threadId: string;
  rootFolderId: DefaultFolderId;
  /** The message the turn starts from, and its record under the new run id. */
  startMessageId: string;
  record: TurnRecord;
  lastHeartbeatAt: Date | null;
  /** Rows that were still being written when the server was lost. */
  cutMessageIds: readonly string[];
  user: JwtPayloadType;
  locale: CountryLanguage;
  t: StaleRunT;
  logger: EndpointLogger;
}

/** The turn's rows in order, from the message it starts from to its last one. */
async function turnRows(run: LostRun): Promise<LostRow[]> {
  const path = await db.execute<{ id: string }>(sql`
    WITH RECURSIVE path AS (
      SELECT ${run.startMessageId}::uuid AS id, 0 AS depth
      UNION ALL
      SELECT child.id, path.depth + 1
      FROM path
      CROSS JOIN LATERAL (
        SELECT message.id FROM chat_messages message
        WHERE message.parent_id = path.id
          AND message.thread_id = ${run.threadId}
          AND message.created_at >= ${run.record.startedAt.toISOString()}::timestamp
          AND message.metadata->>'isQueued' IS DISTINCT FROM 'true'
        ORDER BY message.created_at DESC, message.id DESC LIMIT 1
      ) child
      WHERE path.depth < 10000
    )
    SELECT id FROM path ORDER BY depth`);
  const ids = path.rows.map(({ id }) => id);
  const rows = await db
    .select({
      id: chatMessages.id,
      role: chatMessages.role,
      parentId: chatMessages.parentId,
      sequenceId: chatMessages.sequenceId,
      content: chatMessages.content,
      createdAt: chatMessages.createdAt,
      updatedAt: chatMessages.updatedAt,
      metadata: chatMessages.metadata,
      answerRun: sql<
        string | null
      >`(${chatMessages.metadata}->'answerRun')::text`,
    })
    .from(chatMessages)
    .where(inArray(chatMessages.id, ids));
  const byId = new Map(rows.map((row) => [row.id, row]));
  return ids.flatMap((id) => {
    const row = byId.get(id);
    return row ? [{ ...row, answerRun: parseAnswerRun(row.answerRun) }] : [];
  });
}

/** Written after the server was lost: before that, it waits for the answer. */
async function wroteOn(run: LostRun, lastHeartbeatAt: Date): Promise<boolean> {
  const lostAt = new Date(
    Math.max(
      lastHeartbeatAt.getTime(),
      run.record.handedOverAt?.getTime() ?? 0,
    ),
  );
  const [message] = await db
    .select({ id: chatMessages.id })
    .from(chatMessages)
    .where(
      and(
        eq(chatMessages.threadId, run.threadId),
        eq(chatMessages.role, ChatMessageRole.USER),
        sql`${chatMessages.metadata}->>'isQueued' = 'true'`,
        gt(chatMessages.createdAt, lostAt),
      ),
    )
    .limit(1);
  return message !== undefined;
}

/** A call the lost run started and never got an answer for. */
function isOpenCall(call: ToolCall): boolean {
  const parkedElsewhere =
    (call.pendingCallId !== undefined && !call.pendingCallInline) ||
    call.remoteTaskId !== undefined;
  return (
    !call.error &&
    !parkedElsewhere &&
    (call.result === undefined || call.isPartial === true)
  );
}

function subAgentThread(call: ToolCall): string | null {
  const { result } = call;
  return call.toolName === AI_RUN_ALIAS ||
    toolCallTarget(call.toolName, call.args) === AI_RUN_ALIAS
    ? result !== null &&
      typeof result === "object" &&
      "threadId" in result &&
      typeof result.threadId === "string"
      ? result.threadId
      : null
    : null;
}

/** Never runs the call again itself: its receipt answers, or the model decides. */
async function settledCall(run: LostRun, call: ToolCall): Promise<ToolCall> {
  const closed = {
    ...call,
    isPartial: false,
    isInputStreaming: false,
    pendingCallInline: false,
  };
  if (call.pendingCallId && !run.user.isPublic) {
    const [receipt] = await db
      .select({
        status: pendingCallResults.status,
        output: pendingCallResults.output,
      })
      .from(pendingCallResults)
      .where(
        eq(pendingCallResults.callId, `${run.user.id}:${call.pendingCallId}`),
      );
    if (receipt?.status === "completed") {
      return { ...closed, status: "completed", result: receipt.output };
    }
  }
  const childThreadId = subAgentThread(call);
  const message = childThreadId
    ? run.t("interrupted.subAgentCut", { threadId: childThreadId })
    : call.isInputStreaming ||
        (await isRepeatableCall({
          toolName: call.toolName,
          targetToolName: toolCallTarget(call.toolName, call.args),
        }))
      ? run.t("interrupted.toolNotFinished")
      : run.t("interrupted.toolOutcomeUnknown");
  return {
    ...closed,
    status: "failed",
    result: undefined,
    error: fail({
      message,
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    }),
  };
}

async function settleOpenCalls(run: LostRun, rows: LostRow[]): Promise<number> {
  const emit = createMessagesEmitter(run.logger, run.user, run);
  let settled = 0;
  for (const row of rows) {
    const call = row.metadata?.toolCall;
    if (
      row.role !== ChatMessageRole.TOOL ||
      !call ||
      call.waitingForConfirmation ||
      !isOpenCall(call)
    ) {
      continue;
    }
    const toolCall = await settledCall(run, call);
    await db
      .update(chatMessages)
      .set({
        metadata: sql`jsonb_set(${chatMessages.metadata}, '{toolCall}', ${JSON.stringify(sanitizeToolCallForJsonb(toolCall))}::jsonb)`,
        updatedAt: new Date(),
      })
      .where(eq(chatMessages.id, row.id));
    row.metadata = { ...row.metadata, toolCall };
    emit("tool-result", {
      responseData: { messages: [{ id: row.id, metadata: { toolCall } }] },
    });
    settled++;
  }
  return settled;
}

/** A summary that was being written is dropped, the turn goes on without it. */
async function dropCutSummaries(run: LostRun): Promise<void> {
  if (run.cutMessageIds.length === 0) {
    return;
  }
  const failed = { isStreaming: false, compactingFailed: true };
  const dropped = await db
    .update(chatMessages)
    .set({
      metadata: sql`${chatMessages.metadata} || ${JSON.stringify(failed)}::jsonb`,
    })
    .where(
      and(
        inArray(chatMessages.id, [...run.cutMessageIds]),
        sql`${chatMessages.metadata}->>'isCompacting' = 'true'`,
      ),
    )
    .returning({ id: chatMessages.id });
  if (dropped.length > 0) {
    createMessagesEmitter(
      run.logger,
      run.user,
      run,
    )("compacting-done", {
      responseData: {
        messages: dropped.map(({ id }) => ({
          id,
          content: "",
          metadata: { isCompacting: true, ...failed },
        })),
      },
    });
  }
}

function isFinishedAnswer(row: LostRow): boolean {
  const finish = row.metadata?.finishReason;
  return (
    (row.answerRun !== null && row.metadata?.stepCreditCost !== undefined) ||
    (finish !== undefined && finish !== "interrupted")
  );
}

/** Keep what the reader has and give the row to the run that goes on with it. */
async function takeOverAnswer(
  run: LostRun,
  row: LostRow,
): Promise<UnfinishedAnswer> {
  const saved = row.content ?? "";
  const content = answerPrefix(
    await shownText({
      ...run,
      messageId: row.id,
      saved,
      savedAt: row.updatedAt,
    }),
  );
  await db
    .update(chatMessages)
    .set({
      content: content || null,
      metadata: sql`(coalesce(${chatMessages.metadata}, '{}'::jsonb) - 'finishReason' - 'isStreaming') || ${JSON.stringify({ answerRun: { runId: run.record.runId } })}::jsonb`,
      updatedAt: new Date(),
    })
    .where(eq(chatMessages.id, row.id));
  return { messageId: row.id, parentId: row.parentId, content };
}

export async function planLostRun(run: LostRun): Promise<LostRunPlan> {
  const { record } = run;
  if (
    !run.lastHeartbeatAt ||
    Date.now() - run.lastHeartbeatAt.getTime() > LOST_RUN_MAX_AGE_MS
  ) {
    return { kind: "card", reason: "too-old" };
  }
  if (record.takeovers > LOST_RUN_MAX_TAKEOVERS) {
    return { kind: "card", reason: "repeated" };
  }
  if (await wroteOn(run, run.lastHeartbeatAt)) {
    return { kind: "queue" };
  }
  await dropCutSummaries(run);
  const [start, ...written] = await turnRows(run);
  if (!start) {
    return { kind: "complete" };
  }
  const reopened = await settleOpenCalls(run, written);
  const steps = written.map((row) => ({
    id: row.id,
    createdAt: row.createdAt,
    answerRun: row.answerRun,
    stepCreditCost: row.metadata?.stepCreditCost ?? null,
    creditCost: row.metadata?.creditCost ?? null,
  }));
  const { credits, charged } = await settleLostSteps({
    rows: steps,
    model: record.model,
    user: run.user,
    locale: run.locale,
    logger: run.logger,
  });
  if (charged.length > 0) {
    createMessagesEmitter(
      run.logger,
      run.user,
      run,
    )("tokens-updated", {
      responseData: {
        messages: charged.map(({ messageId, creditCost }) => ({
          id: messageId,
          metadata: { creditCost },
        })),
      },
    });
  }

  const tip = written.at(-1);
  const call = tip?.metadata?.toolCall;
  const waitsForPerson = written.some(
    (row) => row.metadata?.toolCall?.waitingForConfirmation,
  );
  const summary = tip?.metadata?.isCompacting === true;
  if (
    waitsForPerson ||
    tip?.role === ChatMessageRole.ERROR ||
    (tip?.role === ChatMessageRole.ASSISTANT &&
      !summary &&
      isFinishedAnswer(tip)) ||
    (call?.callbackMode === CallbackMode.END_LOOP && reopened === 0)
  ) {
    return { kind: "complete" };
  }
  const finishedSteps = steps.filter(
    (step) => step.answerRun && step.stepCreditCost !== null,
  ).length;
  const plan = {
    kind: "continue" as const,
    leafMessageId: (tip ?? start).id,
    // A new answer starts its own group, the rest of one stays in its bubble.
    sequenceId: tip?.sequenceId ?? null,
    stepLimit:
      record.stepLimit > 0
        ? Math.max(1, record.stepLimit - finishedSteps)
        : record.stepLimit,
    creditLimit:
      record.creditLimit > 0
        ? Math.max(0.01, record.creditLimit - credits)
        : record.creditLimit,
  };
  if (tip?.role !== ChatMessageRole.ASSISTANT || summary) {
    return plan;
  }
  const answer = await takeOverAnswer(run, tip);
  return {
    ...plan,
    // An answer that starts again hangs off the same parent as before.
    leafMessageId: answer.content ? tip.id : (tip.parentId ?? start.id),
    answer,
  };
}
