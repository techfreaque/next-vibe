import "server-only";

import { realtimeRedis } from "next-vibe/realtime/shared-expiry-store";
import { z } from "zod";

import { isMicrosoftConsumerMail } from "@/user/public/signup/microsoft-mail";

/**
 * Outbound pacing per destination group, shared by every mail the app sends
 * (SmtpRepository.sendEmail). Prod 2026-12-19 13:42Z: one verify-reminder
 * run sent 88 mails to Microsoft consumer addresses in 40 s after a whole
 * set of deferred signups fell due at once. The hosting provider's outbound
 * filter blocked the relay, and Microsoft mail sat in the queue. Any mass
 * due event (an env change, a backlog, a migration) now leaves at the
 * group's pace whoever sends it: each mail reserves the group's next slot,
 * waits for it when it is close, and is refused when it is not. App mail then
 * waits by itself (waiting/repository.ts), bulk mail for its caller's next run.
 */

export interface SendPaceGroup {
  /** Stable key, also shown in the refusal. */
  key: string;
  /** Minimum gap between two mails to this group, across both nodes. */
  spacingMs: number;
}

/** Microsoft consumer mailboxes: 5 a minute while the relay IP warms up. */
const MICROSOFT_CONSUMER_SPACING_MS = 12_000;
/** Any other domain: 1 a second per domain. */
const DOMAIN_SPACING_MS = 1_000;
/** A slot further away than this is refused instead of waited for. A
 * sequential sender waits one gap at most; a code someone is waiting for
 * during a bulk run waits about two. */
export const SEND_PACE_MAX_WAIT_MS = 30_000;
/** Bulk mail gives up sooner, so the later slots stay free for app mail. */
const BULK_MAX_WAIT_MS = 15_000;

export function sendPaceGroup(to: string): SendPaceGroup {
  if (isMicrosoftConsumerMail(to)) {
    return {
      key: "microsoft-consumer",
      spacingMs: MICROSOFT_CONSUMER_SPACING_MS,
    };
  }
  const domain = to
    .slice(to.lastIndexOf("@") + 1)
    .trim()
    .toLowerCase();
  return { key: `domain:${domain}`, spacingMs: DOMAIN_SPACING_MS };
}

// Reserve the group's next slot atomically on Redis time. Returns the wait
// in ms for the reserved slot, or -wait when that slot is beyond max wait
// (nothing reserved then).
const reserveSlot = `
local time = redis.call('TIME')
local now = tonumber(time[1]) * 1000 + math.floor(tonumber(time[2]) / 1000)
local spacing = tonumber(ARGV[1])
local maxWait = tonumber(ARGV[2])
local nextFree = tonumber(redis.call('GET', KEYS[1]) or '0')
local slot = math.max(now, nextFree)
local wait = slot - now
if wait > maxWait then
  return -wait
end
redis.call('SET', KEYS[1], slot + spacing, 'PX', spacing + maxWait + 1000)
return wait
`;

declare global {
  var __vibeSendPaceLocal: Map<string, number> | undefined;
}

/** Same rule on this process when Redis is not configured or unreachable. */
export function reserveLocalSlot(
  group: SendPaceGroup,
  nowMs: number,
  maxWaitMs: number,
): number {
  const slots = (globalThis.__vibeSendPaceLocal ??= new Map());
  const slot = Math.max(nowMs, slots.get(group.key) ?? 0);
  const wait = slot - nowMs;
  if (wait > maxWaitMs) {
    return -wait;
  }
  slots.set(group.key, slot + group.spacingMs);
  return wait;
}

async function reserve(
  group: SendPaceGroup,
  maxWaitMs: number,
): Promise<number> {
  const connection = realtimeRedis();
  if (connection) {
    try {
      const reply = z
        .number()
        .int()
        .safeParse(
          await (
            await connection
          ).eval(
            reserveSlot,
            1,
            `vibe:mail-pace:${group.key}`,
            group.spacingMs,
            maxWaitMs,
          ),
        );
      if (reply.success) {
        return reply.data;
      }
    } catch {
      // Redis unreachable: this node still paces what it sends.
    }
  }
  return reserveLocalSlot(group, Date.now(), maxWaitMs);
}

export type SendPaceResult =
  | { allowed: true; group: SendPaceGroup; waitedMs: number }
  | { allowed: false; group: SendPaceGroup; retryAfterMs: number };

/** Wait for this recipient's group slot, or say how far away it is. */
export async function awaitSendSlot(
  to: string,
  bulk: boolean,
): Promise<SendPaceResult> {
  const group = sendPaceGroup(to);
  const wait = await reserve(
    group,
    bulk ? BULK_MAX_WAIT_MS : SEND_PACE_MAX_WAIT_MS,
  );
  if (wait < 0) {
    return { allowed: false, group, retryAfterMs: -wait };
  }
  if (wait > 0) {
    await new Promise<void>((resolve) => {
      setTimeout(resolve, wait);
    });
  }
  return { allowed: true, group, waitedMs: wait };
}
