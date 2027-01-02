/**
 * A sub-agent is a chat. What it does, said and ended with is read from that
 * chat, whichever model or CLI runs it and in whichever process.
 */
import "server-only";

import { and, desc, eq, inArray, or, type SQL, sql } from "drizzle-orm";
import { db } from "next-vibe/database";

import { chatFolders, chatMessages, chatThreads } from "../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../chat/enum";
import { isUuid } from "../../chat/slugify";
import { stripThinkTags } from "../../media/text-to-speech/content-processing";
import type { ChatModelId } from "../models";
import {
  NATIVE_SANDBOX_MODES,
  type NativeRunOptions,
  type ProjectFolder,
} from "../providers/native-agent/options/schema";
import { parseNativeToolName } from "../providers/native-agent/tool-name";
import {
  CUT_OFF_TURNS,
  STEP_INTERRUPTED,
  STEP_REPLACED,
  STEP_STOPPED_BY_USER,
  TURN_PAUSES,
} from "../repository/run-state/constants";
import { AgentStatus } from "./enum";
import { aiRunNames } from "./names/db";

/** Without a name the list shows what runs, then what ran last. */
const LIST_LIMIT = 50;

export interface AgentSession {
  threadId: string;
  /** What say, stop, list and follow take: the name, else the chat's id. */
  name: string;
  title: string;
  model: ChatModelId | null;
  options: NativeRunOptions | null;
  status: (typeof AgentStatus)[keyof typeof AgentStatus];
  startedAt?: string;
  finishedAt?: string;
  lastMessage?: string;
  lastError?: string;
}

interface SessionRow extends Record<string, string | NativeRunOptions | null> {
  threadId: string;
  name: string | null;
  title: string;
  model: ChatModelId | null;
  options: NativeRunOptions | null;
  state: ThreadStreamingState;
  promptAt: string | null;
  endRole: ChatMessageRole | null;
  endAt: string | null;
  finish: string | null;
  errorType: string | null;
  error: string | null;
  reply: string | null;
}

/** An ended turn: the finish its last step stored, or the error below it. */
export function endedStatus(
  row: Pick<SessionRow, "endRole" | "finish" | "errorType">,
): AgentSession["status"] {
  if (row.endRole === ChatMessageRole.ERROR) {
    return CUT_OFF_TURNS.has(row.errorType ?? "") ||
      TURN_PAUSES.has(row.errorType ?? "")
      ? AgentStatus.INTERRUPTED
      : AgentStatus.FAILED;
  }
  switch (row.finish) {
    case "error":
      return AgentStatus.FAILED;
    case STEP_STOPPED_BY_USER:
    case STEP_REPLACED:
    case STEP_INTERRUPTED:
    case "other":
      return AgentStatus.INTERRUPTED;
    default:
      // A tool call without an answer after it: the turn never got there.
      return row.endRole === ChatMessageRole.TOOL
        ? AgentStatus.INTERRUPTED
        : row.endRole
          ? AgentStatus.COMPLETED
          : AgentStatus.IDLE;
  }
}

/** The words that started a turn, not what was said while it ran. */
function isPrompt(message: SQL): SQL {
  return sql`${message}.role = ${ChatMessageRole.USER}
    AND ${message}.metadata->>'isQueued' IS DISTINCT FROM 'true'
    AND ${message}.metadata->>'nativeSteerRun' IS NULL`;
}

/** The caller of a run that keeps to a project folder or is read in public. */
export interface AgentReach {
  threadId: string | undefined;
  folder: ProjectFolder | undefined;
}

/**
 * Such a run sees and steers only the agents it started itself. With a folder
 * only the ones of those with its own folder and access or less: through any other it
 * would do what it may not do itself. Without a reach nothing is left out.
 */
export function isWithinReach(
  reach: AgentReach | undefined,
  parentThreadId: SQL,
  options: SQL,
): SQL {
  if (!reach) {
    return sql`true`;
  }
  const own = sql`${parentThreadId} = ${reach.threadId ?? null}`;
  if (!reach.folder) {
    return own;
  }
  const { path, sandbox } = reach.folder;
  const access = NATIVE_SANDBOX_MODES.slice(
    0,
    NATIVE_SANDBOX_MODES.indexOf(sandbox) + 1,
  );
  const cwd = sql`${options}->>'cwd'`;
  return sql`(${own}
    AND ${options}->>'sandbox' IN (${sql.join(
      access.map((mode) => sql`${mode}`),
      sql`, `,
    )})
    AND (${cwd} = ${path} OR starts_with(${cwd}, ${`${path}/`})))`;
}

