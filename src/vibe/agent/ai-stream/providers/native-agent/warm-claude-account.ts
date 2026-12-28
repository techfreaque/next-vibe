import "server-only";

import { statSync } from "node:fs";

import { and, desc, eq, isNotNull } from "drizzle-orm";
import type { db } from "next-vibe/database";

import { usableClaudeAccounts } from "../../../coding-agent/providers/claude-code/accounts";
import { resolveClaudeTranscriptPath } from "./claude-session";
import { nativeAgentSessions } from "./db";

/** Claude Code caches a conversation for one hour. */
const PROMPT_CACHE_MS = 3_600_000;

/**
 * The account that still has this thread's conversation in its prompt cache.
 * Another account would have to read the whole conversation again.
 */
export async function warmClaudeAccount(
  threadId: string,
  nowMs: number,
  query: Pick<typeof db, "select">,
): Promise<string | undefined> {
  const accounts = usableClaudeAccounts();
  if (accounts.length === 1) {
    return accounts[0]?.id;
  }
  const [session] = await query
    .select({
      sessionId: nativeAgentSessions.sessionId,
      workspace: nativeAgentSessions.workspace,
    })
    .from(nativeAgentSessions)
    .where(
      and(
        eq(nativeAgentSessions.threadId, threadId),
        eq(nativeAgentSessions.cli, "claude"),
        isNotNull(nativeAgentSessions.sessionId),
      ),
    )
    .orderBy(desc(nativeAgentSessions.updatedAt))
    .limit(1);
  const { sessionId, workspace } = session ?? {};
  if (!sessionId || !workspace) {
    return undefined;
  }
  return accounts
    .map(({ id, configDir }) => {
      const path = resolveClaudeTranscriptPath(workspace, sessionId, configDir);
      const usedAt = path
        ? (statSync(path, { throwIfNoEntry: false })?.mtimeMs ?? 0)
        : 0;
      return { id, usedAt };
    })
    .filter(({ usedAt }) => nowMs - usedAt < PROMPT_CACHE_MS)
    .toSorted((left, right) => right.usedAt - left.usedAt)
    .at(0)?.id;
}
