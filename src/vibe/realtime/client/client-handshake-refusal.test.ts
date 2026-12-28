import { expect, it, jest } from "bun:test";

import { OperationalOutcome } from "../../logger/operational-outcomes";
import type { EndpointLogger, LoggerMetadata } from "../../logger/types";
import {
  parseWsHandshakeRefusal,
  WS_HANDSHAKE_REFUSAL_COOKIE,
  WsHandshakeRefusalReason,
  wsHandshakeRefusalCookie,
} from "../core/handshake-refusal";
import { collectPageSocket } from "./page-socket.test-helpers";

class TestSocket extends EventTarget {
  static readonly CONNECTING = 0;
  static readonly OPEN = 1;
  static readonly CLOSED = 3;
  static readonly sockets: TestSocket[] = [];

  readyState = TestSocket.CONNECTING;
  readonly sent: string[] = [];

  constructor(readonly url: string) {
    super();
    collectPageSocket(TestSocket.sockets, this);
  }

  send(frame: string): void {
    this.sent.push(frame);
  }

  close(): void {
    this.readyState = TestSocket.CLOSED;
  }

  open(): void {
    this.readyState = TestSocket.OPEN;
    this.dispatchEvent(new Event("open"));
  }

  drop(code: number, reason: string): void {
    this.readyState = TestSocket.CLOSED;
    this.dispatchEvent(
      Object.assign(new Event("close"), { code, reason, wasClean: false }),
    );
  }

  requestId(): string {
    return new URL(this.url).searchParams.get("requestId") ?? "";
  }
}

it("writes and reads the refusal marker only for a handshake id", () => {
  const id = "48D89C3F-FCA3-4F18-B7E9-0BCEF660B02E";
  const cookie = wsHandshakeRefusalCookie(
    WsHandshakeRefusalReason.UPGRADE_STRIPPED,
    id,
    true,
  );
  expect(cookie).toBe(
    `${WS_HANDSHAKE_REFUSAL_COOKIE}=upgrade-stripped.48d89c3f-fca3-4f18-b7e9-0bcef660b02e; Path=/; Max-Age=600; SameSite=Lax; Secure`,
  );
  expect(
    wsHandshakeRefusalCookie(
      WsHandshakeRefusalReason.MALFORMED_KEY,
      "not-an-id;x=1",
      false,
    ),
  ).toBeNull();
  expect(
    parseWsHandshakeRefusal(
      `csrf=a; ${(cookie ?? "").split(";")[0] ?? ""}; other=b`,
    ),
  ).toEqual({
    reason: "upgrade-stripped",
    requestId: "48d89c3f-fca3-4f18-b7e9-0bcef660b02e",
  });
  expect(
    parseWsHandshakeRefusal(`${WS_HANDSHAKE_REFUSAL_COOKIE}=bogus.abc`),
  ).toBeNull();
});

it("reports an outage whose handshakes the hub saw altered as an outcome, others stay errors", async () => {
  const originalSocket = globalThis.WebSocket;
  const fakeWindow = Object.assign(new EventTarget(), {
    location: { protocol: "https:", host: "example.com" },
  });
  const fakeDocument = Object.assign(new EventTarget(), {
    visibilityState: "visible",
    cookie: "",
  });
  const onlineDescriptor = Object.getOwnPropertyDescriptor(navigator, "onLine");
  const errors: LoggerMetadata[] = [];
  const info: LoggerMetadata[] = [];
  const infoMessages: string[] = [];
  const logger: EndpointLogger = {
    isDebugEnabled: false,
    debug: () => undefined,
    info: (message, context) => {
      info.push({ message, context });
      infoMessages.push(message);
    },
    warn: () => undefined,
    vibe: () => undefined,
    error: (message, context) => {
      errors.push({ message, context });
    },
  };
  const markRefused = (socket: TestSocket | undefined): void => {
    const cookie = wsHandshakeRefusalCookie(
      WsHandshakeRefusalReason.UPGRADE_STRIPPED,
      socket?.requestId(),
      true,
    );
    fakeDocument.cookie = (cookie ?? "").split(";")[0] ?? "";
  };
  jest.useFakeTimers();
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: fakeWindow,
  });
  Object.defineProperty(globalThis, "document", {
    configurable: true,
    value: fakeDocument,
  });
  Object.defineProperty(globalThis, "WebSocket", {
    configurable: true,
    value: TestSocket,
  });
  Object.defineProperty(navigator, "onLine", {
    configurable: true,
    value: true,
  });
  try {
    const { preWarmChannel } = await import("./client");
    preWarmChannel("test", "en-US", logger);
    const first = TestSocket.sockets.at(-1);
    first?.open();
    jest.advanceTimersByTime(1_000);

    // Prod 12-11 08:31-09:44: a proxy dropped Upgrade on every handshake;
    // the hub answered 426 and named each one in the refusal cookie.
    first?.drop(1006, "");
    for (const delay of [1000, 2000, 4000, 8000, 16000, 30000]) {
      jest.advanceTimersByTime(delay);
      const attempt = TestSocket.sockets.at(-1);
      markRefused(attempt);
      attempt?.drop(1006, "");
    }
    expect(errors).toEqual([]);
    const altered = info.filter(
      (_entry, index) =>
        infoMessages[index] ===
        OperationalOutcome.WS_HANDSHAKE_ALTERED_BY_NETWORK,
    );
    expect(altered).toHaveLength(2);
    expect(altered[0]).toMatchObject({
      context: {
        dropReportTrigger: "deadline",
        handshakeRefusal: "upgrade-stripped",
      },
    });
    expect(altered[1]).toMatchObject({
      context: { attempts: 6, nextRetryMs: 60_000 },
    });

    // The slow retry still runs: a network change can let it through.
    jest.advanceTimersByTime(60_000);
    const recovered = TestSocket.sockets.at(-1);
    recovered?.open();
    jest.advanceTimersByTime(1_000);

    // A marker naming some other handshake proves nothing about this outage.
    fakeDocument.cookie = `${WS_HANDSHAKE_REFUSAL_COOKIE}=upgrade-stripped.00000000-0000-4000-8000-000000000000`;
    recovered?.drop(1006, "");
    for (const delay of [1000, 2000, 4000, 8000, 16000]) {
      jest.advanceTimersByTime(delay);
      TestSocket.sockets.at(-1)?.drop(1006, "");
    }
    expect(errors).toMatchObject([
      {
        message:
          "[WS Client] Connection did not recover by the outage deadline",
        // The report names the pending attempt's transport (prod
        // uFAUD0NKlji0i3rS).
        context: {
          transportMode: expect.any(String),
          wsFallbackFailedHandshakes: expect.any(Number),
        },
      },
    ]);
  } finally {
    jest.useRealTimers();
    Object.defineProperty(globalThis, "WebSocket", {
      configurable: true,
      value: originalSocket,
    });
    if (onlineDescriptor) {
      Object.defineProperty(navigator, "onLine", onlineDescriptor);
    }
    Reflect.deleteProperty(globalThis, "window");
    Reflect.deleteProperty(globalThis, "document");
  }
});
