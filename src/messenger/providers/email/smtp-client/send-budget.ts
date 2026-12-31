/**
 * One hourly mail budget per login on a mail server, for all servers and all
 * accounts that use this login. A mail server counts by login, so an account
 * that counts only its own mails cannot see the limit coming.
 *
 * Bulk mail (whatever a reader can unsubscribe from) takes what app mail
 * leaves over. The last places of the hour belong to codes: sign-up, sign-in
 * and reset mails are counted and never held.
 */

import "server-only";

import { createHash, randomUUID } from "node:crypto";

import { realtimeRedis } from "next-vibe/realtime/shared-expiry-store";
import { z } from "zod";

const WINDOW_MS = 60 * 60_000;
/** Bulk mail never gets more than this share of a login's hourly limit. */
const BULK_SHARE = 0.6;
/** Only codes get the last share of a login's hourly limit. */
const CODE_SHARE = 0.1;
/** How long bulk mail rests after the mail server asked to try again later. */
const PAUSE_MS = 10 * 60_000;

/** code: someone cannot go on without it. app: other mail of the app. */
export type MailKind = "code" | "app" | "bulk";

export interface SendBudget {
  /** The mail server's login the mails are counted for. */
  login: string;
  /** Mails an hour the mail server takes from this login; null = no limit. */
  limitPerHour: number | null;
}

interface SentThisHour {
  /** Codes and other app mail. */
  app: number;
  bulk: number;
  paused: boolean;
}

export function mailLogin(host: string, username: string): string {
  return createHash("sha256")
    .update(`${host}\n${username}`.toLowerCase())
    .digest("base64url");
}

/** Bulk mails an hour while app mail stays within its reserve. */
export function bulkPerHour(limitPerHour: number): number {
  return Math.floor(limitPerHour * BULK_SHARE);
}

/** Mails an hour a login may send before only codes go out. */
function withoutCodes(limitPerHour: number): number {
  return limitPerHour - Math.ceil(limitPerHour * CODE_SHARE);
}

/** App mails other than codes that may leave now. */
export function appRoom(limitPerHour: number, sent: SentThisHour): number {
  return Math.max(0, withoutCodes(limitPerHour) - sent.app - sent.bulk);
}

/** Bulk mails that may leave now: app mail beyond its reserve pushes them back. */
export function bulkRoom(limitPerHour: number, sent: SentThisHour): number {
  return sent.paused
    ? 0
    : Math.min(
        appRoom(limitPerHour, sent),
        Math.max(0, bulkPerHour(limitPerHour) - sent.bulk),
      );
}

/** True for a reply that means "too much now", not "this address is wrong". */
export function asksForPause(status: number): boolean {
  return status === 421 || status === 451;
}

const keysOf = (login: string): [app: string, bulk: string, pause: string] => [
  `vibe:mail-budget:{${login}}:app`,
  `vibe:mail-budget:{${login}}:bulk`,
  `vibe:mail-budget:{${login}}:pause`,
];

// Counts both kinds in the window on Redis time and, with a mail id, adds the
// mail in the same step, so two servers cannot take the same last place.
// ARGV: window, mail id or "", kind, bulk limit, limit without codes or -1.
const countAndTake = `
local time = redis.call('TIME')
local now = tonumber(time[1]) * 1000 + math.floor(tonumber(time[2]) / 1000)
local window = tonumber(ARGV[1])
for i = 1, 2 do redis.call('ZREMRANGEBYSCORE', KEYS[i], '-inf', now - window) end
local app = redis.call('ZCARD', KEYS[1])
local bulk = redis.call('ZCARD', KEYS[2])
local paused = redis.call('EXISTS', KEYS[3])
local taken = 0
if ARGV[2] ~= '' then
  local limit = tonumber(ARGV[5])
  local free = ARGV[3] == 'code' or limit < 0 or app + bulk < limit
  if ARGV[3] == 'bulk' then
    free = free and paused == 0 and (limit < 0 or bulk < tonumber(ARGV[4]))
  end
  if free then
    local key = ARGV[3] == 'bulk' and KEYS[2] or KEYS[1]
    redis.call('ZADD', key, now, ARGV[2])
    redis.call('PEXPIRE', key, window)
    taken = 1
  end
end
return { app, bulk, paused, taken }
`;