/**
 * A resolved chat ID, over the aliases `t` (chat) and `n` (name).
 * Without one: named runs, what another chat started in any folder, and the
 * Subagents folder. Chats of a schedule have none of these and are no agents.
 */
export function isAgentChat(threadId: string | undefined): SQL {
  if (threadId === undefined) {
    return sql`(n.name IS NOT NULL OR t.parent_thread_id IS NOT NULL OR EXISTS (
      SELECT 1 FROM ${chatFolders} f
      WHERE f.id = t.folder_id AND f.standard_kind = 'subagents'
    ))`;
  }
  return sql`t.id = ${threadId}`;
}

export async function readAgentSessions(
  ownerId: string,
  reference: string | undefined,
  reach: AgentReach | undefined,
): Promise<AgentSession[]> {
  const thread =
    reference === undefined
      ? undefined
      : await findAgentThread(ownerId, reference, reach);
  if (reference !== undefined && !thread) {
    return [];
  }
  const isRunning = sql`t.streaming_state <> ${ThreadStreamingState.IDLE}`;
  const { rows } = await db.execute<SessionRow>(sql`
    WITH picked AS (
      SELECT t.id, t.title, t.default_model, t.streaming_state, t.updated_at,
        t.native_options, n.name
      FROM ${chatThreads} t
      LEFT JOIN ${aiRunNames} n ON n.thread_id = t.id AND n.owner_id = t.user_id
      WHERE t.user_id = ${ownerId} AND ${isAgentChat(thread?.id)}
        AND ${isWithinReach(reach, sql`t.parent_thread_id`, sql`t.native_options`)}
      ORDER BY ${isRunning} DESC, t.updated_at DESC
      LIMIT ${LIST_LIMIT}
    )
    SELECT t.id AS "threadId", t.name, t.title, t.default_model AS model,
      t.native_options AS options, t.streaming_state AS state,
      to_char(prompt.created_at, 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS "promptAt",
      ending.role AS "endRole",
      to_char(ending.updated_at, 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS "endAt",
      ending.metadata->>'finishReason' AS finish,
      ending.error_type AS "errorType",
      coalesce(ending.error_message, ending.content) AS error,
      reply.content AS reply
    FROM picked t
    LEFT JOIN LATERAL (
      -- Sorted before the check below (OFFSET 0 keeps it that way): it then
      -- looks at the newest rows only, not at every tool call of the chat.
      SELECT m.* FROM (
        SELECT * FROM ${chatMessages} m
        WHERE m.thread_id = t.id
          AND m.role IN (${ChatMessageRole.ASSISTANT}, ${ChatMessageRole.TOOL}, ${ChatMessageRole.ERROR})
          AND m.metadata->>'isCompacting' IS DISTINCT FROM 'true'
        ORDER BY m.created_at DESC, m.id DESC OFFSET 0
      ) m
        -- An agent CLI writes its last answer into the message above the tool
        -- calls: a tool call below a finished answer is not the turn's end.
      WHERE NOT (m.role = ${ChatMessageRole.TOOL} AND (
          SELECT a.metadata->>'finishReason' FROM ${chatMessages} a
          WHERE a.thread_id = t.id AND a.role = ${ChatMessageRole.ASSISTANT}
            AND a.created_at <= m.created_at
          ORDER BY a.created_at DESC, a.id DESC LIMIT 1
        ) IS NOT DISTINCT FROM 'stop')
      LIMIT 1
    ) ending ON true
    LEFT JOIN LATERAL (
      SELECT m.created_at FROM ${chatMessages} m
      WHERE m.thread_id = t.id AND ${isPrompt(sql.raw("m"))}
        AND (t.streaming_state <> ${ThreadStreamingState.IDLE}
          OR ending.created_at IS NULL OR m.created_at <= ending.created_at)
      ORDER BY m.created_at DESC, m.id DESC LIMIT 1
    ) prompt ON true
    LEFT JOIN LATERAL (
      SELECT m.content FROM ${chatMessages} m
      WHERE m.thread_id = t.id AND m.role = ${ChatMessageRole.ASSISTANT}
        AND trim(coalesce(m.content, '')) <> ''
        AND m.metadata->>'isCompacting' IS DISTINCT FROM 'true'
        AND (prompt.created_at IS NULL OR m.created_at >= prompt.created_at)
      ORDER BY m.created_at DESC, m.id DESC LIMIT 1
    ) reply ON true
    ORDER BY t.streaming_state <> ${ThreadStreamingState.IDLE} DESC, t.updated_at DESC
  `);
  return rows.map((row) => {
    const isActive = row.state !== ThreadStreamingState.IDLE;
    const lastMessage = stripThinkTags(row.reply ?? "").trim();
    return {
      threadId: row.threadId,
      name: row.name ?? row.threadId,
      title: row.title,
      model: row.model,
      options: row.options,
      status: isActive ? AgentStatus.RUNNING : endedStatus(row),
      ...(row.promptAt && { startedAt: row.promptAt }),
      ...(!isActive && row.endAt && { finishedAt: row.endAt }),
      ...(lastMessage && { lastMessage }),
      ...(!isActive &&
        row.endRole === ChatMessageRole.ERROR &&
        row.error && { lastError: row.error }),
    };
  });
}

