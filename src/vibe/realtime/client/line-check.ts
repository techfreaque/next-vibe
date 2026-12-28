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
  recordBrowserEdgeResponse,
  recordBrowserTransportFailure,
} from "../../logger/browser-transport-evidence";
import {
  mintRequestId,
  REQUEST_ID_HEADER_NAME,
} from "../../logger/with-log-context";
import {
  EVENT_STREAM_ID_PARAM,
  EVENT_STREAM_LONG_POLL_PARAM,
  EVENT_STREAM_PATH,
  LINE_CHECK_CONNECTION_PARAM,
  LINE_CHECK_STREAM_ID,
  lineCheckAnswerSchema,
} from "../core/event-stream";
import {
  readEdgeRequestTimingHeader,
  readEdgeTimingHeader,
} from "../core/proxy-timing";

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
  const requestId = mintRequestId();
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
      {
        cache: "no-store",
        credentials: "omit",
        redirect: "error",
        signal: limit.signal,
        headers: { [REQUEST_ID_HEADER_NAME]: requestId },
      },
    );
    if (!response.ok) {
      void response.body?.cancel().catch(() => undefined);
      return { answered: false, heardMsAgo: null };
    }
    const answer = lineCheckAnswerSchema.safeParse(await response.json());
    const timing = response.headers.get("server-timing");
    const node = readEdgeTimingHeader(timing);
    if (answer.success && node) {
      // Share the reachability proof with the same transport race that sees
      // ordinary endpoint responses, including on an otherwise idle page.
      recordBrowserEdgeResponse({
        at: Date.now(),
        requestId,
        edgeRequestId: readEdgeRequestTimingHeader(timing),
        node,
        status: response.status,
        endpoint: `${EVENT_STREAM_PATH}/GET`,
      });
    }
    return {
      answered: answer.success,
      heardMsAgo: answer.data?.heardMsAgo ?? null,
    };
  } catch {
    // Failed or unanswered in time. During an outage this is often the only
    // HTTP request of the page: without it a report says that no HTTP request
    // failed, and a dead line looks like a refused socket (prod
    // 8YJqDpD3i5wDO2Mv 12-27: 20 s in which nothing reached either edge).
    recordBrowserTransportFailure("http", requestId, Date.now());
    return { answered: false, heardMsAgo: null };
  } finally {
    clearTimeout(timer);
  }
}
