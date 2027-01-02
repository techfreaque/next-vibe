/** A page that leaves during its first reconnect: whose loss was the socket? */
import { afterEach, beforeEach, expect, it, jest, spyOn } from "bun:test";

import {
  recordBrowserEdgeResponse,
  recordBrowserTransportFailure,
  resetBrowserTransportEvidenceForTests,
} from "../../logger/browser-transport-evidence";
import { OperationalOutcome } from "../../logger/operational-outcomes";
import { pageLifecycle } from "../../logger/page-lifecycle";
import type { WidgetData } from "../../core/utils/json";
import type { EndpointLogger } from "../../logger/types";
import type {
  RealtimeCloseEvent,
  RealtimeMessageEvent,
  RealtimeSocket,
} from "./event-stream-socket";
import { collectPageSocket } from "./page-socket.test-helpers";

class FakeSocket extends EventTarget {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSING = 2;
  static readonly CLOSED = 3;
  static sockets: FakeSocket[] = [];

  readyState = 0;

  constructor(readonly url: string) {
    super();
    collectPageSocket(FakeSocket.sockets, this);
  }

  send(): void {}

  close(): void {
    this.readyState = 2;
  }

  open(): void {
    this.readyState = 1;
    this.dispatchEvent(new Event("open"));
    this.frame({
      type: "subscribed",
      channel: "thread",
      cursor: 1,
      complete: true,
    });
  }

  frame(data: WidgetData): void {
    this.dispatchEvent(
      Object.assign(new Event("message"), { data: JSON.stringify(data) }),
    );
  }

  drop(code: number, wasClean: boolean): void {
    this.readyState = 3;
    this.dispatchEvent(
      Object.assign(new Event("close"), { code, reason: "", wasClean }),
    );
  }
}

/** The event stream that races a pending upgrade: it only ever fails here. */
class FailingStream implements RealtimeSocket {
  readyState = 0;
  private readonly onClose = new Set<(event: RealtimeCloseEvent) => void>();

  addEventListener(type: "open" | "error", listener: () => void): void;
  addEventListener(
    type: "message",
    listener: (event: RealtimeMessageEvent) => void,
  ): void;
  addEventListener(
    type: "close",
    listener: (event: RealtimeCloseEvent) => void,
  ): void;
  addEventListener(
    type: string,
    listener: (event: RealtimeCloseEvent & RealtimeMessageEvent) => void,
  ): void {
    if (type === "close") {
      this.onClose.add((event) => listener({ ...event, data: "" }));
    }
  }

  send(): void {}

  close(): void {
    this.readyState = 2;
  }

  fail(reason: string): void {
    this.readyState = 3;
    for (const listener of this.onClose) {
      listener({ code: 1006, reason, wasClean: false });
    }
  }
}

const STILL_DOWN = "[WS Client] Connection was still down when the page left";
const saved = ["window", "document", "WebSocket"].map(
  (name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)] as const,
);
const savedOnline = Object.getOwnPropertyDescriptor(navigator, "onLine");
let page = new EventTarget();
let tab = Object.assign(new EventTarget(), {
  visibilityState: "visible",
  cookie: "",
});
let rows: string[] = [];
let scenario = 0;
let jitter = spyOn(Math, "random");

beforeEach(() => {
  jest.useFakeTimers();
  jitter = spyOn(Math, "random").mockReturnValue(0);
  rows = [];
  FakeSocket.sockets = [];
  page = Object.assign(new EventTarget(), {
    location: { protocol: "https:", host: "example.com" },
  });
  tab = Object.assign(new EventTarget(), {
    visibilityState: "visible",
    cookie: "",
  });
  for (const [name, value] of [
    ["window", page],
    ["document", tab],
    ["WebSocket", FakeSocket],
  ] as const) {
    Object.defineProperty(globalThis, name, { configurable: true, value });
  }
  setOnline(true);
  resetBrowserTransportEvidenceForTests();
});

afterEach(() => {
  jest.useRealTimers();
  jitter.mockRestore();
  for (const [name, descriptor] of saved) {
    if (descriptor) {
      Object.defineProperty(globalThis, name, descriptor);
    } else {
      Reflect.deleteProperty(globalThis, name);
    }
  }
  Object.defineProperty(
    navigator,
    "onLine",
    savedOnline ?? { configurable: true, value: undefined },
  );
});

function setOnline(value: boolean): void {
  Object.defineProperty(navigator, "onLine", { configurable: true, value });
  page.dispatchEvent(new Event(value ? "online" : "offline"));
}

