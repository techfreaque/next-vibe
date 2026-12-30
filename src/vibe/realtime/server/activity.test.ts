import { expect, it } from "bun:test";

import {
  recordWsBroadcast,
  recordWsNativeUpgrade,
  recordWsRedisDelivery,
  recordWsRedisFrame,
  recordWsRedisPublish,
  recordWsRedisPublishEnqueue,
  summarizeWsNativeUpgrades,
  takeWsActivitySummary,
} from "./activity";

it("reports only native upgrade time that overlaps the sampled stall", () => {
  recordWsNativeUpgrade(1_000, 1_003);
  recordWsNativeUpgrade(1_008, 1_017);
  recordWsNativeUpgrade(1_030, 1_037);
  expect(summarizeWsNativeUpgrades(1_010, 1_035)).toEqual([
    { durationMs: 9, overlapMs: 7 },
    { durationMs: 7, overlapMs: 5 },
  ]);
  expect(summarizeWsNativeUpgrades(1_017, 1_030)).toBeUndefined();
});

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
  recordWsRedisPublish(
    'user/fixture-owner/ws-chat-[threadId]-messages-GET-{"threadId":"fixture-thread"}',
    400,
    5,
    "tool-result",
  );
  recordWsRedisPublish(
    'user/fixture-owner/ws-example-[recordId]-GET-{"recordId":"fixture-record"}',
    900,
    2,
    "message-created",
  );
  recordWsRedisPublishEnqueue(6);
  recordWsRedisPublishEnqueue(1);
  const summary = takeWsActivitySummary();
  expect(summary).toContain(
    "2 Redis publishes, max 900 chars on user/*/ws-example-[recordId]-GET (message-created), 7ms serializing, 7ms enqueuing, slowest enqueue 6ms",
  );
  expect(summary).toContain(
    "slowest Redis serialization 5ms on user/*/ws-chat-[threadId]-messages-GET (tool-result)",
  );
  expect(summary).not.toContain("fixture");
  expect(takeWsActivitySummary()).toBeUndefined();
});

it("omits unstructured event names from the publisher summary", () => {
  takeWsActivitySummary();
  recordWsRedisPublish("ws-example-GET", 900, 2, "message-created fixture secret");
  const summary = takeWsActivitySummary();
  expect(summary).toContain("ws-example-GET (unclassified event)");
  expect(summary).not.toContain("fixture");
});
