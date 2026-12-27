import { expect, it } from "bun:test";

import {
  recordWsBroadcast,
  recordWsRedisDelivery,
  recordWsRedisFrame,
  recordWsRedisPublish,
  recordWsRedisPublishEnqueue,
  takeWsActivitySummary,
} from "./activity";

it("reports Redis parsing and delivery separately and omits channel bindings", () => {
  takeWsActivitySummary();
  recordWsBroadcast(
    'user/fixture-owner/ws-chat-[threadId]-messages-GET-{"threadId":"fixture-thread"}',
    2_048,
    28,
  );
  recordWsRedisFrame(895, 1);
  recordWsRedisDelivery(21);
  const summary = takeWsActivitySummary();
  expect(summary).toContain(
    "max 2KB on user/*/ws-chat-[threadId]-messages-GET,",
  );
  expect(summary).toContain("1ms parsing");
  expect(summary).toContain("1 Redis deliveries, 21ms handling, slowest 21ms");
  expect(summary).not.toContain("fixture");
  expect(takeWsActivitySummary()).toBeUndefined();
});

it("keeps publisher-only work visible and distinguishes encoding from enqueueing", () => {
  takeWsActivitySummary();
  recordWsRedisPublish(400, 5, 0);
  recordWsRedisPublish(900, 2, 0);
  recordWsRedisPublishEnqueue(6);
  recordWsRedisPublishEnqueue(1);
  expect(takeWsActivitySummary()).toContain(
    "2 Redis publishes, max 900 chars, 7ms serializing, 7ms enqueuing, slowest enqueue 6ms",
  );
  expect(takeWsActivitySummary()).toBeUndefined();
});