interface LocalBudget {
  app: Map<string, number>;
  bulk: Map<string, number>;
  pausedUntil: number;
}

declare global {
  var __vibeSendBudgetLocal: Map<string, LocalBudget> | undefined;
}

function localBudget(login: string): LocalBudget {
  const budgets = (globalThis.__vibeSendBudgetLocal ??= new Map<
    string,
    LocalBudget
  >());
  let budget = budgets.get(login);
  if (!budget) {
    budget = { app: new Map(), bulk: new Map(), pausedUntil: 0 };
    budgets.set(login, budget);
  }
  const oldest = Date.now() - WINDOW_MS;
  for (const mails of [budget.app, budget.bulk]) {
    for (const [id, at] of mails) {
      if (at > oldest) {
        break;
      }
      mails.delete(id);
    }
  }
  return budget;
}

const replySchema = z.tuple([
  z.number().int(),
  z.number().int(),
  z.number().int(),
  z.number().int(),
]);

async function count(
  { login, limitPerHour }: SendBudget,
  mail?: { id: string; kind: MailKind },
): Promise<SentThisHour & { taken: boolean }> {
  const connection = realtimeRedis();
  if (connection) {
    try {
      const reply = replySchema.safeParse(
        await (
          await connection
        ).eval(
          countAndTake,
          3,
          ...keysOf(login),
          WINDOW_MS,
          mail?.id ?? "",
          mail?.kind ?? "",
          limitPerHour === null ? 0 : bulkPerHour(limitPerHour),
          limitPerHour === null ? -1 : withoutCodes(limitPerHour),
        ),
      );
      if (reply.success) {
        const [app, bulk, paused, taken] = reply.data;
        return { app, bulk, paused: paused === 1, taken: taken === 1 };
      }
    } catch {
      // Redis unreachable: this server still counts what it sends.
    }
  }
  const local = localBudget(login);
  const sent = {
    app: local.app.size,
    bulk: local.bulk.size,
    paused: local.pausedUntil > Date.now(),
  };
  const roomFor = mail?.kind === "bulk" ? bulkRoom : appRoom;
  const taken =
    mail !== undefined &&
    (mail.kind === "code" ||
      (limitPerHour === null
        ? mail.kind === "app" || !sent.paused
        : roomFor(limitPerHour, sent) > 0));
  if (taken) {
    local[mail.kind === "bulk" ? "bulk" : "app"].set(mail.id, Date.now());
  }
  return { ...sent, taken };
}

/** Bulk mails this login takes now; null = no limit is set. */
export async function readBulkRoom(budget: SendBudget): Promise<number | null> {
  const sent = await count(budget);
  if (budget.limitPerHour === null) {
    return sent.paused ? 0 : null;
  }
  return bulkRoom(budget.limitPerHour, sent);
}

/** Count one mail before it goes out. Undefined: it has to wait. */
export async function takeFromBudget(
  budget: SendBudget,
  kind: MailKind,
): Promise<string | undefined> {
  const id = randomUUID();
  return (await count(budget, { id, kind })).taken ? id : undefined;
}

/** The mail server did not take the mail, so it does not count. */
export async function returnToBudget(login: string, id: string): Promise<void> {
  const local = localBudget(login);
  local.app.delete(id);
  local.bulk.delete(id);
  const [app, bulk] = keysOf(login);
  try {
    const redis = await realtimeRedis();
    await redis?.zrem(app, id);
    await redis?.zrem(bulk, id);
  } catch {
    // The mail then counts for an hour: too careful, never too many.
  }
}

/** The mail server asked to slow down: no bulk mail from any server for a while. */
export async function pauseBulkMail(login: string): Promise<void> {
  localBudget(login).pausedUntil = Date.now() + PAUSE_MS;
  try {
    const redis = await realtimeRedis();
    await redis?.set(keysOf(login)[2], "1", "PX", PAUSE_MS);
  } catch {
    // Redis unreachable: this server pauses on its own.
  }
}
