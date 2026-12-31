/**
 * In-memory session pool for local shell and remote SSH sessions.
 * Used internally by cortex-exec to maintain persistent terminal sessions.
 */

import type { ChildProcess } from "node:child_process";

import type { ClientChannel, Ssh2Client } from "@/ssh/client";
import type { SshSessionStatus } from "@/ssh/enum";

import type { ProjectFolder } from "../../ai-stream/providers/native-agent/options/schema";

// ─── Shared Fields ───────────────────────────────────────────────────────────

interface SessionMeta {
  sessionId: string;
  outputBuffer: () => string;
  drainOutput: () => string;
  status: SshSessionStatus;
  idleTimer: ReturnType<typeof setTimeout>;
  openedAt: Date;
  /** Tracked working directory (updated after each command) */
  cwd: string;
  /** Cortex mount slug, e.g. "local-machine" or "my-server" */
  connectionSlug: string;
  /** UUID from sshConnections or synthetic ID for remote connections */
  connectionId: string;
  /** User who opened the session — sessions are never shared across users */
  ownerUserId: string;
  /** Chat it was opened for: two agents never share a folder or wait in line. */
  threadId: string | undefined;
  /** The project it was opened in, with the access its commands have. */
  folder: ProjectFolder | undefined;
  /** Optional user-provided label for this terminal */
  name: string;
  /** Timestamp of last command execution */
  lastCommandAt: Date;
  /** Set once the shell is gone; null code when a signal ended it. */
  ended: { exitCode: number | null } | null;
  /** The running command: one terminal runs one after the other. */
  turn: Promise<void>;
  /** The shell has answered once. */
  isReady: boolean;
}

// ─── Entry Types ─────────────────────────────────────────────────────────────

export interface LocalSessionEntry extends SessionMeta {
  kind: "local";
  proc: ChildProcess;
}

export interface SshSessionEntry extends SessionMeta {
  kind: "ssh";
  client: Ssh2Client;
  channel: ClientChannel;
}

export type SessionEntry = LocalSessionEntry | SshSessionEntry;

type GlobalPool = Map<string, SessionEntry>;

declare global {
  var __ssh_session_pool__: GlobalPool | undefined;
  var __ssh_session_pool_drain_registered__: boolean | undefined;
}

// Global session pool (survives module re-evaluation in dev via globalThis)
globalThis.__ssh_session_pool__ ??= new Map<string, SessionEntry>();
const pool: GlobalPool = globalThis.__ssh_session_pool__;
// Register drain-on-exit once per process (not per HMR cycle)
if (!globalThis.__ssh_session_pool_drain_registered__) {
  globalThis.__ssh_session_pool_drain_registered__ = true;
  process.on("exit", () => {
    // Synchronous cleanup - clear all timers so the event loop can drain
    for (const session of pool.values()) {
      try {
        clearTimeout(session.idleTimer);
      } catch {
        /* ignore */
      }
    }
  });
}

export const sessionPool: GlobalPool = pool;

/**
 * Drain and close all sessions in the pool. Called on server shutdown or
 * at startup to clean up sessions from a previous crashed run.
 */
export function drainSessionPool(): void {
  for (const [id, session] of sessionPool) {
    try {
      clearTimeout(session.idleTimer);
      if (session.kind === "ssh") {
        session.channel.close();
        session.client.end();
      } else {
        session.proc.kill("SIGTERM");
      }
    } catch {
      // Best-effort - process may already be dead
    }
    sessionPool.delete(id);
  }
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Get all active sessions owned by a user (optionally for one connection slug) */
export function getSessionsForConnection(
  slug: string | null,
  ownerUserId: string,
): SessionEntry[] {
  const result: SessionEntry[] = [];
  for (const session of sessionPool.values()) {
    if (
      session.ownerUserId === ownerUserId &&
      (slug === null || session.connectionSlug === slug)
    ) {
      result.push(session);
    }
  }
  return result;
}

/** Whether a command with this folder and access may type into the session. */
export function hasSameAccess(
  session: SessionEntry,
  folder: ProjectFolder | undefined,
): boolean {
  return (
    session.folder?.path === folder?.path &&
    session.folder?.sandbox === folder?.sandbox
  );
}

/**
 * The session a command without a terminal id runs in: the one of its chat, and
 * outside of a chat (CLI, terminal view) the one that belongs to none.
 */
export function getDefaultSession(
  connectionId: string,
  ownerUserId: string,
  threadId: string | undefined,
  folder: ProjectFolder | undefined,
): SessionEntry | undefined {
  for (const session of sessionPool.values()) {
    if (
      session.connectionId === connectionId &&
      session.ownerUserId === ownerUserId &&
      session.threadId === threadId &&
      hasSameAccess(session, folder)
    ) {
      return session;
    }
  }
  return undefined;
}

/** Get a session by id only if it belongs to the user + connection */
export function getOwnedSession(
  sessionId: string,
  connectionId: string,
  ownerUserId: string,
): SessionEntry | undefined {
  const session = sessionPool.get(sessionId);
  if (
    !session ||
    session.ownerUserId !== ownerUserId ||
    session.connectionId !== connectionId
  ) {
    return undefined;
  }
  return session;
}

/** Update the tracked CWD for a session */
export function updateSessionCwd(sessionId: string, cwd: string): void {
  const session = sessionPool.get(sessionId);
  if (session) {
    session.cwd = cwd;
  }
}
