import "server-only";

import { setTimeout } from "node:timers/promises";

import { sql } from "drizzle-orm";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { combineAbortSignals } from "next-vibe/core/utils/combine-abort-signals";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { isCliPlatform, type Platform } from "next-vibe/platforms/platforms";

import { chatMessages, chatThreads } from "../../../chat/db";
import { ChatMessageRole, ThreadStreamingState } from "../../../chat/enum";
import { stripThinkTags } from "../../../media/text-to-speech/content-processing";
import { AgentEventType, AgentStatus } from "../enum";
import { aiRunNames } from "../names/db";
import { type AgentVerbParams, asAgentOwner, noSuchAgent } from "../owner";
import {
  type AgentReach,
  agentToolName,
  endedStatus,
  findAgentThread,
  isAgentChat,
  isWithinReach,
} from "../session";
import { FOLLOW_END, FOLLOW_START } from "./cursor";
import type { AgentFollowRequest, AgentFollowResponse } from "./definition";

type AgentEvent = AgentFollowResponse["events"][number];

const PAGE_SIZE = 100;
const POLL_MS = 1000;
/** A write that is still committing may carry an older time than a stored one. */
const SETTLE_MS = 1000;
const START_CURSOR = {
  at: "1970-01-01T00:00:00.000000",
  id: "00000000-0000-0000-0000-000000000000",
};
const BACKWARD_WINDOWS_HOURS = [1, 24, 24 * 30, null];

function cursorAt(time: Date): string {
  return `${time.toISOString().slice(0, -1)}000_${START_CURSOR.id}`;
}

/** After everything that has settled by now. */
function cursorNow(): string {
  return cursorAt(new Date(Date.now() - SETTLE_MS));
}

interface EventRow extends Record<string, string | null> {
  id: string;
  at: string;
  threadId: string;
  name: string;
  title: string;
  role: ChatMessageRole;
  content: string | null;
  error: string | null;
  errorType: string | null;
  tool: string | null;
  finish: string | null;
  /** What comes after an answer and its tool calls. */
  next: ChatMessageRole | null;
}

function eventOf(row: EventRow): Pick<AgentEvent, "type" | "text"> | null {
  switch (row.role) {
    case ChatMessageRole.USER:
      return { type: AgentEventType.START, text: row.content };
    case ChatMessageRole.TOOL:
      return { type: AgentEventType.TOOL, text: agentToolName(row.tool) };
    case ChatMessageRole.ERROR:
      return {
        type:
          endedStatus({ ...row, endRole: row.role }) === AgentStatus.INTERRUPTED
            ? AgentEventType.INTERRUPTED
            : AgentEventType.FAILED,
        text: row.error ?? row.content,
      };
    default: {
      const text = stripThinkTags(row.content ?? "").trim() || null;
      if (row.finish === "stop") {
        return { type: AgentEventType.COMPLETED, text };
      }
      // The error below it says how the turn ended, and why.
      const status =
        row.next === ChatMessageRole.ERROR
          ? null
          : endedStatus({ ...row, endRole: row.role });
      return status === AgentStatus.FAILED
        ? { type: AgentEventType.FAILED, text }
        : status === AgentStatus.INTERRUPTED
          ? { type: AgentEventType.INTERRUPTED, text }
          : text
            ? { type: AgentEventType.MESSAGE, text }
            : null;
    }
  }
}

interface EventRange {
  /** Bounds of what is read, without the bounds themselves. */
  after: string;
  before?: string;
  /** Which end of the range fills the page. */
  newestFirst?: boolean;
}

function cursorPosition(cursor: string): { at: string; id: string } {
  const [at = START_CURSOR.at, id = START_CURSOR.id] =
    cursor === FOLLOW_START ? [] : cursor.split("_");
  return { at, id };
}

function cursorOf(row: EventRow): string {
  return `${row.at}_${row.id}`;
}

