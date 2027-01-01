import { afterEach, beforeEach, describe, expect, it, jest } from "bun:test";

import { isUnconfirmed, useAIStreamStore } from "./store";
import type { RequestArrival } from "../../../../realtime/core/event-stream";
import { type GivenBackEvidence, watchUnconfirmedSend } from "./unconfirmed-send";
import { cancelUntilAnswered } from "./cancel-until-answered";

async function pass(ms: number): Promise<void> {
  for (let at = 0; at < ms; at += 100) {
    jest.advanceTimersByTime(100);
    for (let i = 0; i < 10; i++) {
      await Promise.resolve();
    }
  }
}

const page = Object.assign(new EventTarget(), {
  visibilityState: "visible",
});
/** New for each test: the page lifecycle keeps its clock on the window. */
let line = new EventTarget();
const previous = [
  { owner: globalThis, name: "document" },
  { owner: globalThis, name: "window" },
  { owner: navigator, name: "onLine" },
].map(({ owner, name }) => ({
  owner,
  name,
  value: Object.getOwnPropertyDescriptor(owner, name),
}));

function setOnline(value: boolean): void {
  Object.defineProperty(navigator, "onLine", { configurable: true, value });
  line.dispatchEvent(new Event(value ? "online" : "offline"));
}

beforeEach(() => {
  page.visibilityState = "visible";
  line = new EventTarget();
  Object.defineProperty(globalThis, "document", {
    configurable: true,
    value: page,
  });
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: line,
  });
  setOnline(true);
  jest.useFakeTimers();
  useAIStreamStore.getState().reset();
});
afterEach(() => {
  jest.useRealTimers();
  for (const { owner, name, value } of previous) {
    if (value) {
      Object.defineProperty(owner, name, value);
    } else {
      Reflect.deleteProperty(owner, name);
    }
  }
});

