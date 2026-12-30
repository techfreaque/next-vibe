import "server-only";

import { createHash } from "node:crypto";

import { and, eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { type ChatMessage, chatThreads } from "../../../chat/db";
import { fetchAncestorBranch } from "../../repository/context/tree-walk";
import { nativeAgentSessions } from "./db";
import type { NativeGatewayPump } from "./gateway-pump";
import type { NativeEvent } from "./native-events";
import { quotaRefusal } from "./quota-refusal";
import { type NativeSyncPlan, planNativeSync } from "./sync-plan";
import type { NativeCli } from "./tool-name";

interface NativeSessionScope {
  threadId: string;
  instanceId: string;
  runId: string;
  chain: readonly ChatMessage[];
  compactionGeneration: string | null;
}

export interface NativeSessionInput {
  sessionId: string | null;
  cursor: string | null;
  messages: readonly ChatMessage[];
  cumulativeCostUsd: number | null;
}

function historyDigest(rows: readonly ChatMessage[]): string {
  const hash = createHash("sha256");
  for (const row of rows) {
    hash.update(
      JSON.stringify([
        row.id,
        row.parentId,
        row.role,
        row.content,
        row.model,
        row.metadata?.toolCall ?? null,
        row.metadata?.attachments ?? null,
      ]),
    );
  }
  return hash.digest("hex");
}

type SavedSession = typeof nativeAgentSessions.$inferSelect;

interface NativeSessionTarget {
  cli: NativeCli;
  model: string;
  workspace: string;
}

function planFor(
  saved: SavedSession | undefined,
  chain: readonly ChatMessage[],
  nextMessageIds: readonly string[],
  target: NativeSessionTarget,
  compactionGeneration: string | null,
): NativeSyncPlan {
  const headIndex = chain.findIndex(
    (message) => message.id === saved?.headMessageId,
  );
  const prefixMatches =
    headIndex >= 0 &&
    saved?.historyDigest === historyDigest(chain.slice(0, headIndex + 1));
  return planNativeSync({
    row:
      saved?.headMessageId && saved.sessionId && prefixMatches
        ? {
            ...saved,
            sessionId: saved.sessionId,
            headMessageId: saved.headMessageId,
          }
        : null,
    chainMessageIds: [...chain.map((message) => message.id), ...nextMessageIds],
    ...target,
    compactionGeneration,
    supportsModelChange: target.cli === "claude",
  });
}

/** The saved session a new message after `chain` would continue, if any. */
export async function resumableNativeSession(params: {
  threadId: string;
  instanceId: string;
  chain: readonly ChatMessage[];
  target: NativeSessionTarget;
  compactionGeneration: string | null;
}): Promise<{ sessionId: string; cursor: string | null } | null> {
  const { threadId, instanceId, chain, target } = params;
  const [saved] = await db
    .select()
    .from(nativeAgentSessions)
    .where(
      and(
        eq(nativeAgentSessions.threadId, threadId),
        eq(nativeAgentSessions.instanceId, instanceId),
        eq(nativeAgentSessions.cli, target.cli),
      ),
    );
  const plan = planFor(
    saved,
    chain,
    ["next"],
    target,
    params.compactionGeneration,
  );
  return plan.kind === "resume"
    ? { sessionId: plan.sessionId, cursor: saved?.cursor ?? null }
    : null;
}

/** One loop owner's lease on a CLI session. Live producer only; fixtures never acquire it. */
export class NativeTurnSession {
  gateway?: NativeGatewayPump;
  private cli?: NativeCli;
  private sessionId?: string;
  private answered = false;
  private checkpoint?: {
    cursor: string | null;
    cumulativeCostUsd: number | null;
  };

  constructor(private readonly scope: NativeSessionScope) {}

  async claim(params: NativeSessionTarget): Promise<NativeSessionInput | null> {
    const { threadId, instanceId, runId, compactionGeneration, chain } =
      this.scope;
    const { cli, model, workspace } = params;
    return await db.transaction(async (tx) => {
      // Serialize against any new streaming owner before reading or mutating the session.
      const [thread] = await tx
        .select({ runId: chatThreads.streamingRunId })
        .from(chatThreads)
        .where(eq(chatThreads.id, threadId))
        .for("no key update");
      if (thread?.runId !== runId) {
        return null;
      }

      const [previous] = await tx
        .select()
        .from(nativeAgentSessions)
        .where(
          and(
            eq(nativeAgentSessions.threadId, threadId),
            eq(nativeAgentSessions.instanceId, instanceId),
            eq(nativeAgentSessions.cli, cli),
          ),
        );
      const plan = planFor(previous, chain, [], params, compactionGeneration);

      // The session may move as soon as the process starts. Until the transcript
      // and the chat writer both finish, every subsequent claimant seeds fresh.
      const pending = {
        model,
        workspace,
        compactionGeneration,
        status: "running",
        leaseRunId: runId,
        updatedAt: new Date(),
      } satisfies Partial<typeof nativeAgentSessions.$inferInsert>;
      const insert: typeof nativeAgentSessions.$inferInsert = {
        threadId,
        instanceId,
        cli,
        ...pending,
      };
      await tx
        .insert(nativeAgentSessions)
        .values(insert)
        .onConflictDoUpdate({
          target: [
            nativeAgentSessions.threadId,
            nativeAgentSessions.instanceId,
            nativeAgentSessions.cli,
          ],
          set: pending,
        });
      this.cli = cli;
      return plan.kind === "resume"
        ? {
            sessionId: plan.sessionId,
            cursor: previous?.cursor ?? null,
            messages: chain.slice(plan.deltaFrom),
            cumulativeCostUsd: previous?.cumulativeCostUsd ?? null,
          }
        : {
            sessionId: null,
            cursor: null,
            messages: chain,
            cumulativeCostUsd: null,
          };
    });
  }

  get fullHistory(): readonly ChatMessage[] {
    return this.scope.chain;
  }

  observe(event: NativeEvent): void {
    if (event.type === "session") {
      this.sessionId = event.sessionId;
    } else if (event.type === "usage") {
      this.answered ||= event.usage.outputTokens > 0;
    } else if (event.type === "turn-end" && this.keepsConversation(event)) {
      this.checkpoint = {
        cursor: event.cursor ?? null,
        cumulativeCostUsd: event.costUsd ?? null,
      };
    }
  }

  /**
   * A turn cut off by a quota or a stop leaves a conversation that can go on.
   * One that failed without a single answer may fail on that conversation
   * itself, so the next turn starts a new one.
   */
  private keepsConversation(
    end: Extract<NativeEvent, { type: "turn-end" }>,
  ): boolean {
    return (
      end.status === "completed" ||
      (end.cursor !== undefined &&
        (end.status === "interrupted" ||
          this.answered ||
          quotaRefusal(end.error ?? "") !== undefined))
    );
  }

  async finalize(
    headMessageId: string | null,
    logger: EndpointLogger,
  ): Promise<void> {
    const { cli, sessionId, checkpoint } = this;
    if (!cli) {
      return;
    }
    const { threadId, instanceId, runId, chain } = this.scope;
    const persisted =
      sessionId && checkpoint && headMessageId
        ? await fetchAncestorBranch(threadId, headMessageId, logger)
        : [];
    const unchangedInput =
      persisted.length > chain.length &&
      historyDigest(persisted.slice(0, chain.length)) === historyDigest(chain);
    await db
      .transaction(async (tx) => {
        const [thread] = await tx
          .select({ runId: chatThreads.streamingRunId })
          .from(chatThreads)
          .where(eq(chatThreads.id, threadId))
          .for("no key update");
        if (thread?.runId !== runId) {
          return;
        }
        const values =
          sessionId && checkpoint && headMessageId && unchangedInput
            ? ({
                sessionId,
                headMessageId,
                ...checkpoint,
                historyDigest: historyDigest(persisted),
                status: "idle",
              } satisfies Partial<typeof nativeAgentSessions.$inferInsert>)
            : ({ status: "dirty" } satisfies Partial<
                typeof nativeAgentSessions.$inferInsert
              >);
        await tx
          .update(nativeAgentSessions)
          .set({ ...values, leaseRunId: null, updatedAt: new Date() })
          .where(
            and(
              eq(nativeAgentSessions.threadId, threadId),
              eq(nativeAgentSessions.instanceId, instanceId),
              eq(nativeAgentSessions.cli, cli),
              eq(nativeAgentSessions.leaseRunId, runId),
            ),
          );
      })
      .catch((error: Error) => {
        logger.error("[NativeAgent] Session checkpoint write failed", {
          threadId,
          error,
        });
      });
  }
}