/** Whose agents are read: all that the call may address, or one chat. */
interface FollowTarget {
  ownerId: string;
  threadId: string | undefined;
  reach: AgentReach | undefined;
}

/** One page of what the agents' chats stored, and one row more if there is one. */
async function readRows(
  { ownerId, threadId, reach }: FollowTarget,
  { after, before, newestFirst }: EventRange,
): Promise<EventRow[]> {
  const from = cursorPosition(after);
  const until = new Date(Date.now() - SETTLE_MS).toISOString();
  const order = newestFirst ? sql`DESC` : sql`ASC`;
  const end = before === undefined ? null : cursorPosition(before);
  const { rows } = await db.execute<EventRow>(sql`
    SELECT m.id, to_char(m.updated_at, 'YYYY-MM-DD"T"HH24:MI:SS.US') AS at,
      t.id AS "threadId", coalesce(n.name, t.id::text) AS name, t.title, m.role, m.content,
      m.error_message AS error, m.error_type AS "errorType",
      m.metadata->'toolCall'->>'toolName' AS tool,
      m.metadata->>'finishReason' AS finish,
      CASE WHEN m.role = ${ChatMessageRole.ASSISTANT} THEN (
        SELECT later.role FROM ${chatMessages} later
        WHERE later.thread_id = m.thread_id AND later.role <> ${ChatMessageRole.TOOL}
          AND later.created_at > m.created_at
        ORDER BY later.created_at LIMIT 1
      ) END AS next
    FROM ${chatThreads} t
    LEFT JOIN ${aiRunNames} n ON n.thread_id = t.id AND n.owner_id = t.user_id
    JOIN ${chatMessages} m ON m.thread_id = t.id
    WHERE t.user_id = ${ownerId} AND ${isAgentChat(threadId)}
      AND ${isWithinReach(reach, sql`t.parent_thread_id`, sql`t.native_options`)}
      -- Only chats something happened in: an ended run touches its chat last.
      AND (t.streaming_state <> ${ThreadStreamingState.IDLE}
        OR t.updated_at >= ${from.at}::timestamp - interval '5 minutes')
      AND (m.updated_at, m.id) > (${from.at}::timestamp, ${from.id}::uuid)
      ${end ? sql`AND (m.updated_at, m.id) < (${end.at}::timestamp, ${end.id}::uuid)` : sql``}
      AND m.updated_at <= ${until}::timestamp
      AND m.role IN (${ChatMessageRole.USER}, ${ChatMessageRole.ASSISTANT}, ${ChatMessageRole.TOOL}, ${ChatMessageRole.ERROR})
      AND m.metadata->>'isCompacting' IS DISTINCT FROM 'true'
      AND m.metadata->>'isQueued' IS DISTINCT FROM 'true'
      AND m.metadata->>'nativeSteerRun' IS NULL
      -- An answer that is still being written comes once it is complete.
      AND (m.role <> ${ChatMessageRole.ASSISTANT}
        OR t.streaming_state = ${ThreadStreamingState.IDLE}
        OR m.metadata->>'isStreaming' IS DISTINCT FROM 'true')
    ORDER BY m.updated_at ${order}, m.id ${order}
    LIMIT ${PAGE_SIZE + 1}
  `);
  return rows;
}

function eventsOf(rows: EventRow[]): AgentEvent[] {
  return rows.flatMap((row) => {
    const event = eventOf(row);
    return event
      ? [
          {
            cursor: cursorOf(row),
            name: row.name,
            title: row.title,
            threadId: row.threadId,
            at: row.at,
            ...event,
          },
        ]
      : [];
  });
}

/** What was stored since the cursor, in the order it was finished. */
async function readEvents(
  target: FollowTarget,
  cursor: string,
): Promise<AgentFollowResponse> {
  const rows = await readRows(target, { after: cursor });
  const page = rows.slice(0, PAGE_SIZE);
  const last = page.at(-1);
  return {
    events: eventsOf(page),
    nextCursor: last ? cursorOf(last) : cursor,
    hasMore: rows.length > PAGE_SIZE,
  };
}

