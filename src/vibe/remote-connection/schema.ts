/**
 * Values of a remote connection that pages and servers share. Kept apart from
 * ./db, whose tables would bring the database library into the browser.
 */

import { z } from "zod";

import type { WidgetData } from "../core/utils/json";
import type { SyncDomain } from "../realtime/core/sync-domain";

/**
 * Zod schema for a serialized tool manifest entry - one per tool on the remote instance.
 * Stored in the capabilities jsonb column.
 *
 * `fields` is the serialized definition fields (render refs stripped, all translatable
 * strings pre-resolved for the target locale).
 * `instanceId` is tagged by the receiving side at sync time - not set by the generator.
 */
export const RemoteToolCapabilitySchema = z.object({
  toolName: z.string(),
  title: z.string(),
  titleShort: z.string().optional(),
  description: z.string(),
  /** The text for models, only when it differs from `description` */
  aiDescription: z.string().optional(),
  // The field tree is consumed as an opaque JSON value (schema generation,
  // gate lookups). JSON.parse already guarantees JSON shape — deep zod
  // traversal of multi-megabyte snapshots is skipped.
  fields: z.custom<WidgetData>((v) => v !== undefined),
  executionMode: z.literal("via-execute-route"),
  isAsync: z.literal(true),
  instanceId: z.string(),
  /** Pre-translated category label (e.g. "Chat", "System") */
  category: z.string().optional(),
  /** Pre-translated tag labels */
  tags: z.array(z.string()).optional(),
  /** Tool aliases (e.g. ["web-search"]) - first alias is preferred name */
  aliases: z.array(z.string()).optional(),
  /** Credit cost per invocation (0 = free). Defaults to 0 when absent. */
  credits: z.number().optional(),
});

/** Inferred type from schema - single source of truth */
export type RemoteToolCapability = z.infer<typeof RemoteToolCapabilitySchema>;

// ─── Shared Types ─────────────────────────────────────────────────────────────

export const ConnectionHealthSchema = z.enum([
  "healthy",
  "warning",
  "critical",
  "disconnected",
]);
export type ConnectionHealth = z.infer<typeof ConnectionHealthSchema>;

/**
 * How this instance communicates with the remote.
 *
 * reverse-ws   — local opens persistent outbound WS to remote; all traffic flows
 *                over it (tool dispatch, tool results, stream events, sync).
 * direct-http  — both instances publicly reachable; per-request HTTP, no persistent
 *                socket. Short-lived WS per streaming session.
 */
export const TransportModeSchema = z.enum(["reverse-ws", "direct-http"]);
export type TransportMode = z.infer<typeof TransportModeSchema>;

/** Thread mirroring policy — see remoteConnections.threadMirrorMode. */
export const ThreadMirrorModeSchema = z.enum(["both", "off"]);
export type ThreadMirrorMode = z.infer<typeof ThreadMirrorModeSchema>;
export type TransportModeValue = TransportMode;

// Per-field defaults so the connect UI can present a sensible starting scope
// (memories/documents/skills/favorites on, threads off). The user always sends
// the full object; the defaults just seed the form.
export const SyncScopeSchema = z.object({
  memories: z.boolean().default(true),
  documents: z.boolean().default(true),
  skills: z.boolean().default(true),
  favorites: z.boolean().default(true),
  threads: z.boolean().default(false),
});
export type SyncScope = z.infer<typeof SyncScopeSchema>;

/**
 * The single typed gate for "is this sync domain enabled in this scope?".
 * `domain` is a `SyncDomain`, so `scope[domain]` is a typed boolean field — no
 * magic string keys, no `Record<string, boolean>` cast. Every serve/apply/pull
 * filter routes through here so the scope check is defined once and stays in
 * lockstep with `SYNC_DOMAINS`.
 */
export function isSyncDomainEnabled(
  scope: SyncScope,
  domain: SyncDomain,
): boolean {
  return scope[domain];
}

/**
 * Per-domain sync cursors. Each domain stores its own cursor type.
 *
 * Standard domains (memories, documents, skills, favorites):
 *   { updatedAt: string }  — ISO timestamp, max across rows
 *
 * Threads domain:
 *   { threadsCursor: string, messageCursors: Record<threadId, string> }
 */
export const StandardSyncCursorSchema = z.object({
  updatedAt: z.string(),
});
export type StandardSyncCursor = z.infer<typeof StandardSyncCursorSchema>;

export const ThreadsSyncCursorSchema = z.object({
  threadsCursor: z.string(),
  messageCursors: z.record(z.string(), z.string()),
});
export type ThreadsSyncCursor = z.infer<typeof ThreadsSyncCursorSchema>;

export type SyncCursor = StandardSyncCursor | ThreadsSyncCursor;

/**
 * Where tools and the system prompt come from for AI stream requests routed
 * to this connection.
 *
 * local  — local tool schemas + system prompt are sent to the remote provider
 *          in the stream initiation POST body (default).
 * remote — remote provider resolves its own tools and system prompt; nothing
 *          extra is sent.
 * both   — local schemas are sent; remote merges them with its own.
 */
/**
 * Where the AI inference loop runs for streams in this connection's folder.
 *
 * server — relay to remote; remote runs the AI loop (default).
 * client — run AI loop locally; routing rule match is still possible but relay is skipped.
 */
export const LoopLocationSchema = z.enum(["client", "server"]);
export type LoopLocation = z.infer<typeof LoopLocationSchema>;

export const ToolSourceSchema = z.enum(["local", "remote", "both"]);
export type ToolSource = z.infer<typeof ToolSourceSchema>;

/** What the audit trail of a connection records. */
export const RemoteConnectionAuditActionDB = [
  "registered",
  "reregistered",
  "disconnected",
  "denied",
  "rate_limited",
] as const;
export const RemoteConnectionAuditActionSchema = z.enum(
  RemoteConnectionAuditActionDB,
);
export type RemoteConnectionAuditAction = z.infer<
  typeof RemoteConnectionAuditActionSchema
>;
