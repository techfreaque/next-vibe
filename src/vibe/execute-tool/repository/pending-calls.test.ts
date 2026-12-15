import { expect, it } from "bun:test";

import { PendingCalls } from "./pending-calls";

it("removes an expired task waiter without removing concurrent waiters", async () => {
  const taskId = crypto.randomUUID();
  const expires = PendingCalls.waitForTaskCompletion(taskId, 0);
  const first = PendingCalls.waitForTaskCompletion(taskId, 5_000);
  const second = PendingCalls.waitForTaskCompletion(taskId, 5_000);

  expect(await expires).toBeNull();
  expect(globalThis.__vibeTaskCompletionWaiters?.get(taskId)).toHaveLength(2);
  PendingCalls.notifyTaskCompletion(taskId, "status.completed");

  expect(await Promise.all([first, second])).toEqual([
    { status: "status.completed" },
    { status: "status.completed" },
  ]);
  expect(globalThis.__vibeTaskCompletionWaiters?.has(taskId)).toBe(false);
});

it("stops tracking a task when its final waiter expires", async () => {
  const taskId = crypto.randomUUID();

  expect(await PendingCalls.waitForTaskCompletion(taskId, 0)).toBeNull();
  expect(globalThis.__vibeTaskCompletionWaiters?.has(taskId)).toBe(false);
});