/** The page that ends right before the cursor, in the same order. */
async function readEventsBefore(
  target: FollowTarget,
  cursor: string,
): Promise<AgentFollowResponse> {
  const before = cursor === FOLLOW_END ? cursorNow() : cursor;
  const beforeMs = Date.parse(`${cursorPosition(before).at}Z`);
  let rows: EventRow[] = [];
  // Sorting years of messages for one page is slow, so older ones are read
  // only when the recent ones do not fill it.
  for (const hours of BACKWARD_WINDOWS_HOURS) {
    rows = await readRows(target, {
      after:
        hours === null
          ? FOLLOW_START
          : cursorAt(new Date(beforeMs - hours * 3_600_000)),
      before,
      newestFirst: true,
    });
    if (rows.length > PAGE_SIZE) {
      break;
    }
  }
  const page = rows.slice(0, PAGE_SIZE).toReversed();
  const [first] = page;
  const last = page.at(-1);
  return {
    events: eventsOf(page),
    nextCursor: last ? cursorOf(last) : before,
    earlierCursor:
      first && rows.length > PAGE_SIZE ? cursorOf(first) : undefined,
    hasMore: cursor !== FOLLOW_END,
  };
}

function writeLine(value: AgentEvent | { cursor: string }): Promise<boolean> {
  return new Promise((resolve) => {
    process.stdout.write(`${JSON.stringify(value)}\n`, (error) =>
      resolve(!error),
    );
  });
}

async function stream(
  target: FollowTarget,
  since: string | undefined,
  signal: AbortSignal,
): Promise<AgentFollowResponse> {
  let cursor = since ?? cursorNow();
  const output = new AbortController();
  const disconnect = (): void => output.abort();
  const running = combineAbortSignals([signal, output.signal]);
  // A row that is written again, for its result or its search data, is no news.
  const seen = new Set<string>();
  process.stdout.on("error", disconnect);
  try {
    await writeLine({ cursor });
    while (!running.aborted) {
      const page = await readEvents(target, cursor);
      for (const event of page.events) {
        const key = `${event.cursor.split("_")[1] ?? ""}:${event.type}`;
        if (seen.has(key)) {
          continue;
        }
        seen.add(key);
        if (running.aborted || !(await writeLine(event))) {
          return { events: [], nextCursor: cursor, hasMore: true };
        }
      }
      cursor = page.nextCursor;
      if (!page.hasMore) {
        await setTimeout(POLL_MS, undefined, { signal: running }).catch(
          () => undefined,
        );
      }
    }
    return { events: [], nextCursor: cursor, hasMore: false };
  } finally {
    process.stdout.off("error", disconnect);
  }
}

export class AgentFollowRepository {
  static follow(
    params: AgentVerbParams<AgentFollowRequest> & { platform: Platform },
  ): Promise<ResponseType<AgentFollowResponse>> {
    const { data, logger, platform, t } = params;
    return asAgentOwner(
      params,
      async ({ user, toolExecutionContext }, reach) => {
        try {
          let threadId: string | undefined;
          if (data.name !== undefined) {
            const thread = await findAgentThread(user.id, data.name, reach);
            if (!thread) {
              return await noSuchAgent(t, user.id, data.name, reach);
            }
            threadId = thread.id;
          }
          const target = { ownerId: user.id, threadId, reach };
          if (data.before !== undefined) {
            return success(await readEventsBefore(target, data.before));
          }
          return success(
            isCliPlatform(platform) && !data.poll
              ? await stream(
                  target,
                  data.since,
                  toolExecutionContext.abortSignal,
                )
              : await readEvents(target, data.since ?? FOLLOW_START),
          );
        } catch (error) {
          logger.error("The agents could not be followed", parseError(error));
          return fail({
            message: t("follow.readFailed"),
            errorType: ErrorResponseTypes.DATABASE_ERROR,
          });
        }
      },
    );
  }
}
