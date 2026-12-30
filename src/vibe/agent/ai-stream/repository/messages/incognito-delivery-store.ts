/**
 * Where the incognito mailbox lives: one Redis hash per chat with a small
 * `head` field and one field per message row. A long chat can hold tens of
 * megabytes, so a checkpoint sends only the rows that changed.
 */

import "server-only";

import { createHash } from "node:crypto";
import { clearTimeout, setTimeout } from "node:timers";

import { realtimeRedis } from "next-vibe/realtime/shared-expiry-store";
import { z } from "zod";

import { CHAT_RUN_LEASE_MS } from "../../stale-runs/constants";

const KEY_PREFIX = "ai-stream:incognito-mailbox:";
/**
 * Mailboxes written by builds before 2026-12-31 as one JSON text. They expire
 * after 24 hours: delete `adoptSnapshot` after 2027-01-15.
 */
const SNAPSHOT_KEY_PREFIX = "ai-stream:incognito-delivery:";
const SNAPSHOT_TTL_MS = 24 * 60 * 60 * 1000;
const HEAD_FIELD = "head";
const ROW_FIELD_PREFIX = "row:";
const MAX_LOCAL_ENTRIES = 512;

/**
 * KEYS[1] mailbox; ARGV: SHA-1 of the head the caller saw ("" for none), TTL,
 * then field and value pairs. 1 written, 0 changed since, -1 mailbox is gone.
 */
const WRITE_MAILBOX = `
local current = redis.call('HGET', KEYS[1], '${HEAD_FIELD}')
if not current and ARGV[1] ~= '' then return -1 end
if current and redis.sha1hex(current) ~= ARGV[1] then return 0 end
for i = 3, #ARGV, 2 do redis.call('HSET', KEYS[1], ARGV[i], ARGV[i + 1]) end
redis.call('PEXPIRE', KEYS[1], ARGV[2])
return 1
`;
/** 1 deleted, 0 changed since, -1 mailbox is gone. */
const DELETE_MAILBOX = `
local current = redis.call('HGET', KEYS[1], '${HEAD_FIELD}')
if not current then return -1 end
if redis.sha1hex(current) ~= ARGV[1] then return 0 end
return redis.call('DEL', KEYS[1])
`;

/** Row texts by message id. */
export type MailboxRows = Record<string, string>;

export interface StoredMailbox {
  head: string;
  rows: MailboxRows;
}

export interface MailboxWrite extends StoredMailbox {
  /** The head this write is based on, null for a new mailbox. */
  observed: string | null;
}

export interface IncognitoDeliveryStore {
  read(key: string): Promise<StoredMailbox | null>;
  readHead(key: string): Promise<string | null>;
  readRows(key: string, ids: readonly string[]): Promise<MailboxRows>;
  /** Adds the rows and replaces the head. False when the head changed since. */
  write(key: string, update: MailboxWrite, ttlMs: number): Promise<boolean>;
  deleteIfUnchanged(key: string, observedHead: string): Promise<boolean>;
}

interface LocalMailbox extends StoredMailbox {
  expiresAt: number;
  expiryTimer: ReturnType<typeof setTimeout>;
}

export function unrefTimer(handle: number | { unref?: () => void }): void {
  if (typeof handle === "object") {
    handle.unref?.();
  }
}

function pickRows(rows: MailboxRows, ids: readonly string[]): MailboxRows {
  return Object.fromEntries(
    ids.flatMap((id) => {
      const row = rows[id];
      return row === undefined ? [] : [[id, row]];
    }),
  );
}

class LocalMailboxes {
  private readonly entries = new Map<string, LocalMailbox>();

  get(key: string): LocalMailbox | null {
    const entry = this.entries.get(key);
    if (!entry) {
      return null;
    }
    if (entry.expiresAt <= Date.now()) {
      this.delete(key);
      return null;
    }
    return entry;
  }

