/**
 * Which stored rows a mid-stream compacting keeps verbatim. The partition cuts
 * the prompt (AI SDK messages, no row ids); this names the rows behind the kept
 * part, so the summary row can list them (chat/threads/[threadId]/messages/live-history.ts).
 */

import "server-only";

import type { ModelMessage } from "ai";

import type { ChatMessage } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import type { MidStreamPartition } from "./mid-stream-partition";

/** Ids a call gets on its way into the prompt, back to the stored one. */
function storedCallId(id: string): string {
  return id
    .replace(/^deferred-/, "")
    .replace(/-deferred$/, "")
    .replace(/#h\d+-\d+$/, "")
    .replace(/::dup\d+$/, "");
}

function resultIds(messages: readonly ModelMessage[]): string[] {
  return messages.flatMap((message) =>
    message.role === "tool"
      ? message.content.flatMap((part) =>
          part.type === "tool-result" ? [storedCallId(part.toolCallId)] : [],
        )
      : [],
  );
}

function rowCallId(row: ChatMessage): string | null {
  const id = row.metadata?.toolCall?.toolCallId;
  return row.role === ChatMessageRole.TOOL && id ? storedCallId(id) : null;
}

/** Index of the first row of the tool step that `toolIndex` belongs to. */
function stepStart(branch: readonly ChatMessage[], toolIndex: number): number {
  let start = toolIndex;
  while (branch[start - 1]?.role === ChatMessageRole.ASSISTANT) {
    if (branch[start - 1]?.metadata?.isCompacting) {
      break;
    }
    start--;
    // The step's own answer text; empty placeholders before it belong to it.
    if (branch[start]?.content?.trim()) {
      break;
    }
  }
  return start;
}

/**
 * Row ids of the partition's verbatim part, oldest first. `exact` is false when
 * the first kept tool step has no stored row: then everything since the request
 * is kept, because a repeated message costs less than a lost one.
 * `branch` is the live history at the turn's tip, oldest first.
 */
export function keptMessageIds(
  partition: Pick<MidStreamPartition, "head" | "recentTurns">,
  branch: readonly ChatMessage[],
): { ids: string[]; exact: boolean } {
  const kept = new Set<string>();
  const keep = (rows: readonly ChatMessage[]): void => {
    for (const row of rows) {
      // Stored summaries are folded into the new one, failed ones hold nothing.
      if (!row.metadata?.isCompacting) {
        kept.add(row.id);
      }
    }
  };

  const requestIndex = branch.findLastIndex(
    (row) => row.role === ChatMessageRole.USER,
  );
  const request = branch[requestIndex];
  if (partition.head[0]?.role === "user" && request) {
    keep([request]);
  } else {
    // A turn without a user message keeps its first step.
    const ids = new Set(resultIds(partition.head));
    const last = branch.findIndex((row) => ids.has(rowCallId(row) ?? ""));
    const text = branch.find(
      (row) =>
        row.role === ChatMessageRole.ASSISTANT &&
        !row.metadata?.isCompacting &&
        row.content?.trim(),
    );
    if (partition.head.length > 0 && ids.size === 0 && text) {
      keep([text]);
    } else if (last >= 0) {
      let end = last + 1;
      while (branch[end]?.role === ChatMessageRole.TOOL) {
        end++;
      }
      keep(branch.slice(stepStart(branch, last), end));
    }
  }

  // The tail is the end of the branch. Providers reuse call ids, so count how
  // often the first kept id occurs in the tail and take that one from the end.
  const tailIds = resultIds(partition.recentTurns);
  const firstId = tailIds[0];
  if (firstId === undefined) {
    return { ids: [...kept], exact: true };
  }
  const occurrences = tailIds.filter((id) => id === firstId).length;
  const matches = branch.flatMap((row, index) =>
    index > requestIndex && rowCallId(row) === firstId ? [index] : [],
  );
  const first = matches.at(-occurrences) ?? matches[0];
  keep(
    branch.slice(
      first === undefined ? requestIndex + 1 : stepStart(branch, first),
    ),
  );
  return { ids: [...kept], exact: first !== undefined };
}
