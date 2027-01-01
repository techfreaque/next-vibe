import { expect, it, jest } from "bun:test";

import {
  AUTH_TOKEN_COOKIE_NAME,
  LEAD_ID_COOKIE_NAME,
  VISITOR_PASS_COOKIE_NAME,
} from "@/env/constants";

import {
  createSharedExpiryStore,
  type SharedExpiryKv,
} from "../shared-expiry-store";
import {
  NOTE_UNANSWERED_AFTER_MS,
  noteArrivedSend,
  noteWhileUnanswered,
  sendArrival,
} from "./arrived-requests";

const PATH = "/api/en-US/vibe/agent/ai-stream/stream";
const id = "7c0f5b1e-0000-4000-8000-000000000001";

function sharedRedis(): SharedExpiryKv & { down: boolean } {
  const values = new Map<string, string>();
  const redis = {
    down: false,
    get: async (key: string): Promise<string | null> => {
      if (redis.down) {
        return Promise.reject(new Error("down"));
      }
      return values.get(key) ?? null;
    },
    setWithTtl: async (key: string, value: string): Promise<void> => {
      values.set(key, value);
    },
    setIfAbsent: async (): Promise<boolean> => true,
    delete: async (): Promise<void> => undefined,
  };
  return redis;
}

function from(cookie: string | null, method = "POST"): Request {
  return new Request(`https://example.com${PATH}`, {
    method,
    headers: cookie === null ? {} : { cookie },
  });
}

const member = `${LEAD_ID_COOKIE_NAME}=lead-1; ${AUTH_TOKEN_COOKIE_NAME}=token-1`;
const guest = `${LEAD_ID_COOKIE_NAME}=lead-2; ${VISITOR_PASS_COOKIE_NAME}=lead-2.1.signed`;

it("knows on one node what arrived on the other", async () => {
  const redis = sharedRedis();
  const nodeA = createSharedExpiryStore("t:", () => redis);
  const nodeB = createSharedExpiryStore("t:", () => redis);
  expect(await sendArrival(from(member, "GET"), id, nodeB)).toBe("no");
  await noteArrivedSend(from(member), PATH, id, "begun", nodeA);
  expect(await sendArrival(from(member, "GET"), id, nodeB)).toBe("begun");
  await noteArrivedSend(from(member), PATH, id, "whole", nodeB);
  expect(await sendArrival(from(member, "GET"), id, nodeA)).toBe("whole");
  await noteArrivedSend(from(guest), PATH, "guest-message", "whole", nodeB);
  expect(await sendArrival(from(guest, "GET"), "guest-message", nodeA)).toBe(
    "whole",
  );
});

it("answers anyone else like an unknown id", async () => {
  const redis = sharedRedis();
  const node = createSharedExpiryStore("t:", () => redis);
  await noteArrivedSend(from(member), PATH, id, "begun", node);
  const strangers = [
    guest,
    `${VISITOR_PASS_COOKIE_NAME}=lead-1.1.forged`,
    `${LEAD_ID_COOKIE_NAME}=lead-1; ${AUTH_TOKEN_COOKIE_NAME}=token-2`,
  ];
  for (const stranger of strangers) {
    const asked = await sendArrival(from(stranger, "GET"), id, node);
    const unknown = await sendArrival(from(stranger, "GET"), "never", node);
    expect(asked).toBe("no");
    expect(asked).toBe(unknown);
  }
  // Without a proof of its own a browser learns nothing about any id, not even
  // with a lead id it read in a link.
  await noteArrivedSend(from(guest), PATH, "guest-message", "whole", node);
  for (const cookie of [null, `${LEAD_ID_COOKIE_NAME}=lead-2`]) {
    for (const asked of [id, "guest-message", "never"]) {
      expect(
        await sendArrival(from(cookie, "GET"), asked, node),
      ).toBeUndefined();
    }
  }
});

it("does not say 'not seen' when the shared memory cannot be read", async () => {
  const redis = sharedRedis();
  const node = createSharedExpiryStore("t:", () => redis);
  redis.down = true;
  expect(await sendArrival(from(member, "GET"), id, node)).toBeUndefined();
});

it("knows a call it still works on, and none it answered at once", async () => {
  jest.useFakeTimers();
  try {
    const node = createSharedExpiryStore("t:", () => sharedRedis());
    const read = from(member, "GET");
    const slow = "7c0f5b1e-0000-4000-8000-000000000002";
    noteWhileUnanswered(read, "/api/en-US/credits", id, node)();
    noteWhileUnanswered(read, "/api/en-US/credits", slow, node);
    noteWhileUnanswered(read, "/en-US/models", "page", node);
    jest.advanceTimersByTime(NOTE_UNANSWERED_AFTER_MS);
    await Promise.resolve();
    expect(await sendArrival(read, slow, node)).toBe("begun");
    expect(await sendArrival(read, id, node)).toBe("no");
    expect(await sendArrival(read, "page", node)).toBe("no");
  } finally {
    jest.useRealTimers();
  }
});