  put(key: string, mailbox: StoredMailbox, ttlMs: number): void {
    const rows = { ...this.get(key)?.rows, ...mailbox.rows };
    this.delete(key);
    const expiryTimer = setTimeout(() => this.delete(key), ttlMs);
    unrefTimer(expiryTimer);
    this.entries.set(key, {
      head: mailbox.head,
      rows,
      expiresAt: Date.now() + ttlMs,
      expiryTimer,
    });
    if (this.entries.size > MAX_LOCAL_ENTRIES) {
      const oldest = this.entries.keys().next().value;
      if (oldest !== undefined) {
        this.delete(oldest);
      }
    }
  }

  delete(key: string): void {
    const entry = this.entries.get(key);
    if (entry) {
      clearTimeout(entry.expiryTimer);
      this.entries.delete(key);
    }
  }
}

/** The mailbox of an instance without Redis, and of the tests. */
export function createMemoryDeliveryStore(
  mailboxes = new LocalMailboxes(),
): IncognitoDeliveryStore {
  return {
    read: async (key) => {
      const entry = mailboxes.get(key);
      return entry && { head: entry.head, rows: { ...entry.rows } };
    },
    readHead: async (key) => mailboxes.get(key)?.head ?? null,
    readRows: async (key, ids) => pickRows(mailboxes.get(key)?.rows ?? {}, ids),
    write: async (key, update, ttlMs) => {
      if ((mailboxes.get(key)?.head ?? null) !== update.observed) {
        return false;
      }
      mailboxes.put(key, update, ttlMs);
      return true;
    },
    deleteIfUnchanged: async (key, observedHead) => {
      if (mailboxes.get(key)?.head !== observedHead) {
        return false;
      }
      mailboxes.delete(key);
      return true;
    },
  };
}

/** The Redis calls the mailbox needs. */
export interface MailboxRedis {
  get(key: string): Promise<string | null>;
  del(key: string): Promise<number>;
  hget(key: string, field: string): Promise<string | null>;
  hmget(key: string, ...fields: string[]): Promise<(string | null)[]>;
  hgetall(key: string): Promise<Record<string, string>>;
  eval(
    script: string,
    keyCount: number,
    ...args: (string | number)[]
  ): ReturnType<Awaited<NonNullable<ReturnType<typeof realtimeRedis>>>["eval"]>;
}

const snapshotSchema = z.looseObject({
  finishedAt: z.string().nullable(),
  ownerHeartbeatAt: z.number().optional(),
  messages: z.array(z.looseObject({ id: z.string() })),
});

function digest(head: string | null): string {
  return head === null ? "" : createHash("sha1").update(head).digest("hex");
}

function writeMailbox(
  redis: MailboxRedis,
  key: string,
  { observed, head, rows }: MailboxWrite,
  ttlMs: number,
): ReturnType<MailboxRedis["eval"]> {
  return redis.eval(
    WRITE_MAILBOX,
    1,
    KEY_PREFIX + key,
    digest(observed),
    ttlMs,
    HEAD_FIELD,
    head,
    ...Object.entries(rows).flatMap(([id, row]) => [
      ROW_FIELD_PREFIX + id,
      row,
    ]),
  );
}

async function adoptSnapshot(
  redis: MailboxRedis,
  key: string,
): Promise<(StoredMailbox & { ownedByOldBuild: boolean }) | null> {
  const raw = await redis.get(SNAPSHOT_KEY_PREFIX + key);
  if (raw === null) {
    return null;
  }
  const parsed = snapshotSchema.safeParse(JSON.parse(raw));
  if (!parsed.success) {
    return null;
  }
  const { messages, ...head } = parsed.data;
  const mailbox: StoredMailbox = {
    head: JSON.stringify({ ...head, order: messages.map(({ id }) => id) }),
    rows: Object.fromEntries(
      messages.map((message) => [message.id, JSON.stringify(message)]),
    ),
  };
  // A turn on a node that still runs the old build keeps writing its text.
  const ownedByOldBuild =
    parsed.data.finishedAt === null &&
    (parsed.data.ownerHeartbeatAt ?? 0) + CHAT_RUN_LEASE_MS > Date.now();
  if (!ownedByOldBuild) {
    await writeMailbox(
      redis,
      key,
      { ...mailbox, observed: null },
      SNAPSHOT_TTL_MS,
    );
    await redis.del(SNAPSHOT_KEY_PREFIX + key);
  }
  return { ...mailbox, ownedByOldBuild };
}