function show(visibilityState: "visible" | "hidden"): void {
  tab.visibilityState = visibilityState;
  tab.dispatchEvent(new Event("visibilitychange"));
}

function leave(): void {
  page.dispatchEvent(
    Object.assign(new Event("pagehide"), { persisted: false }),
  );
}

function edgeAnswers(): void {
  recordBrowserEdgeResponse({
    at: Date.now(),
    requestId: "signed-urls",
    edgeRequestId: null,
    node: "s1",
    status: 200,
  });
}

/** A page and its first socket, which has not answered yet. */
async function openedPage(beforeConnect?: () => void): Promise<{
  socket: FakeSocket;
  streams: FailingStream[];
  keepOpen: () => void;
}> {
  const note = (message: string): void => {
    rows.push(message);
  };
  const logger: EndpointLogger = {
    isDebugEnabled: false,
    debug: () => undefined,
    info: note,
    warn: note,
    vibe: () => undefined,
    error: note,
  };
  scenario += 1;
  // A fresh module instance per case: its outage state is module-level.
  const client: typeof import("./client") = await import(
    `./client?left=${scenario}`
  );
  pageLifecycle();
  const streams: FailingStream[] = [];
  client.registerEventStreamTransport(() => {
    const stream = new FailingStream();
    streams.push(stream);
    return stream;
  });
  beforeConnect?.();
  client.subscribeToChannel<{ payload: { reply?: string } }>(
    "thread",
    "__event__",
    () => undefined,
    () => undefined,
    "en-US",
    logger,
  );
  const socket = FakeSocket.sockets[0];
  if (!socket) {
    expect.unreachable("no socket was opened");
  }
  return {
    socket,
    streams,
    keepOpen: () => client.preWarmChannel("thread", "en-US", logger),
  };
}

/** A page whose socket has been open for a minute. */
async function connectedPage(): Promise<FakeSocket> {
  const { socket, keepOpen } = await openedPage();
  socket.open();
  jest.advanceTimersByTime(60_000);
  // An answer is being written: the socket stays open in the background.
  keepOpen();
  socket.frame({
    channel: "thread",
    event: "__event__",
    data: { payload: {} },
    seq: 2,
  });
  rows = [];
  return socket;
}

// Prod MCWjWm6o03IdaTI5: Firefox says goodbye when the page starts to leave,
// on a reload from its own toolbar without any navigation event.
it.each([
  [1001, 1_047, OperationalOutcome.WS_CLOSED_ON_UNLOAD],
  [1001, 2_463, OperationalOutcome.WS_CLOSED_ON_UNLOAD],
  [1001, 5_100, STILL_DOWN],
  [1000, 1_047, STILL_DOWN],
])("closed cleanly with %i, page left %i ms later", async (code, ms, row) => {
  const socket = await connectedPage();
  socket.drop(code, true);
  jest.advanceTimersByTime(ms);
  leave();
  expect(rows).toContain(row);
  expect(rows.includes(STILL_DOWN)).toBe(row === STILL_DOWN);
});

// Prod gTHqL-oPjrcGru6r 12-30: iPad, lost in the background.
it.each([
  [52, true, OperationalOutcome.WS_BACKGROUND_OUTAGE_LEFT_UNSEEN],
  [52, false, STILL_DOWN],
  [2_000, true, STILL_DOWN],
])(
  "found dead %i ms after the return, edge answers: %p",
  async (afterReturnMs, answers, row) => {
    const socket = await connectedPage();
    show("hidden");
    jest.advanceTimersByTime(2_050);
    show("visible");
    jest.advanceTimersByTime(afterReturnMs);
    socket.drop(1006, false);
    jest.advanceTimersByTime(965);
    if (answers) {
      edgeAnswers();
    }
    show("hidden");
    jest.advanceTimersByTime(290);
    leave();
    expect(rows).toContain(row);
    expect(rows.includes(STILL_DOWN)).toBe(row === STILL_DOWN);
  },
);

// Prod L8Y-HbrfLLMjhvfl 12-30: a laptop woke up without its wifi.
it.each([
  [false, OperationalOutcome.WS_OUTAGE_VISITOR_NETWORK_DOWN],
  [true, STILL_DOWN],
])("retry refused with the browser online: %p", async (online, row) => {
  const socket = await connectedPage();
  socket.drop(1006, false);
  jest.advanceTimersByTime(300);
  setOnline(false);
  if (online) {
    setOnline(true);
  }
  const retry = FakeSocket.sockets.at(-1);
  expect(retry).not.toBe(socket);
  retry?.drop(1006, false);
  setOnline(true);
  jest.advanceTimersByTime(1_200);
  leave();
  expect(rows).toContain(row);
  expect(rows.includes(STILL_DOWN)).toBe(row === STILL_DOWN);
});

