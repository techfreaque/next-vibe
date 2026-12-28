import { afterEach, beforeEach, describe, expect, it, jest } from "bun:test";

import { isUnconfirmed, useAIStreamStore } from "./store";
import { watchUnconfirmedSend } from "./unconfirmed-send";
import { cancelUntilAnswered } from "./use-ai-stream";

async function pass(ms: number): Promise<void> {
  for (let at = 0; at < ms; at += 100) {
    jest.advanceTimersByTime(100);
    for (let i = 0; i < 10; i++) {
      await Promise.resolve();
    }
  }
}

beforeEach(() => {
  jest.useFakeTimers();
  useAIStreamStore.getState().reset();
});
afterEach(() => {
  jest.useRealTimers();
});

describe("a message without an answer", () => {
  it("asks until the line is dead, says so once and asks no more", async () => {
    let said = 0;
    let asked = 0;
    let answers = true;
    watchUnconfirmedSend(
      () => said++,
      async () => {
        asked++;
        return answers;
      },
    );
    await pass(4_900);
    expect(asked).toBe(0);
    await pass(3_300);
    expect({ asked, said }).toEqual({ asked: 2, said: 0 });
    answers = false;
    await pass(3_000);
    expect({ asked, said }).toEqual({ asked: 3, said: 1 });
    // A line that is back proves nothing about the hanging request.
    answers = true;
    await pass(20_000);
    expect({ asked, said }).toEqual({ asked: 3, said: 1 });
  });

  it("says nothing once the message was confirmed", async () => {
    let said = 0;
    const end = watchUnconfirmedSend(
      () => said++,
      async () => false,
    );
    await pass(4_000);
    end();
    await pass(20_000);
    expect(said).toBe(0);
  });

  it("is confirmed by its own row alone, not by an answer that finished", () => {
    const store = useAIStreamStore.getState();
    const send = (): ReturnType<typeof store.unconfirmedSends.get> =>
      useAIStreamStore.getState().unconfirmedSends.get("t1");
    store.beginSend("t1", "m2", []);
    store.updateSend("t1", "m2", { notArrived: true });
    store.setPending("t1", false);
    expect(send()?.notArrived).toBe(true);
    expect(isUnconfirmed(send(), [{ id: "m1", sequenceId: "s1" }])).toBe(true);
    expect(isUnconfirmed(send(), [{ id: "m2", sequenceId: null }])).toBe(true);
    expect(isUnconfirmed(send(), [{ id: "m2", sequenceId: "s2" }])).toBe(false);
    // A later send of the thread is not ended by the earlier one.
    store.beginSend("t1", "m3", []);
    expect(store.endSend("t1", "m2")).toBeNull();
    expect(store.endSend("t1", "m3")?.messageId).toBe("m3");
    expect(send()).toBeUndefined();
  });
});

describe("a Stop without an answer", () => {
  const lost = { success: false, noHttpResponse: true };

  it("goes out again until the server answers", async () => {
    let sent = 0;
    const stopping = cancelUntilAnswered(
      async () => (++sent < 3 ? lost : { success: true }),
      () => true,
      async () => true,
    );
    await pass(4_500);
    expect(await stopping).toEqual({ success: true });
    expect(sent).toBe(3);
  });

  it("ends when the answer is over anyway", async () => {
    let sent = 0;
    let running = true;
    const stopping = cancelUntilAnswered(
      async () => {
        sent++;
        return lost;
      },
      () => running,
      async () => true,
    );
    await pass(1_000);
    running = false;
    await pass(2_000);
    expect(await stopping).toEqual(lost);
    expect(sent).toBe(1);
  });
});
