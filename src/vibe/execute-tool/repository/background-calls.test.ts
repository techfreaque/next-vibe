import { expect, it } from "bun:test";

import { CallbackMode } from "../constants";
import {
  noteFollowUpTurn,
  openBackgroundCallCount,
  trackBackgroundCall,
  WakeUpWatch,
} from "./background-calls";

const { DETACH, WAKE_UP } = CallbackMode;

function open(
  mode: typeof DETACH | typeof WAKE_UP,
  threadId: string,
): PromiseWithResolvers<void> {
  const call = Promise.withResolvers<void>();
  trackBackgroundCall({ mode, threadId }, call.promise);
  return call;
}

/** Whether the wait is over by the time everything already due has run. */
async function isOver(wait: Promise<boolean>): Promise<boolean> {
  const pending = Symbol("pending");
  await Bun.sleep(1);
  return (await Promise.race([wait, Promise.resolve(pending)])) !== pending;
}

it("waits for the wakeUp calls of its run, also those a follow-up turn starts", async () => {
  const thread = crypto.randomUUID();
  const watch = new WakeUpWatch(thread);
  const first = open(WAKE_UP, thread);
  const wait = watch.answered(undefined);
  expect(await isOver(wait)).toBe(false);

  const second = open(WAKE_UP, thread);
  first.resolve();
  expect(await isOver(wait)).toBe(false);

  second.resolve();
  expect(await wait).toBe(true);
  watch.close();
});

it("does not wait for detach, other threads or calls from before the run", async () => {
  const thread = crypto.randomUUID();
  const own = open(WAKE_UP, thread);
  const watch = new WakeUpWatch(thread);
  const detached = open(DETACH, thread);
  const other = open(WAKE_UP, crypto.randomUUID());
  expect(await watch.answered(undefined)).toBe(false);

  // A command still stays until all of them ended.
  expect(openBackgroundCallCount()).toBe(3);
  for (const call of [own, detached, other]) {
    call.resolve();
  }
  await Bun.sleep(1);
  expect(openBackgroundCallCount()).toBe(0);
  watch.close();
});

it("collects the follow-up turns of its own thread until it closes", () => {
  const thread = crypto.randomUUID();
  const watch = new WakeUpWatch(thread);
  const turn = {
    lastAiMessageId: "answer",
    lastAiMessageContent: "Done.",
    pinnedToolCount: 0,
  };
  noteFollowUpTurn(thread, turn);
  noteFollowUpTurn(crypto.randomUUID(), turn);
  watch.close();
  noteFollowUpTurn(thread, turn);
  expect(watch.followUps).toHaveLength(1);
  // The signal of a connected call can report the same turn once more.
  for (const known of [...watch.followUps]) {
    watch.note({ ...known });
  }
  expect(watch.followUps).toHaveLength(1);
});

it("stops waiting when the caller is gone", async () => {
  const thread = crypto.randomUUID();
  const watch = new WakeUpWatch(thread);
  const call = open(WAKE_UP, thread);
  const caller = new AbortController();
  const wait = watch.answered(caller.signal);
  expect(await isOver(wait)).toBe(false);
  caller.abort();
  expect(await wait).toBe(false);
  call.resolve();
  watch.close();
});
