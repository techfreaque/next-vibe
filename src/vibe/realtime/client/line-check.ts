/**
 * Does the line to the hub work right now? One small request that the hub
 * process answers itself, without a login or a database read: it polls a
 * stream that cannot exist, and only our hub answers with that name.
 *
 * It decides two things for the realtime client: whether a silent connection
 * is dead (the line works, the connection does not) or merely waiting on a
 * slow line, and whether a page that lost its connection can come back.
 */

import { getCurrentHost, getCurrentProtocol } from "next-vibe/ui/lib/location";
import { z } from "zod";

import {
  EVENT_STREAM_ID_PARAM,
  EVENT_STREAM_LONG_POLL_PARAM,
  EVENT_STREAM_PATH,
  EVENT_STREAM_UNKNOWN,
} from "../core/event-stream";

const hubAnswerSchema = z.object({ error: z.literal(EVENT_STREAM_UNKNOWN) });

export async function hubAnswers(timeoutMs: number): Promise<boolean> {
  const limit = new AbortController();
  const timer = setTimeout(() => limit.abort(), timeoutMs);
  const query = new URLSearchParams({
    [EVENT_STREAM_LONG_POLL_PARAM]: "1",
    [EVENT_STREAM_ID_PARAM]: "line-check",
  });
  try {
    // oxlint-disable-next-line restricted/no-raw-fetch -- realtime transport (reachability of the hub itself), not an endpoint call
    const response = await fetch(
      `${getCurrentProtocol()}//${getCurrentHost()}${EVENT_STREAM_PATH}?${query.toString()}`,
      { cache: "no-store", credentials: "omit", signal: limit.signal },
    );
    return hubAnswerSchema.safeParse(await response.json()).success;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}
