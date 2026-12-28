import "server-only";

import { sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import { z } from "zod";

import type { AgentMeta } from "../../ai-stream/providers/native-agent/runtime/meta";
import {
  openNativeWorkerJournal,
  storedNativeWorkerTargets,
} from "../../ai-stream/providers/native-agent/supervision/client";
import { nativeWorkspaceRoot } from "../../ai-stream/providers/native-agent/workspace";
import {
  STEP_INTERRUPTED,
  STEP_REPLACED,
  STEP_STOPPED_BY_USER,
  StreamErrorType,
} from "../../ai-stream/repository/core/constants";
import { aiRunNames } from "../../ai-stream/run/names/db";
import { chatMessages, chatThreads } from "../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../chat/enum";
import { agentEnv } from "../../env";
import { stripThinkTags } from "../../text-to-speech/content-processing";
import { AgentStatus } from "../enum";

const recoveryCursor = z.object({
  runId: z.uuid(),
  attempt: z.union([z.literal(0), z.literal(1)]),
});

export function currentNativeLast(
  saved: AgentMeta,
  threadId?: string,
): AgentMeta["last"] {
  const { last, startedAt } = saved;
  if (
    !last ||
    (threadId && threadId !== saved.threadId) ||
    (last.status === AgentStatus.COMPLETED && !last.message.trim())
  ) {
    return undefined;
  }
  const finished = Date.parse(last.finishedAt);
  return Number.isFinite(finished) &&
    (!startedAt || finished >= Date.parse(startedAt))
    ? last
    : undefined;
}

/** Read only terminal evidence that can be attributed to this named launch. */
export async function readNativeLast(
  ownerId: string,
  threadId: string,
  saved: AgentMeta,
): Promise<AgentMeta["last"]> {
  const started = Date.parse(saved.startedAt ?? "");
  if (!saved.nativeName || !Number.isFinite(started)) {
    return undefined;
  }
  const cachedEnd = Date.parse(saved.last?.finishedAt ?? "");
  const since = new Date(started).toISOString();
  const until =
    saved.threadId === threadId && cachedEnd >= started
      ? new Date(cachedEnd).toISOString()
      : null;

  const { rows } = await db.execute<{
    id: string;
    parentId: string | null;
    sequenceId: string | null;
    role: ChatMessageRole.ASSISTANT | ChatMessageRole.ERROR;
    content: string | null;
    error: string | null;
    errorType: string | null;
    finishReason: string | null;
    recovery: z.input<typeof recoveryCursor> | null;
    updatedAt: Date | string;
    promptCount: number;
    promptId: string | null;
    promptParentId: string | null;
    priorId: string | null;
    linkedAssistant: boolean;
  }>(sql`
    WITH RECURSIVE bound AS (
      SELECT t.id FROM ${aiRunNames} n
      JOIN ${chatThreads} t ON t.id = n.thread_id AND t.user_id = n.owner_id
      WHERE n.owner_id = ${ownerId} AND n.name = ${saved.nativeName}
        AND t.id = ${threadId} AND t.streaming_state = ${ThreadStreamingState.IDLE}
        AND t.streaming_run_id IS NULL AND t.origin_instance_id IS NULL AND t.loop_instance_id IS NULL
    ), prior AS (
      SELECT m.id FROM ${chatMessages} m JOIN bound ON bound.id = m.thread_id
      WHERE m.created_at < ${since}::timestamp
        AND m.metadata->>'isQueued' IS DISTINCT FROM 'true'
      ORDER BY m.created_at DESC, m.id DESC LIMIT 1
    ), prompts AS (
      SELECT m.id, m.parent_id FROM ${chatMessages} m JOIN bound ON bound.id = m.thread_id
      WHERE m.role = ${ChatMessageRole.USER} AND m.author_id = ${ownerId}
        AND m.created_at >= ${since}::timestamp
        AND (${until}::timestamp IS NULL OR m.created_at <= ${until}::timestamp)
        AND m.metadata->>'isQueued' IS DISTINCT FROM 'true'
        AND m.metadata->>'nativeSteerRun' IS NULL
      ORDER BY m.created_at, m.id LIMIT 2
    ), candidates AS (
      SELECT m.id, m.parent_id, m.sequence_id, m.role, m.content, m.error_message,
        m.error_type, m.metadata, m.updated_at
      FROM ${chatMessages} m JOIN bound ON bound.id = m.thread_id
      WHERE m.created_at >= ${since}::timestamp
        AND (${until}::timestamp IS NULL OR m.created_at <= ${until}::timestamp)
        AND (m.role = ${ChatMessageRole.ERROR}
          OR (m.role = ${ChatMessageRole.ASSISTANT}
            AND (${saved.model ?? null}::text IS NULL OR m.model = ${saved.model ?? null})
            AND m.metadata->>'isStreaming' IS DISTINCT FROM 'true'
            AND m.metadata->>'isCompacting' IS DISTINCT FROM 'true'
            AND (m.metadata->>'finishReason' IN ('stop', 'other', 'error', ${STEP_STOPPED_BY_USER}, ${STEP_REPLACED}, ${STEP_INTERRUPTED}) OR m.metadata ? 'nativeRecovery')))
      LIMIT 3
    ), error_parents (error_id, parent_id, sequence_id) AS (
      -- Walk only the recorded parent path. UNION deduplicates a corrupt cycle
      -- without a depth limit, and each tool must belong to one sequence.
      SELECT id, parent_id, sequence_id FROM candidates WHERE role = ${ChatMessageRole.ERROR}
      UNION
      SELECT p.error_id, m.parent_id, coalesce(p.sequence_id, m.sequence_id)
      FROM error_parents p
      JOIN ${chatMessages} m ON m.id = p.parent_id
      JOIN bound ON bound.id = m.thread_id
      WHERE m.role = ${ChatMessageRole.TOOL} AND m.parent_id IS NOT NULL
        AND m.sequence_id IS NOT NULL
        AND (p.sequence_id IS NULL OR p.sequence_id = m.sequence_id)
        AND m.created_at >= ${since}::timestamp
        AND (${until}::timestamp IS NULL OR m.created_at <= ${until}::timestamp)
    )
    SELECT m.id, m.parent_id AS "parentId", m.sequence_id AS "sequenceId",
      m.role, m.content, m.error_message AS error, m.error_type AS "errorType",
      m.metadata->>'finishReason' AS "finishReason", m.metadata->'nativeRecovery' AS recovery,
      m.updated_at AS "updatedAt", (SELECT count(*)::int FROM prompts) AS "promptCount",
      (SELECT id FROM prompts LIMIT 1) AS "promptId",
      (SELECT parent_id FROM prompts LIMIT 1) AS "promptParentId", (SELECT id FROM prior) AS "priorId",
      EXISTS (
        SELECT 1 FROM error_parents p
        JOIN candidates a ON a.id = p.parent_id AND a.role = ${ChatMessageRole.ASSISTANT}
        WHERE p.error_id = m.id
          AND (p.sequence_id = a.sequence_id OR (p.parent_id = m.parent_id
            AND (p.sequence_id IS NULL OR a.sequence_id IS NULL)))
      ) AS "linkedAssistant"
    FROM candidates m
  `);
  const assistant = rows.find((row) => row.role === ChatMessageRole.ASSISTANT);
  const errorRow = rows.find((row) => row.role === ChatMessageRole.ERROR);
  const head = errorRow ?? assistant;
  if (
    !head ||
    head.promptCount > 1 ||
    (rows.length > 1 &&
      (rows.length > 2 || !assistant || !errorRow?.linkedAssistant))
  ) {
    return undefined;
  }

  const cursor = recoveryCursor.safeParse(assistant?.recovery).data;
  const target =
    cursor &&
    storedNativeWorkerTargets(
      nativeWorkspaceRoot(agentEnv.NATIVE_AGENT_WORKSPACE_ROOT),
      { ownerKey: ownerId, threadId, runId: cursor.runId },
    ).find(({ key }) => key.attempt === cursor.attempt);
  const journal = target && openNativeWorkerJournal(target);
  let terminal;
  try {
    const launch = journal?.appRun();
    if (
      launch &&
      launch.createdAt >= started &&
      (until === null || launch.createdAt <= cachedEnd) &&
      launch.chat?.sequenceId === assistant?.sequenceId
    ) {
      terminal = journal?.terminal();
    }
  } finally {
    journal?.close();
  }
  // Legacy launch metadata has no run ID. Require a single terminal candidate
  // on the launch prompt or pre-launch head unless its worker proves identity.
  if (
    !terminal &&
    ((head.promptId === null && (!errorRow || until === null)) ||
      (head.promptId !== null && head.promptParentId !== head.priorId) ||
      (assistant ?? head).parentId !== (head.promptId ?? head.priorId))
  ) {
    return undefined;
  }
  const failed =
    terminal?.status === "failed" ||
    terminal?.status === "resume-mismatch" ||
    assistant?.finishReason === "error";
  const interrupted =
    terminal?.status === "interrupted" ||
    terminal?.status === "lost" ||
    head.errorType === StreamErrorType.STREAM_INTERRUPTED ||
    assistant?.finishReason === "other" ||
    assistant?.finishReason === STEP_STOPPED_BY_USER ||
    assistant?.finishReason === STEP_REPLACED ||
    assistant?.finishReason === STEP_INTERRUPTED;
  const status = failed
    ? AgentStatus.FAILED
    : interrupted
      ? AgentStatus.INTERRUPTED
      : errorRow
        ? AgentStatus.FAILED
        : terminal?.status === "completed" || assistant?.finishReason === "stop"
          ? AgentStatus.COMPLETED
          : undefined;
  const finishedAt = new Date(head.updatedAt);
  if (!status || !Number.isFinite(finishedAt.getTime())) {
    return undefined;
  }
  return {
    status,
    message: stripThinkTags(assistant?.content ?? ""),
    error: errorRow?.error ?? errorRow?.content ?? undefined,
    finishedAt: finishedAt.toISOString(),
  };
}