describe("a message without an answer", () => {
  it("says once that the line is dead and keeps asking", async () => {
    let said = 0;
    let asked = 0;
    let answers = true;
    const end = watchUnconfirmedSend({
      isWatched: () => true,
      onLineDead: () => said++,
      ask: async () => {
        asked++;
        return { answered: answers, requestArrived: null };
      },
    });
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
    expect(said).toBe(1);
    expect(asked).toBeGreaterThan(3);
    end();
  });

  it("drops a copy only when the server twice has not seen that very copy", async () => {
    const lost: string[] = [];
    let current = "copy-1";
    let answer: { answered: boolean; requestArrived: RequestArrival | null } = {
      answered: false,
      requestArrived: null,
    };
    const end = watchUnconfirmedSend({
      isWatched: () => true,
      onLineDead: () => undefined,
      requestId: () => current,
      onRequestLost: (id) => {
        lost.push(id);
        current = "copy-2";
      },
      ask: async () => answer,
    });
    // No answer, an older server, and a request that arrived: never dropped.
    await pass(12_000);
    answer = { answered: true, requestArrived: null };
    await pass(12_000);
    answer = { answered: true, requestArrived: "whole" };
    await pass(12_000);
    expect(lost).toEqual([]);
    answer = { answered: true, requestArrived: "no" };
    await pass(3_100);
    expect(lost).toEqual([]);
    await pass(3_100);
    expect(lost).toEqual(["copy-1"]);
    answer = { answered: true, requestArrived: "whole" };
    await pass(12_000);
    expect(lost).toEqual(["copy-1"]);
    end();
  });

  it("gives the message back after the limit, never one that arrived", async () => {
    let requestArrived: RequestArrival | null = "no";
    let answered = false;
    let inView = true;
    const watch = (): { gaveUp: () => number; end: () => void } => {
      let count = 0;
      const end = watchUnconfirmedSend({
        onLineDead: () => undefined,
        requestId: () => "copy",
        giveUpAfterMs: () => 30_000,
        onGiveUp: () => count++,
        isWatched: () => inView,
        ask: async () => ({ answered, requestArrived }),
      });
      return { gaveUp: () => count, end };
    };
    const dead = watch();
    await pass(28_000);
    expect(dead.gaveUp()).toBe(0);
    await pass(60_000);
    expect(dead.gaveUp()).toBe(1);

    inView = false;
    const hidden = watch();
    await pass(90_000);
    expect(hidden.gaveUp()).toBe(0);
    hidden.end();
    inView = true;

    // It arrived, then the line died: its answer is being written.
    answered = true;
    requestArrived = "whole";
    const running = watch();
    await pass(6_000);
    answered = false;
    requestArrived = null;
    await pass(90_000);
    expect(running.gaveUp()).toBe(0);
    running.end();
  });

  it("asks for a lost answer once the server has the whole message, ever more rarely (prod iO6XZrW6SOkr9PvZ)", async () => {
    let asked = 0;
    let isConfirmed = false;
    const end = watchUnconfirmedSend({
      isWatched: () => true,
      isConfirmed: () => isConfirmed,
      onLineDead: () => undefined,
      requestId: () => "copy",
      onAnswerMissing: () => asked++,
      ask: async () => ({ answered: true, requestArrived: "whole" }),
    });
    await pass(7_900);
    expect(asked).toBe(0);
    await pass(300);
    expect(asked).toBe(1);
    await pass(60_000);
    expect(asked).toBe(4);
    isConfirmed = true;
    await pass(600_000);
    expect(asked).toBe(4);
    end();
  });

  it("waits without any limit once the server has the message", async () => {
    const hour = 60 * 60_000;
    const run = async (
      answers: { answered: boolean; requestArrived: RequestArrival | null }[],
      isConfirmed = (): boolean => false,
    ): Promise<number> => {
      let gaveUp = 0;
      let copy = 0;
      const end = watchUnconfirmedSend({
        isWatched: () => true,
        isConfirmed,
        onLineDead: () => undefined,
        requestId: () => `copy-${copy}`,
        onRequestLost: () => copy++,
        giveUpAfterMs: () => 120_000,
        onGiveUp: () => gaveUp++,
        ask: async () =>
          (answers.length > 1 ? answers.shift() : answers[0]) ?? {
            answered: false,
            requestArrived: null,
          },
      });
      await pass(hour);
      end();
      return gaveUp;
    };
    const arrived = { answered: true, requestArrived: "whole" as const };
    const dead = { answered: false, requestArrived: null };
    const unseen = { answered: true, requestArrived: "no" as const };
    // A long answer; then the same with the line dead since; then the first
    // copy arrived, the browser lost it, and its second copy hangs.
    expect(await run([arrived])).toBe(0);
    expect(await run([arrived, dead])).toBe(0);
    expect(await run([arrived, unseen])).toBe(0);
    // The stored message reached the page although the question says no.
    expect(await run([unseen], () => true)).toBe(0);
    expect(await run([dead])).toBe(1);
    expect(await run([unseen])).toBe(1);
  }, 60_000);

  it("counts only visible time while an unanswered probe spans a tab hide", async () => {
    const first = Promise.withResolvers<{
      answered: boolean;
      requestArrived: null;
    }>();
    let queries = 0;
    let gaveUp = 0;
    const end = watchUnconfirmedSend({
      giveUpAfterMs: () => 10_000,
      onLineDead: () => undefined,
      onGiveUp: () => gaveUp++,
      ask: async () => {
        queries++;
        return queries === 1
          ? first.promise
          : { answered: false, requestArrived: null };
      },
    });
    try {
      await pass(5_100);
      page.visibilityState = "hidden";
      page.dispatchEvent(new Event("visibilitychange"));
      await pass(30_000);
      page.visibilityState = "visible";
      page.dispatchEvent(new Event("visibilitychange"));
      first.resolve({ answered: false, requestArrived: null });
      await pass(100);
      expect(gaveUp).toBe(0);
      await pass(6_100);
      expect(gaveUp).toBe(1);
    } finally {
      end();
    }
  });

  it("keeps a message while the phone is offline and sends it when the line is back (prod q1ojyO_MqdNsI6Z1)", async () => {
    const lost: string[] = [];
    let gaveUp = 0;
    let answered = false;
    const end = watchUnconfirmedSend({
      giveUpAfterMs: () => 120_000,
      requestId: () => `copy-${lost.length}`,
      onLineDead: () => undefined,
      onRequestLost: (id) => lost.push(id),
      onGiveUp: () => gaveUp++,
      ask: async () => ({ answered, requestArrived: answered ? "no" : null }),
    });
    await pass(35_000);
    setOnline(false);
    await pass(300_000);
    setOnline(true);
    await pass(4_500);
    expect({ gaveUp, lost }).toEqual({ gaveUp: 0, lost: [] });
    answered = true;
    await pass(6_500);
    expect({ gaveUp, lost: lost[0] }).toEqual({ gaveUp: 0, lost: "copy-0" });
    // A line that stays silent although the browser is online still ends it.
    answered = false;
    await pass(120_000);
    expect(gaveUp).toBe(1);
    end();
  }, 60_000);

  it("does not count the time a visible page slept, and says what the hub answered", async () => {
    const given: GivenBackEvidence[] = [];
    let slept = 0;
    const end = watchUnconfirmedSend({
      giveUpAfterMs: () => 120_000,
      isWatched: () => true,
      asleepMs: () => {
        const ms = slept;
        slept = 0;
        return ms;
      },
      onLineDead: () => undefined,
      requestId: () => "copy",
      onGiveUp: (evidence) => given.push(evidence),
      ask: async () => ({ answered: true, requestArrived: "no" }),
    });
    await pass(6_000);
    // The lid closes for ten minutes: no visibility event, no timer.
    jest.setSystemTime(Date.now() + 600_000);
    slept = 600_000;
    await pass(6_000);
    expect(given).toEqual([]);
    await pass(120_000);
    expect(given).toEqual([
      {
        questionsAsked: expect.any(Number),
        questionsAnswered: given[0]?.questionsAsked ?? -1,
        lastAnsweredMsAgo: 0,
        lastArrival: "no",
      },
    ]);
    end();
  });

  it("lets the person send again when only a part may have arrived", async () => {
    let stuck = 0;
    let gaveUp = 0;
    let first = true;
    const end = watchUnconfirmedSend({
      isWatched: () => true,
      onLineDead: () => undefined,
      requestId: () => "copy",
      giveUpAfterMs: () => 120_000,
      onGiveUp: () => gaveUp++,
      onStuck: () => stuck++,
      ask: async () => {
        const answer = {
          answered: first,
          requestArrived: first ? ("begun" as const) : null,
        };
        first = false;
        return answer;
      },
    });
    await pass(110_000);
    expect({ stuck, gaveUp }).toEqual({ stuck: 0, gaveUp: 0 });
    await pass(3_600_000);
    expect({ stuck, gaveUp }).toEqual({ stuck: 1, gaveUp: 0 });
    end();
  }, 60_000);

  it("says nothing once the message was confirmed", async () => {
    let said = 0;
    const end = watchUnconfirmedSend({
      isWatched: () => true,
      onLineDead: () => said++,
      ask: async () => ({ answered: false, requestArrived: null }),
    });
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
    // A queued message has no sequence yet. Taken for undelivered, the page put
    // its "Thinking" placeholder back beside the running answer (T-279).
    for (const isQueued of [true, false]) {
      const queued = { id: "m2", sequenceId: null, metadata: { isQueued } };
      expect(isUnconfirmed(send(), [queued])).toBe(false);
    }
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
