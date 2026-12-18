import { afterEach, describe, expect, it, spyOn } from "bun:test";

import {
  createEventStreamSocket,
  describeEventStreamMode,
  EventStreamSocket,
  LongPollEventStreamSocket,
  resetEventStreamModeForTests,
} from "./event-stream-socket";

const URL_BASE = "https://unbottled.ai/ws/events?requestId=mode-test-000001";

/** A path that holds the streaming response: fetch never answers. */
function holdFetch(): () => void {
  const original = globalThis.fetch;
  const held = (): Promise<Response> => new Promise<Response>(() => undefined);
  globalThis.fetch = Object.assign(held, { preconnect: original.preconnect });
  return () => {
    globalThis.fetch = original;
  };
}

const flush = (): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, 0);
  });

describe("event stream mode", () => {
  afterEach(() => {
    resetEventStreamModeForTests();
  });

  it("polls after a stream whose open event the path held back (prod kFmo4rJKgq-5Ab6F)", async () => {
    const restore = holdFetch();
    const started = Date.now();
    const clock = spyOn(Date, "now").mockReturnValue(started);
    try {
      const first = createEventStreamSocket(URL_BASE);
      expect(first).toBeInstanceOf(EventStreamSocket);
      await flush();
      // The page's handshake deadline closes it 15 s later.
      clock.mockReturnValue(started + 15_000);
      first.close(4000, "handshake-timeout");
      expect(describeEventStreamMode()).toBe("long-poll");
      const next = createEventStreamSocket(URL_BASE);
      expect(next).toBeInstanceOf(LongPollEventStreamSocket);
      next.close();
    } finally {
      clock.mockRestore();
      restore();
    }
  });

  it("keeps streaming when the page closed a stream that was just requested", async () => {
    const restore = holdFetch();
    try {
      const socket = createEventStreamSocket(URL_BASE);
      await flush();
      socket.close();
      expect(describeEventStreamMode()).toBe("stream");
      expect(createEventStreamSocket(URL_BASE)).toBeInstanceOf(
        EventStreamSocket,
      );
    } finally {
      restore();
    }
  });
});
