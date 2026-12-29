/**
 * What a request of a chat thread carries after a compaction: the summary plus
 * every message the summary did not cover, word for word and exactly once.
 *
 * A mid-stream summary covers only the older part of its turn. The current
 * request and the newest tool steps stay verbatim in the running prompt, and
 * the summary row lists their ids (`keptMessageIds`). Every reader of the
 * history goes through this rule: next turn, resumed, queued, relayed and
 * incognito turns, and a turn taken over at a deploy. Reading only back to the
 * summary dropped the kept messages from every later request.
 *
 * Client-safe: the browser sends incognito history by the same rule.
 */

import type { ChatMessage } from "../../../db";
import { ChatMessageRole } from "../../../enum";

type LeafRow = Pick<ChatMessage, "id" | "parentId" | "createdAt">;
type HistoryRow = Pick<ChatMessage, "id" | "role" | "metadata">;

/** A finished compaction. A failed one summarized nothing. */
export function isSummaryRow(row: Pick<ChatMessage, "metadata">): boolean {
  return (
    row.metadata?.isCompacting === true &&
    row.metadata.compactingFailed !== true
  );
}

/**
 * Cut a branch (oldest first) to its live part: the kept request, the newest
 * summary, the other kept messages, then everything after the summary. That
 * is the order of the running prompt. Rows already cut stay as they are.
 */
export function selectLiveHistory<Row extends HistoryRow>(
  branch: readonly Row[],
): Row[] {
  const summaryIndex = branch.findLastIndex(isSummaryRow);
  const summary = branch[summaryIndex];
  if (!summary) {
    return [...branch];
  }
  const byId = new Map(branch.map((row) => [row.id, row]));
  const keptIds = new Set(summary.metadata?.keptMessageIds ?? []);
  const kept = [...keptIds].flatMap((id) => byId.get(id) ?? []);
  const isRequest = (row: Row): boolean => row.role === ChatMessageRole.USER;
  return [
    ...kept.filter(isRequest),
    summary,
    ...kept.filter((row) => !isRequest(row)),
    ...branch.slice(summaryIndex + 1).filter((row) => !keptIds.has(row.id)),
  ];
}

/**
 * Walk the parents from `tipId` through rows held in memory, oldest first.
 * A sent history lacks the summarized rows, so the walk ends at the first gap:
 * what the summary kept beyond it is added by id, as the database read does.
 */
export function walkBranch<
  Row extends Pick<ChatMessage, "id" | "parentId" | "metadata">,
>(rows: readonly Row[], tipId: string | null | undefined): Row[] {
  const byId = new Map(rows.map((row) => [row.id, row]));
  const branch: Row[] = [];
  // A corrupt parent cycle must end the walk instead of looping forever.
  const visited = new Set<string>();
  let current = tipId ? byId.get(tipId) : undefined;
  while (current && !visited.has(current.id)) {
    visited.add(current.id);
    branch.push(current);
    current = current.parentId ? byId.get(current.parentId) : undefined;
  }
  const keptIds = new Set(
    branch.find(isSummaryRow)?.metadata?.keptMessageIds ?? [],
  );
  return [
    ...rows.filter((row) => keptIds.has(row.id) && !visited.has(row.id)),
    ...branch.toReversed(),
  ];
}

/**
 * The row of a sent incognito history that `parentId` continues. The browser
 * leaves error rows out, so a message sent below an error names a parent the
 * history lacks. It continues the newest row that was sent: the last one after
 * the summary, or the summary itself, because kept rows are older than it.
 */
export function sentParentId(
  history: readonly Pick<ChatMessage, "id" | "metadata">[],
  parentId: string | null | undefined,
): string | null | undefined {
  if (!parentId || history.some((row) => row.id === parentId)) {
    return parentId;
  }
  const summary = history.findLast(isSummaryRow);
  const keptIds = new Set(summary?.metadata?.keptMessageIds ?? []);
  return history.findLast((row) => !keptIds.has(row.id))?.id ?? parentId;
}

/** The end of the branch below `startId`: the newest child at each level. */
export function walkToLeaf(rows: readonly LeafRow[], startId: string): string {
  const newestChild = new Map<string, LeafRow>();
  for (const row of rows) {
    const known = row.parentId ? newestChild.get(row.parentId) : undefined;
    if (
      row.parentId &&
      (!known ||
        new Date(row.createdAt).getTime() >=
          new Date(known.createdAt).getTime())
    ) {
      newestChild.set(row.parentId, row);
    }
  }
  const visited = new Set<string>();
  let leaf = startId;
  let child = newestChild.get(leaf);
  while (child && !visited.has(child.id)) {
    visited.add(child.id);
    leaf = child.id;
    child = newestChild.get(leaf);
  }
  return leaf;
}
