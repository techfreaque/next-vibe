import { beforeEach, describe, expect, jest, test } from "bun:test";

import { createEndpointLogger } from "next-vibe/logger/server";

import { incognitoPageContactChannel } from "../../agent/ai-stream/stream/incognito-page-contact";
import {
  INCOGNITO_DEPARTURE_GRACE_MS,
  IncognitoDepartures,
} from "./incognito-departure";

const leadId = "11111111-1111-4111-8111-111111111111";
const threadId = "22222222-2222-4222-8222-222222222222";
const channel = incognitoPageContactChannel(leadId, threadId);
const guest = {
  isPublic: true as const,
  leadId,
  roles: ["enums.userRole.public" as const],
};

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
      async (left) => {
        stopped.push(left.threadId);
      },
      createEndpointLogger(false, "en-GLOBAL"),
    );
  });

  async function pass(ms: number): Promise<void> {
    jest.advanceTimersByTime(ms);
    await Promise.resolve();
    await Promise.resolve();
  }

  const leave = (): void => departures.left(channel, guest);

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

  test("cannot be ended by another person", async () => {
    departures.left(channel, { ...guest, leadId: crypto.randomUUID() });
    departures.left("user/nobody/incognito-page/nothing", guest);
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
