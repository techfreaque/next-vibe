import { beforeEach, describe, expect, jest, test } from "bun:test";

import { createEndpointLogger } from "next-vibe/logger/server";

import { incognitoPageContactChannel } from "../../agent/ai-stream/stream/incognito-page-contact";
import type { AnyEndpointEventEnvelope } from "../core/structured-events";
import {
  type IncognitoDeparture,
  INCOGNITO_DEPARTURE_GRACE_MS,
  IncognitoDepartures,
} from "./incognito-departure";

const leadId = "11111111-1111-4111-8111-111111111111";
const threadId = "22222222-2222-4222-8222-222222222222";
const channel = incognitoPageContactChannel(leadId, threadId);
const goodbye: IncognitoDeparture = {
  threadId,
  user: { isPublic: true, leadId, roles: ["enums.userRole.public"] },
  locale: "en-GLOBAL",
};

function envelope(
  payload: IncognitoDeparture | { threadId: string },
): AnyEndpointEventEnvelope {
  return {
    endpointPath: [],
    endpointMethod: "POST",
    eventName: "incognito-departure",
    responseData: {},
    requestData: {},
    urlPathParams: {},
    payload,
  };
}

describe("an incognito chat whose page said goodbye", () => {
  const pages = new Set<string>();
  let stopped: string[] = [];
  let departures: IncognitoDepartures;

  beforeEach(() => {
    jest.useFakeTimers();
    pages.clear();
    stopped = [];
    departures = new IncognitoDepartures(
      async (asked) => pages.has(asked),
      async (departure) => {
        stopped.push(departure.threadId);
      },
      createEndpointLogger(false, "en-GLOBAL"),
    );
  });

  async function pass(ms: number): Promise<void> {
    jest.advanceTimersByTime(ms);
    await Promise.resolve();
    await Promise.resolve();
  }

  const leave = (): void =>
    departures.receive("incognito-departure", envelope(goodbye));

  test("is stopped when no page comes, not before", async () => {
    leave();
    await pass(INCOGNITO_DEPARTURE_GRACE_MS - 1);
    expect(stopped).toEqual([]);
    await pass(1);
    expect(stopped).toEqual([threadId]);
  });

  test("goes on after a reload, also when the line drops afterwards", async () => {
    leave();
    departures.returned(channel);
    await pass(INCOGNITO_DEPARTURE_GRACE_MS * 2);
    expect(stopped).toEqual([]);
  });

  test("goes on while another tab holds the chat", async () => {
    pages.add(channel);
    leave();
    await pass(INCOGNITO_DEPARTURE_GRACE_MS);
    expect(stopped).toEqual([]);
  });

  test("goes on without a goodbye, however long no page is there", async () => {
    departures.returned(channel);
    await pass(INCOGNITO_DEPARTURE_GRACE_MS * 10);
    expect(stopped).toEqual([]);
  });

  test("ignores a message it cannot read", async () => {
    departures.receive("incognito-departure", envelope({ threadId }));
    await pass(INCOGNITO_DEPARTURE_GRACE_MS);
    expect(stopped).toEqual([]);
  });

  test("forgets what waits when the hub closes", async () => {
    leave();
    departures.close();
    await pass(INCOGNITO_DEPARTURE_GRACE_MS);
    expect(stopped).toEqual([]);
  });
});
