import "server-only";

/**
 * Unified Sync Provider Framework
 *
 * Any data type (memories, documents, skills, favorites, threads) joins the
 * cross-instance sync protocol by implementing the SyncProvider interface
 * and registering with `registerSyncProvider()`.
 *
 * The framework handles:
 *  - Per-provider cursor tracking (high-water mark)
 *  - Cursor-first protocol: local sends cursors → remote returns only newer records
 *  - Orchestrating serialize/upsert across all providers
 */
import type { EndpointLogger } from "../../logger/types";
import type { SyncDomain } from "../../realtime/core/sync-domain";
import {
  isSyncDomainEnabled,
  type StandardSyncCursor,
  type SyncCursor,
  type SyncScope,
  type ThreadsSyncCursor,
} from "../schema";

// ─── Interface ───────────────────────────────────────────────────────────────

/**
 * Result of serializing one provider's records for a sync exchange.
 *
 * Every record newer than the peer's cursor is served — sync is complete per
 * exchange. `cursor` is derived from the served items, which therefore equals
 * the provider's current high-water mark. The peer stores this cursor and
 * resumes after the served batch on the next exchange.
 */
interface SyncSerializeResult {
  /** JSON array string of the served records (wire format per provider). */
  json: string;
  /** High-water mark of the served items. */
  cursor: SyncCursor;
}

/**
 * Implement this interface to register a data type for cross-instance sync.
 *
 * Each provider:
 *  - Owns its own Zod schemas internally (no type erasure, no `as X`)
 *  - Handles its own DB queries in getCursor / serializeFromCursor / upsertFromJson
 *  - Is responsible for tombstone handling in upsertFromJson
 */
export interface SyncProvider {
  /** The sync domain this provider owns — one of the typed SYNC_DOMAINS. */
  readonly key: SyncDomain;

  /**
   * Label key suffix used to look up the provider name in the remote-connection
   * scoped translations: `widget.syncScope.<labelKey>`.
   * Must match a key in `[instanceId]/i18n/en/index.ts` → `widget.syncScope`.
   */
  readonly labelKey: string;

  /**
   * Maps this provider to a sync.domain declared on event definitions.
   * When set, live events with matching sync.domain are relayed when this
   * provider's key is enabled in the connection's syncScope.
   * Pull-only providers (those without live events) may omit this.
   */
  readonly domain?: string;

  /** Return the current local high-water mark for this domain. */
  getCursor(userId: string): Promise<SyncCursor>;

  /**
   * Serialize ALL records newer than cursor as a JSON string. Pass null to
   * start a full sync from the beginning.
   *
   * Returns the payload together with the cursor derived from the served
   * items (see SyncSerializeResult).
   */
  serializeFromCursor(
    userId: string,
    cursor: SyncCursor | null,
    logger: EndpointLogger,
  ): Promise<SyncSerializeResult>;

  /**
   * OPTIONAL connection-establishment hook: the domain prepares whatever a
   * live peer link needs (e.g. threads creates the REMOTE/<peer>/private +
   * REMOTE/<peer>/background scaffold so every mirror lands under stable,
   * pre-existing roots on BOTH sides). Called on connect AND connect-reverse.
   */
  onConnectionEstablished?(
    userId: string,
    peerInstanceId: string,
  ): Promise<void>;

  /**
   * OPTIONAL per-event relay gate for this domain: the bridge asks the OWNING
   * domain whether a remoteEvent tagged with this syncDomain may leave the
   * instance (e.g. threads gate incognito/transient threads). Domain logic
   * stays in the domain — the bridge never imports domain modules.
   */
  remoteEventGate?(
    userId: string,
    urlPathParams: Record<string, string> | undefined,
  ): Promise<boolean>;

  /**
   * OPTIONAL: the instance that owns the resource this event is about, when it
   * is another one. It asked for the work done here, so it always gets the
   * result, whether or not this domain is synced with it.
   */
  remoteEventOwner?(
    userId: string,
    urlPathParams: Record<string, string> | undefined,
  ): Promise<string | null>;