// Prod eF-H84X84MPhjLs4 12-30: an Android tab back from 14 minutes frozen.
it.each([
  ["after a wake", 222, "fails", OperationalOutcome.WS_BACKGROUND_OUTAGE_LEFT_UNSEEN],
  ["after a wake", 222, "is not used", STILL_DOWN],
  ["after a wake", 1_500, "fails", STILL_DOWN],
  ["long after a wake", 222, "fails", STILL_DOWN],
])(
  "first handshake lost %s, seen for %i ms, HTTP %s",
  async (when, visibleMs, http, row) => {
    // The retry is still waiting for its turn when the tab is hidden again.
    jitter.mockReturnValue(0.99);
    const { socket } = await openedPage(() => {
      show("hidden");
      tab.dispatchEvent(new Event("freeze"));
      jest.advanceTimersByTime(840_000);
      show("visible");
      tab.dispatchEvent(new Event("resume"));
      if (when === "long after a wake") {
        jest.advanceTimersByTime(4_100);
      }
    });
    jest.advanceTimersByTime(267);
    socket.drop(1006, false);
    jest.advanceTimersByTime(visibleMs);
    if (http === "fails") {
      recordBrowserTransportFailure("http", "page-read", Date.now());
    }
    show("hidden");
    jest.advanceTimersByTime(65);
    leave();
    expect(rows).toContain(row);
    expect(rows.includes(STILL_DOWN)).toBe(row === STILL_DOWN);
  },
);

// Prod iT-2azRJU5o_pPou 12-31: Firefox, both connections cut by a navigation.
it.each([
  [5, true, 563, OperationalOutcome.WS_CLOSED_ON_UNLOAD],
  [300, true, 563, OperationalOutcome.WS_CLOSED_ON_UNLOAD],
  [5, false, 563, STILL_DOWN],
])(
  "upgrade ended %i ms after its racing stream, clean: %p, left %i ms later",
  async (apartMs, clean, leftMs, row) => {
    const { socket, streams } = await openedPage();
    jest.advanceTimersByTime(1_000);
    edgeAnswers();
    expect(streams).toHaveLength(1);
    jest.advanceTimersByTime(316);
    streams[0]?.fail("event-stream-network:TypeError");
    jest.advanceTimersByTime(apartMs);
    socket.drop(1006, clean);
    jest.advanceTimersByTime(leftMs);
    leave();
    expect(rows).toContain(row);
    expect(rows.includes(STILL_DOWN)).toBe(row === STILL_DOWN);
  },
);

// Prod iT-2azRJU5o_pPou 01-02: Firefox, a tab back from its park, the person
// navigates at once. Only the socket was connecting; the next document took
// 764 ms. A slower one is still the same navigation.
it.each([
  [true, 764, OperationalOutcome.WS_CLOSED_ON_UNLOAD],
  [true, 4_000, OperationalOutcome.WS_CLOSED_ON_UNLOAD],
  [false, 764, STILL_DOWN],
])(
  "connecting socket ended, clean: %p, page left %i ms later",
  async (clean, leftMs, row) => {
    const { socket } = await openedPage();
    jest.advanceTimersByTime(571);
    socket.drop(1006, clean);
    jest.advanceTimersByTime(leftMs);
    leave();
    expect(rows).toContain(row);
    expect(rows.includes(STILL_DOWN)).toBe(row === STILL_DOWN);
  },
);

// Prod L8Y-HbrfLLMjhvfl 01-01: Safari, socket cut 276 ms before the page left.
it.each([
  ["before the first retry", 0.99, 276, OperationalOutcome.WS_CLOSED_ON_UNLOAD],
  ["during the first retry", 0, 900, STILL_DOWN],
])("open socket lost, page left %s", async (when, random, leftMs, row) => {
  const socket = await connectedPage();
  jitter.mockReturnValue(random);
  socket.drop(1006, false);
  jest.advanceTimersByTime(leftMs);
  expect(FakeSocket.sockets.length > 1).toBe(when === "during the first retry");
  leave();
  expect(rows).toContain(row);
  expect(rows.includes(STILL_DOWN)).toBe(row === STILL_DOWN);
});
