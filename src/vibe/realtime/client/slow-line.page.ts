/**
 * The page slow-line.e2e.test.ts loads: the real realtime
 * client, wired like useEndpoint. It reads the job once, listens for its
 * events, and reads again when the client asks for a resync.
 */

import { getDocumentBody } from "next-vibe/ui/lib/dom";
import { z } from "zod";

import { defaultLocale } from "../../core/i18n/core/config";
import { recordBrowserEdgeResponse } from "../../logger/browser-transport-evidence";
import type { EndpointLogger } from "../../logger/types";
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

const tokenSchema = z.object({ token: z.number() });
const tokens: number[] = [];
const jobSchema = z.object({ status: z.string() });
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

/** Any answered HTTP call proves the edge is reachable, as call-api does. */
async function readJob(): Promise<void> {
  // oxlint-disable-next-line restricted/no-raw-fetch -- standalone test page without endpoints
  const response = await fetch("/job").catch(() => null);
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
  show("status", job.status);
}

registerEventStreamTransport((url) => createEventStreamSocket(url));
void readJob();
subscribeToChannel(
  channel,
  "__event__",
  (event) => {
    const token = tokenSchema.safeParse(event.payload);
    if (token.success) {
      tokens.push(token.data.token);
      show("tokens", tokens.join(","));
    }
    const job = jobSchema.safeParse(event.payload);
    if (job.success) {
      show("status", job.data.status);
    }
  },
  defaultLocale,
  logger,
);
onChannelResync(
  channel,
  () => {
    show("resynced", "true");
    void readJob();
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
body.addEventListener("keydown", () => {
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