  /** Parse JSON + upsert into native table. Returns count of items synced. */
  upsertFromJson(
    json: string,
    userId: string,
    logger: EndpointLogger,
  ): Promise<number>;
}

// ─── Registry ────────────────────────────────────────────────────────────────

const providers = new Map<SyncDomain, SyncProvider>();
let registered = false;

export function registerSyncProvider(provider: SyncProvider): void {
  providers.set(provider.key, provider);
}

export function getSyncProviders(): ReadonlyMap<string, SyncProvider> {
  return providers;
}

// ─── Cursor Narrowing ────────────────────────────────────────────────────────

/**
 * Narrow a SyncCursor union to the standard `{ updatedAt }` shape.
 * Returns null for null input or a threads-shaped cursor.
 */
export function toStandardCursor(
  cursor: SyncCursor | null,
): StandardSyncCursor | null {
  return cursor !== null && "updatedAt" in cursor ? cursor : null;
}

/**
 * Narrow a SyncCursor union to the threads `{ threadsCursor, messageCursors }`
 * shape. Returns null for null input or a standard-shaped cursor.
 */
export function toThreadsCursor(
  cursor: SyncCursor | null,
): ThreadsSyncCursor | null {
  return cursor !== null && "threadsCursor" in cursor ? cursor : null;
}

// ─── Cursor Framework ─────────────────────────────────────────────────────────

/**
 * Collect current cursors for all registered providers.
 */
export async function collectCursors(
  userId: string,
): Promise<Record<string, SyncCursor>> {
  await ensureProvidersRegistered();

  const cursors: Record<string, SyncCursor> = {};
  for (const [key, provider] of providers) {
    try {
      cursors[key] = await provider.getCursor(userId);
    } catch {
      // Skip providers that fail to return a cursor
    }
  }
  return cursors;
}

/**
 * Build sync payloads from incoming cursors.
 * For each provider where a cursor is supplied, serialize records newer than that cursor.
 * For providers not in incomingCursors, serialize all records (null cursor = full sync).
 *
 * Returns payloads + the cursors to send back. Each payload contains every
 * record newer than the supplied cursor; the returned cursor is derived from
 * the served items and equals the provider's current high-water mark.
 */
export async function buildSyncPayloads(
  incomingCursors: Record<string, SyncCursor | string>,
  userId: string,
  logger: EndpointLogger,
  // The connection's syncScope. `null` = no allowlist (open connection) → serve
  // every provider. Otherwise serve ONLY the domains enabled in the typed scope —
  // the serve side is the authoritative scope gate: a provider must NEVER
  // serialize a disabled domain, even when the caller sends no cursor for it
  // (absent cursor = "full history", which would otherwise leak the whole domain).
  syncScope: SyncScope | null = null,
): Promise<{
  syncPayloads: Record<string, string>;
  syncCounts: Record<string, number>;
  ourCursors: Record<string, SyncCursor>;
}> {
  await ensureProvidersRegistered();

  const syncPayloads: Record<string, string> = {};
  const syncCounts: Record<string, number> = {};
  const ourCursors: Record<string, SyncCursor> = {};

  for (const [key, provider] of providers) {
    if (syncScope !== null && !isSyncDomainEnabled(syncScope, provider.key)) {
      continue;
    }
    try {
      const raw = incomingCursors[key] ?? null;
      const theirCursor: SyncCursor | null =
        typeof raw === "string" ? null : raw;
      const { json, cursor } = await provider.serializeFromCursor(
        userId,
        theirCursor,
        logger,
      );
      syncPayloads[key] = json;
      syncCounts[key] = countJsonArrayItems(json);
      ourCursors[key] = cursor;
    } catch (error) {
      logger.error(`Sync provider "${key}" serialize failed`, {
        error: String(error),
      });
    }
  }

  return { syncPayloads, syncCounts, ourCursors };
}

/**
 * Apply sync payloads received from a remote instance.
 * Each key in the payloads map is dispatched to the matching provider.
 */
