/**
 * The page slow-line.e2e.test.ts loads: the real realtime
 * client, wired like useEndpoint. It reads the job once, listens for its
 * events, reads again when the client asks for a resync, and joins what it
 * read with what it heard by position (live-text.ts), as the chat does.
 */

import { getDocumentBody } from "next-vibe/ui/lib/dom";
import { z } from "zod";

import { defaultLocale } from "../../core/i18n/core/config";
import { recordBrowserEdgeResponse } from "../../logger/browser-transport-evidence";
import type { EndpointLogger } from "../../logger/types";
import {
  LIVE_TEXT_WRITE_INTERVAL_MS,
  LiveTextRuns,
} from "../../unified-ui/hooks/live-text";
import {
  awaitChannelEvents,
  confirmChannelDelivery,
  describeRealtimeTransport,
  onChannelResync,
  registerEventStreamTransport,
  subscribeToChannel,
} from "./client";
import {
  createEventStreamSocket,
  describeEventStreamMode,
} from "./event-stream-socket";

const tokenSchema = z.object({ token: z.number(), offset: z.number() });
const statusSchema = z.object({ status: z.string() });
const jobSchema = z.object({ status: z.string(), text: z.string() });
const ANSWER_ID = "answer";
const liveText = new LiveTextRuns();
const answerSchema = z.object({
  messages: z.array(z.object({ id: z.string(), content: z.string() })),
});
let answer = { messages: [{ id: ANSWER_ID, content: "" }] };
let gapTimer: ReturnType<typeof setTimeout> | undefined;
/** The app's logger would pull every endpoint into this bundle. */
const logger: EndpointLogger = {
  info: () => undefined,
  error: () => undefined,
  warn: () => undefined,
  vibe: () => undefined,
  debug: () => undefined,
  isDebugEnabled: false,
};
const body = getDocumentBody();
const channel = body.dataset["channel"] ?? "";

function show(name: string, value: string): void {
  body.dataset[name] = value;
}

function showAnswer(): void {
  answer = answerSchema.parse(liveText.applyTo(answer));
  show("tokens", (answer.messages[0]?.content ?? "").replace(/,$/, ""));
  if (liveText.gaps(answer).length > 0) {
    gapTimer ??= setTimeout(() => {
      gapTimer = undefined;
      void readJob();
    }, LIVE_TEXT_WRITE_INTERVAL_MS);
  }
}

function fetchJob(): Promise<Response> {
  // oxlint-disable-next-line restricted/no-raw-fetch -- standalone test page without endpoints
  return fetch("/job");
}

/** Any answered HTTP call proves the edge is reachable, as call-api does. */
async function readJob(tailUnread = false): Promise<void> {
  // A read lost on the wire is repeated once, as call-api does.
  const response = await fetchJob()
    .catch(() => fetchJob())
    .catch(() => null);
  if (!response?.ok) {
    return;
  }
  const job = jobSchema.parse(await response.json());
  recordBrowserEdgeResponse({
    at: Date.now(),
    requestId: crypto.randomUUID(),
    edgeRequestId: null,
    node: "s1",
    status: response.status,
  });
  answer = { messages: [{ id: ANSWER_ID, content: job.text }] };
  if (job.status === "completed") {
    liveText.settle(answer);
  }
  showAnswer();
  show("status", job.status);
  if (tailUnread && job.status !== "completed") {
    setTimeout(() => void readJob(), LIVE_TEXT_WRITE_INTERVAL_MS);
  }
}

registerEventStreamTransport((url) => createEventStreamSocket(url));
void readJob();
subscribeToChannel(
  channel,
  "__event__",
  (event) => {
    const token = tokenSchema.safeParse(event.payload);
    if (token.success) {
      liveText.receive(
        {
          messages: [
            { id: ANSWER_ID, content: `${String(token.data.token)},` },
          ],
        },
        token.data.offset,
      );
      showAnswer();
    }
    const job = statusSchema.safeParse(event.payload);
    if (job.success) {
      show("status", job.data.status);
    }
  },
  () => undefined,
  defaultLocale,
  logger,
);
onChannelResync(
  channel,
  () => {
    show("resynced", "true");
    void readJob(true);
  },
  () => false,
);

// What a Stop or a new message does: its result arrives only as an event.
body.addEventListener("click", () => {
  void confirmChannelDelivery(channel).then((check) =>
    show("check", check.outcome),
  );
});

// What a chat with a running answer does while the user only reads.
body.addEventListener("keydown", (event) => {
  if (event.key === "s") {
    // Stop: the request goes over HTTP, its result arrives as an event.
    // oxlint-disable-next-line restricted/no-raw-fetch -- standalone test page without endpoints
    void fetch("/stop", { method: "POST" })
      .then(() => confirmChannelDelivery(channel))
      .then((check) => show("check", check.outcome))
      .catch(() => undefined);
    return;
  }
  awaitChannelEvents(channel);
  show("awaiting", "yes");
});

// Other traffic of an open page. It proves the path, and never shows the job.
setInterval(() => {
  // oxlint-disable-next-line restricted/no-raw-fetch -- standalone test page without endpoints
  void fetch("/other")
    .then((response) =>
      recordBrowserEdgeResponse({
        at: Date.now(),
        requestId: crypto.randomUUID(),
        edgeRequestId: null,
        node: "s1",
        status: response.status,
      }),
    )
    .catch(() => undefined);
}, 1_000);

setInterval(() => {
  show("transport", describeRealtimeTransport().transport);
  show("mode", describeEventStreamMode());
}, 100);
