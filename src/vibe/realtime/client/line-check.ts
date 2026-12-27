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

import {
  EVENT_STREAM_ID_PARAM,
  EVENT_STREAM_LONG_POLL_PARAM,
  EVENT_STREAM_PATH,
  LINE_CHECK_CONNECTION_PARAM,
  LINE_CHECK_STREAM_ID,
  lineCheckAnswerSchema,
} from "../core/event-stream";

export interface HubAnswer {
  answered: boolean;
  /**
   * How long ago the hub last heard from the named connection. Null: it did
   * not say (another node holds the connection, or it is an older build).
   */
  heardMsAgo: number | null;
}

export async function askHub(
  timeoutMs: number,
  connectionRequestId: string | null = null,
): Promise<HubAnswer> {
  const limit = new AbortController();
  const timer = setTimeout(() => limit.abort(), timeoutMs);
  const query = new URLSearchParams({
    [EVENT_STREAM_LONG_POLL_PARAM]: "1",
    [EVENT_STREAM_ID_PARAM]: LINE_CHECK_STREAM_ID,
    ...(connectionRequestId !== null && {
      [LINE_CHECK_CONNECTION_PARAM]: connectionRequestId,
    }),
  });
  try {
    // oxlint-disable-next-line restricted/no-raw-fetch -- realtime transport (reachability of the hub itself), not an endpoint call
    const response = await fetch(
      `${getCurrentProtocol()}//${getCurrentHost()}${EVENT_STREAM_PATH}?${query.toString()}`,
      { cache: "no-store", credentials: "omit", signal: limit.signal },
    );
    const answer = lineCheckAnswerSchema.safeParse(await response.json());
    return {
      answered: answer.success,
      heardMsAgo: answer.data?.heardMsAgo ?? null,
    };
  } catch {
    return { answered: false, heardMsAgo: null };
  } finally {
    clearTimeout(timer);
  }
}
