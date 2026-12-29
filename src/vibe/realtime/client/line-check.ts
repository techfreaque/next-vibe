/**
 * Does the line to the hub work right now? One small request that the hub
 * process answers itself, without a login or a database read: it polls a
 * stream that cannot exist, and only our hub answers with that name.
 *
 * The browser can keep sending requests over an HTTP/2 connection that died
 * unnoticed: in Firefox for a minute, and every new request joins it. A
 * WebSocket opens a connection of its own, so a question that HTTP leaves
 * waiting is asked over one as well, and the first answer counts.
 *
 * It decides two things for the realtime client: whether a silent connection
 * is dead (the line works, the connection does not) or merely waiting on a
 * slow line, and whether a page that lost its connection can come back.
 */

import { getCurrentHost, getCurrentProtocol } from "next-vibe/ui/lib/location";

import {
  recordBrowserEdgeResponse,
  recordBrowserRequestAbort,
  recordBrowserSocketRead,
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
  LINE_CHECK_REQUEST_PARAM,
  LINE_CHECK_STREAM_ID,
  type LineCheckAnswer,
  lineCheckAnswerSchema,
  type RequestArrival,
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
  /** How much of the named request reached us. Null: the hub did not say. */
  requestArrived: RequestArrival | null;
}

/** HTTP answers within one round trip; unanswered for this long, ask twice. */
const SOCKET_QUESTION_AFTER_MS = 1_000;

const UNANSWERED: HubAnswer = {
  answered: false,
  heardMsAgo: null,
  requestArrived: null,
};

/** Host, path and query of the question, for either transport. */
function hubQuestion(
  connectionRequestId: string | null,
  requestId: string | null = null,
): string {
  const query = new URLSearchParams({
    [EVENT_STREAM_LONG_POLL_PARAM]: "1",
    [EVENT_STREAM_ID_PARAM]: LINE_CHECK_STREAM_ID,
    ...(connectionRequestId !== null && {
      [LINE_CHECK_CONNECTION_PARAM]: connectionRequestId,
    }),
    ...(requestId !== null && { [LINE_CHECK_REQUEST_PARAM]: requestId }),
  });
  return `${getCurrentHost()}${EVENT_STREAM_PATH}?${query.toString()}`;
}

export function askHub(
  timeoutMs: number,
  connectionRequestId: string | null = null,
): Promise<HubAnswer> {
  const question = hubQuestion(connectionRequestId);
  return new Promise((resolve) => {
    const deadline = Date.now() + timeoutMs;
    let endSocketQuestion: (() => void) | null = null;
    // Only silence is a reason to ask again. A request that fails at once
    // (server restarting, offline) already says what a socket would say.
    const timer =
      timeoutMs > SOCKET_QUESTION_AFTER_MS
        ? setTimeout(() => {
            endSocketQuestion = askOverSocket(
              question,
              deadline - Date.now(),
              resolve,
            );
          }, SOCKET_QUESTION_AFTER_MS)
        : null;
    // The request keeps its own time limit when the socket answers first:
    // whether HTTP was down too is evidence of its own.
    void askOverHttp(question, timeoutMs).then((answer) => {
      if (timer !== null) {
        clearTimeout(timer);
      }
      endSocketQuestion?.();
      resolve(answer);
      return undefined;
    });
  });
}

/** Asks over a WebSocket of its own; calls back only with an answer. */
function askOverSocket(
  question: string,
  timeoutMs: number,
  onAnswer: (answer: HubAnswer) => void,
): () => void {
  let socket: WebSocket;
  try {
    socket = new WebSocket(
      `${getCurrentProtocol() === "https:" ? "wss:" : "ws:"}//${question}`,
    );
  } catch {
    return () => undefined;
  }
  const askedAt = Date.now();
  const end = (): void => {
    clearTimeout(timer);
    socket.close();
  };
  const timer = setTimeout(end, timeoutMs);
  socket.addEventListener("message", (event) => {
    const answer = parseLineCheckAnswer(event.data);
    if (answer === null) {
      return;
    }
    recordBrowserSocketRead(Date.now(), askedAt);
    end();
    onAnswer({
      answered: true,
      heardMsAgo: answer.heardMsAgo ?? null,
      requestArrived: answer.requestArrived ?? null,
    });
  });
  return end;
}

function parseLineCheckAnswer(
  data: MessageEvent["data"],
): LineCheckAnswer | null {
  if (typeof data !== "string") {
    return null;
  }
  try {
    return lineCheckAnswerSchema.safeParse(JSON.parse(data)).data ?? null;
  } catch {
    return null;
  }
}

/**
 * Does the connection work that the page's own requests use? Browsers keep
 * requests with and without cookies on separate connections, and one of them
 * can be dead while the other is new. With the id of a request that has no
 * answer yet, the hub also says whether that request reached it.
 */
export function askHubOnPageConnection(
  timeoutMs: number,
  requestId: string | null = null,
): Promise<HubAnswer> {
  return askOverHttp(hubQuestion(null, requestId), timeoutMs, "same-origin");
}

async function askOverHttp(
  question: string,
  timeoutMs: number,
  credentials: RequestCredentials = "omit",
): Promise<HubAnswer> {
  const requestId = mintRequestId();
  const limit = new AbortController();
  const timer = setTimeout(() => {
    limit.abort();
    if (limit.signal.reason instanceof Error) {
      // Ours: a replaced `fetch` may leak this rejection as if nobody knew it.
      recordBrowserRequestAbort(limit.signal.reason, {
        endpoint: `${EVENT_STREAM_PATH}/GET`,
        requestId,
        phase: "line-check-limit",
        responseStatus: null,
      });
    }
  }, timeoutMs);
  try {
    // oxlint-disable-next-line restricted/no-raw-fetch -- realtime transport (reachability of the hub itself), not an endpoint call
    const response = await fetch(`${getCurrentProtocol()}//${question}`, {
      cache: "no-store",
      credentials,
      redirect: "error",
      signal: limit.signal,
      headers: { [REQUEST_ID_HEADER_NAME]: requestId },
    });
    if (!response.ok) {
      void response.body?.cancel().catch(() => undefined);
      return UNANSWERED;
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
      requestArrived: answer.data?.requestArrived ?? null,
    };
  } catch {
    // Failed or unanswered in time. During an outage this is often the only
    // HTTP request of the page: without it a report says that no HTTP request
    // failed, and a dead line looks like a refused socket (prod
    // 8YJqDpD3i5wDO2Mv 12-27: 20 s in which nothing reached either edge).
    recordBrowserTransportFailure("http", requestId, Date.now());
    return UNANSWERED;
  } finally {
    clearTimeout(timer);
  }
}
