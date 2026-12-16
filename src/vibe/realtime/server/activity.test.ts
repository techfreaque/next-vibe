import { expect, it } from "bun:test";

import {
  recordWsBroadcast,
  recordWsRedisDelivery,
  recordWsRedisFrame,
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
  expect(summary).toContain("max 2KB on user/*/ws-chat-[threadId]-messages-GET,");
  expect(summary).toContain("1ms parsing");
  expect(summary).toContain("1 Redis deliveries, 21ms handling, slowest 21ms");
  expect(summary).not.toContain("fixture");
  expect(takeWsActivitySummary()).toBeUndefined();
});