/**
 * Redis, with a process copy of only what Redis missed while it was away. The
 * next write brings those rows and drops the copy.
 */
export function createDefaultDeliveryStore(
  connect: () => Promise<MailboxRedis> | undefined = realtimeRedis,
): IncognitoDeliveryStore {
  const mailboxes = new LocalMailboxes();
  const local = createMemoryDeliveryStore(mailboxes);

  return {
    async read(key) {
      try {
        const redis = await connect();
        if (redis) {
          const { [HEAD_FIELD]: head, ...fields } = await redis.hgetall(
            KEY_PREFIX + key,
          );
          const shared =
            head === undefined
              ? await adoptSnapshot(redis, key)
              : {
                  head,
                  rows: Object.fromEntries(
                    Object.entries(fields).map(([field, row]) => [
                      field.slice(ROW_FIELD_PREFIX.length),
                      row,
                    ]),
                  ),
                };
          if (shared) {
            return shared;
          }
        }
      } catch {
        // Redis unreachable: this process's copy serves the read.
      }
      return local.read(key);
    },
    async readHead(key) {
      try {
        const redis = await connect();
        if (redis) {
          const head = await redis.hget(KEY_PREFIX + key, HEAD_FIELD);
          if (head !== null) {
            return head;
          }
          const adopted = await adoptSnapshot(redis, key);
          if (adopted && !adopted.ownedByOldBuild) {
            return adopted.head;
          }
        }
      } catch {
        // Redis unreachable: this process's copy serves the read.
      }
      return local.readHead(key);
    },
    async readRows(key, ids) {
      if (ids.length === 0) {
        return {};
      }
      try {
        const redis = await connect();
        if (redis) {
          const rows = await redis.hmget(
            KEY_PREFIX + key,
            ...ids.map((id) => ROW_FIELD_PREFIX + id),
          );
          return Object.fromEntries(
            ids.flatMap((id, index) => {
              const row = rows[index];
              return typeof row === "string" ? [[id, row]] : [];
            }),
          );
        }
      } catch {
        // Redis unreachable: this process's copy serves the read.
      }
      return local.readRows(key, ids);
    },
    async write(key, update, ttlMs) {
      const connection = connect();
      if (!connection) {
        return local.write(key, update, ttlMs);
      }
      const kept = mailboxes.get(key);
      const rows = { ...kept?.rows, ...update.rows };
      try {
        const redis = await connection;
        let reply = await writeMailbox(redis, key, { ...update, rows }, ttlMs);
        if (reply === -1 && kept?.head === update.observed) {
          // The mailbox began while Redis was away.
          reply = await writeMailbox(
            redis,
            key,
            { observed: null, head: update.head, rows },
            ttlMs,
          );
        }
        if (reply === 1) {
          mailboxes.delete(key);
        }
        return reply === 1;
      } catch {
        mailboxes.put(key, update, ttlMs);
        return true;
      }
    },
    async deleteIfUnchanged(key, observedHead) {
      let reply: Awaited<ReturnType<MailboxRedis["eval"]>> = -1;
      try {
        const redis = await connect();
        if (redis) {
          reply = await redis.eval(
            DELETE_MAILBOX,
            1,
            KEY_PREFIX + key,
            digest(observedHead),
          );
        }
      } catch {
        // Redis unreachable: the mailbox expires on its own TTL.
      }
      const deletedLocal = await local.deleteIfUnchanged(key, observedHead);
      return reply === 1 || (reply !== 0 && deletedLocal);
    },
  };
}