/** A CLI's own tool by its plain name: "Bash" instead of "native:claude:Bash". */
export function agentToolName(stored: string | null): string | null {
  return stored && (parseNativeToolName(stored)?.tool ?? stored);
}

/** The end of the transcript, as text. */
export async function readAgentTail(
  threadId: string,
  lines: number,
): Promise<string> {
  if (lines <= 0) {
    return "";
  }
  const rows = await db
    .select({
      role: chatMessages.role,
      content: chatMessages.content,
      error: chatMessages.errorMessage,
      tool: sql<
        string | null
      >`${chatMessages.metadata}->'toolCall'->>'toolName'`,
    })
    .from(chatMessages)
    .where(
      and(
        eq(chatMessages.threadId, threadId),
        inArray(chatMessages.role, [
          ChatMessageRole.USER,
          ChatMessageRole.ASSISTANT,
          ChatMessageRole.TOOL,
          ChatMessageRole.ERROR,
        ]),
      ),
    )
    .orderBy(sql`${chatMessages.createdAt} DESC`, sql`${chatMessages.id} DESC`)
    .limit(lines);
  return rows
    .toReversed()
    .map((row) => {
      switch (row.role) {
        case ChatMessageRole.TOOL:
          return `- ${agentToolName(row.tool) ?? "tool"}`;
        case ChatMessageRole.ERROR:
          return `## error\n\n${row.error ?? row.content ?? ""}`;
        case ChatMessageRole.USER:
          return `## task\n\n${row.content ?? ""}`;
        default:
          return `## agent\n\n${stripThinkTags(row.content ?? "")}`;
      }
    })
    .join("\n\n")
    .trimEnd()
    .split(/\r?\n/)
    .slice(-lines)
    .join("\n");
}

/** The chat a name or a chat id means, for the account and the run that ask. */
export async function findAgentThread(
  ownerId: string,
  reference: string,
  reach: AgentReach | undefined,
): Promise<
  | Pick<
      typeof chatThreads.$inferSelect,
      | "id"
      | "rootFolderId"
      | "folderId"
      | "streamingState"
      | "streamingRunId"
      | "defaultModel"
      | "defaultSkill"
      | "nativeOptions"
    >
  | undefined
> {
  const id = isUuid(reference) ? eq(chatThreads.id, reference) : undefined;
  const name = eq(aiRunNames.name, reference);
  const [thread] = await db
    .select({
      id: chatThreads.id,
      rootFolderId: chatThreads.rootFolderId,
      folderId: chatThreads.folderId,
      streamingState: chatThreads.streamingState,
      streamingRunId: chatThreads.streamingRunId,
      defaultModel: chatThreads.defaultModel,
      defaultSkill: chatThreads.defaultSkill,
      nativeOptions: chatThreads.nativeOptions,
    })
    .from(chatThreads)
    .leftJoin(
      aiRunNames,
      and(
        eq(aiRunNames.threadId, chatThreads.id),
        eq(aiRunNames.ownerId, ownerId),
      ),
    )
    .where(
      and(
        eq(chatThreads.userId, ownerId),
        id ? or(id, name) : name,
        isWithinReach(
          reach,
          sql`${chatThreads.parentThreadId}`,
          sql`${chatThreads.nativeOptions}`,
        ),
      ),
    )
    .orderBy(...(id ? [desc(id)] : []))
    .limit(1);
  return thread;
}