export async function applySyncPayloads(
  payloads: Record<string, string>,
  userId: string,
  logger: EndpointLogger,
  // The connection's syncScope. `null` = no allowlist → apply every payload.
  // Otherwise apply ONLY the domains enabled in the typed scope — the receiver is
  // the last authoritative scope gate: a disabled domain served by a
  // mis-scoped peer must never land in the local DB.
  syncScope: SyncScope | null = null,
): Promise<Record<string, number>> {
  await ensureProvidersRegistered();

  const results: Record<string, number> = {};

  for (const [key, provider] of providers) {
    const json = payloads[key];
    if (json === undefined) {
      continue;
    }
    if (syncScope !== null && !isSyncDomainEnabled(syncScope, provider.key)) {
      continue;
    }
    try {
      const synced = await provider.upsertFromJson(json, userId, logger);
      results[key] = synced;
      if (synced > 0) {
        logger.info(`Sync provider "${key}": imported/updated ${synced} items`);
      }
    } catch (error) {
      logger.error(`Sync provider "${key}" upsert failed`, {
        error: String(error),
      });
    }
  }

  return results;
}

/**
 * Count top-level items in a JSON array string without full parsing.
 * Tracks bracket/brace depth so nested objects don't create false positives.
 */
function countJsonArrayItems(json: string): number {
  if (json === "[]") {
    return 0;
  }
  let depth = 0;
  let count = 0;
  let inString = false;
  let escape = false;
  for (let i = 0; i < json.length; i++) {
    const ch = json[i];
    if (escape) {
      escape = false;
      continue;
    }
    if (ch === "\\") {
      escape = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (inString) {
      continue;
    }
    if (ch === "[" || ch === "{") {
      if (depth === 1 && ch === "{") {
        count++;
      }
      depth++;
    } else if (ch === "]" || ch === "}") {
      depth--;
    }
  }
  return count;
}

// ─── Lazy Registration ───────────────────────────────────────────────────────

/**
 * Lazily register all sync providers via dynamic imports.
 * Called before any sync operation. Providers are only imported once.
 */
let registrationPromise: Promise<void> | null = null;

/**
 * Notify every registered domain that a peer connection is live — providers
 * prepare their per-peer state (scaffolds etc.). Failures are per-provider
 * best-effort: one domain's hiccup must not break the connection.
 */
export async function notifyConnectionEstablished(
  userId: string,
  peerInstanceId: string,
  logger: EndpointLogger,
): Promise<void> {
  await ensureProvidersRegistered();
  for (const provider of getSyncProviders().values()) {
    if (!provider.onConnectionEstablished) {
      continue;
    }
    try {
      await provider.onConnectionEstablished(userId, peerInstanceId);
    } catch (error) {
      logger.warn("[Sync] onConnectionEstablished failed", {
        domain: provider.key,
        peerInstanceId,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }
}

export async function ensureProvidersRegistered(): Promise<void> {
  if (registered) {
    return;
  }
  if (registrationPromise) {
    return registrationPromise;
  }

  registrationPromise = (async (): Promise<void> => {
    const [cortexModule, skillsModule, favoritesModule, threadsModule] =
      await Promise.all([
        import("../../agent/cortex/sync-provider"),
        import("../../agent/skills/sync-provider"),
        import("../../agent/skills/favorites/sync-provider"),
        import("../../agent/chat/threads/sync-provider"),
      ]);

    registerSyncProvider(cortexModule.documentsSyncProvider);
    registerSyncProvider(cortexModule.memoriesSyncProvider);
    registerSyncProvider(skillsModule.skillsSyncProvider);
    registerSyncProvider(favoritesModule.favoritesSyncProvider);
    registerSyncProvider(threadsModule.threadsSyncProvider);
    registered = true;
  })().catch((): void => {
    // A rejected registration must NOT be cached — that would permanently
    // block all future syncs in this process. Clear so the next sync call
    // retries the imports (sync/spec.md → SyncProvider Interface). The
    // degraded state surfaces downstream as "provider not found" log lines.
    registrationPromise = null;
  });

  return registrationPromise;
}
