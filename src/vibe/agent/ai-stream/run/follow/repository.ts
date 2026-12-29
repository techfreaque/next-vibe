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
import { isUuid } from "../../../chat/slugify";
import { stripThinkTags } from "../../../media/text-to-speech/content-processing";
import { AgentEventType, AgentStatus } from "../enum";
import { aiRunNames } from "../names/db";
import { type AgentVerbParams, asAgentOwner } from "../owner";
import { agentToolName, endedStatus } from "../session";
import { FOLLOW_START } from "./cursor";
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

interface EventRow extends Record<string, string | null> {
  id: string;
  at: string;
  threadId: string;
  name: string;
  role: ChatMessageRole;
  content: string | null;
  error: string | null;
  errorType: string | null;
  tool: string | null;
  finish: string | null;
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
      const status = endedStatus({ ...row, endRole: row.role });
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

/** What the agents' chats stored since the cursor, in the order it was finished. */
async function readEvents(
  ownerId: string,
  cursor: string,
  reference: string | undefined,
): Promise<AgentFollowResponse> {
  const [at = START_CURSOR.at, id = START_CURSOR.id] =
    cursor === FOLLOW_START ? [] : cursor.split("_");
  const until = new Date(Date.now() - SETTLE_MS).toISOString();
  const wanted =
    reference === undefined
      ? sql`n.name IS NOT NULL`
      : isUuid(reference)
        ? sql`t.id = ${reference}`
        : sql`n.name = ${reference}`;
  const { rows } = await db.execute<EventRow>(sql`
    SELECT m.id, to_char(m.updated_at, 'YYYY-MM-DD"T"HH24:MI:SS.US') AS at,
      t.id AS "threadId", coalesce(n.name, t.title) AS name, m.role, m.content,
      m.error_message AS error, m.error_type AS "errorType",
      m.metadata->'toolCall'->>'toolName' AS tool,
      m.metadata->>'finishReason' AS finish
    FROM ${chatThreads} t
    LEFT JOIN ${aiRunNames} n ON n.thread_id = t.id AND n.owner_id = t.user_id
    JOIN ${chatMessages} m ON m.thread_id = t.id
    WHERE t.user_id = ${ownerId} AND ${wanted}
      -- Only chats something happened in: an ended run touches its chat last.
      AND (t.streaming_state <> ${ThreadStreamingState.IDLE}
        OR t.updated_at >= ${at}::timestamp - interval '5 minutes')
      AND (m.updated_at, m.id) > (${at}::timestamp, ${id}::uuid)
      AND m.updated_at <= ${until}::timestamp
      AND m.role IN (${ChatMessageRole.USER}, ${ChatMessageRole.ASSISTANT}, ${ChatMessageRole.TOOL}, ${ChatMessageRole.ERROR})
      AND m.metadata->>'isCompacting' IS DISTINCT FROM 'true'
      AND m.metadata->>'isQueued' IS DISTINCT FROM 'true'
      AND m.metadata->>'nativeSteerRun' IS NULL
      -- An answer that is still being written comes once it is complete.
      AND (m.role <> ${ChatMessageRole.ASSISTANT}
        OR t.streaming_state = ${ThreadStreamingState.IDLE}
        OR m.metadata->>'isStreaming' IS DISTINCT FROM 'true')
    ORDER BY m.updated_at, m.id
    LIMIT ${PAGE_SIZE + 1}
  `);
  const page = rows.slice(0, PAGE_SIZE);
  const last = page.at(-1);
  return {
    events: page.flatMap((row) => {
      const event = eventOf(row);
      return event
        ? [
            {
              cursor: `${row.at}_${row.id}`,
              name: row.name,
              threadId: row.threadId,
              at: row.at,
              ...event,
            },
          ]
        : [];
    }),
    nextCursor: last ? `${last.at}_${last.id}` : cursor,
    hasMore: rows.length > PAGE_SIZE,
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
  ownerId: string,
  data: AgentFollowRequest,
  signal: AbortSignal,
): Promise<AgentFollowResponse> {
  let cursor =
    data.since ??
    `${new Date(Date.now() - SETTLE_MS).toISOString().slice(0, -1)}000_${START_CURSOR.id}`;
  const output = new AbortController();
  const disconnect = (): void => output.abort();
  const running = combineAbortSignals([signal, output.signal]);
  // A row that is written again, for its result or its search data, is no news.
  const seen = new Set<string>();
  process.stdout.on("error", disconnect);
  try {
    await writeLine({ cursor });
    while (!running.aborted) {
      const page = await readEvents(ownerId, cursor, data.name);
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
    return asAgentOwner(params, async ({ user, toolExecutionContext }) => {
      try {
        return success(
          isCliPlatform(platform) && !data.poll
            ? await stream(user.id, data, toolExecutionContext.abortSignal)
            : await readEvents(user.id, data.since ?? FOLLOW_START, data.name),
        );
      } catch (error) {
        logger.error("The agents could not be followed", parseError(error));
        return fail({
          message: t("follow.readFailed"),
          errorType: ErrorResponseTypes.DATABASE_ERROR,
        });
      }
    });
  }
}
