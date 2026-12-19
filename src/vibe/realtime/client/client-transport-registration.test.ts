import { describe, expect, it } from "bun:test";

import {
  describeRealtimeTransport,
  registerEventStreamTransport,
  registerWsTicketProvider,
} from "./client";
import { createEventStreamSocket } from "./event-stream-socket";

describe("transport registration (prod uFAUD0NKlji0i3rS)", () => {
  it("keeps the event stream while an older subscription is still mounted", () => {
    const unregisterOlder = registerEventStreamTransport((url) =>
      createEventStreamSocket(url),
    );
    const unregisterNewer = registerEventStreamTransport((url) =>
      createEventStreamSocket(url),
    );
    unregisterNewer();
    expect(describeRealtimeTransport().eventStreamAvailable).toBe(true);
    // A second cleanup of the same mount changes nothing.
    unregisterNewer();
    expect(describeRealtimeTransport().eventStreamAvailable).toBe(true);
    unregisterOlder();
    expect(describeRealtimeTransport().eventStreamAvailable).toBe(false);
  });

  it("keeps an upgrade ticket provider while an older subscription is still mounted", () => {
    const provider = async (): Promise<string | null> => null;
    const unregisterOlder = registerWsTicketProvider(provider);
    const unregisterNewer = registerWsTicketProvider(async () => null);
    unregisterNewer();
    expect(describeRealtimeTransport().ticketProviderAvailable).toBe(true);
    unregisterOlder();
    expect(describeRealtimeTransport().ticketProviderAvailable).toBe(false);
  });
});
