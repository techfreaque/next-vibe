import { afterEach, beforeEach, expect, it, jest, spyOn } from "bun:test";

import type { RequestArrival } from "../../realtime/core/event-stream";
import { EVENT_STREAM_UNKNOWN } from "../../realtime/core/event-stream";
import { fetchAgainWhenUnseen } from "./fetch-again-unseen";

const page = {
  window: Object.assign(new EventTarget(), {
    location: { protocol: "https:", host: "example.com" },
  }),
  document: Object.assign(new EventTarget(), { visibilityState: "visible" }),
};
for (const [name, value] of Object.entries(page)) {
  Object.defineProperty(globalThis, name, { configurable: true, value });
}
Object.defineProperty(navigator, "onLine", { configurable: true, value: true });

/** What the hub says about the request; null: the line answers nothing. */
let arrival: RequestArrival | null = "no";
let restore = (): void => undefined;

beforeEach(() => {
  arrival = "no";
  jest.useFakeTimers();
  const hub = spyOn(globalThis, "fetch").mockImplementation(
    Object.assign(
      () =>
        arrival === null
          ? Promise.reject(new TypeError("Load failed"))
          : Promise.resolve(
              Response.json({
                error: EVENT_STREAM_UNKNOWN,
                requestArrived: arrival,
              }),
            ),
      { preconnect: () => undefined },
    ),
  );
  restore = (): void => hub.mockRestore();
});

afterEach(() => {
  restore();
  jest.useRealTimers();
});

async function pass(ms: number): Promise<void> {
  for (let at = 0; at < ms; at += 100) {
    jest.advanceTimersByTime(100);
    for (let i = 0; i < 20; i++) {
      await Promise.resolve();
    }
  }
}

/** Every copy hangs until `answer` is called, like on a dead connection. */
function start(caller?: AbortSignal): {
  copies: (AbortSignal | undefined)[];
  answer: () => void;
  unseen: () => number;
  result: Promise<string>;
} {
  const copies: (AbortSignal | undefined)[] = [];
  const answers: ((response: Response) => void)[] = [];
  let unseen = 0;
  const result = fetchAgainWhenUnseen(
    (signal) => {
      copies.push(signal);
      return new Promise((resolve, reject) => {
        answers.push(resolve);
        signal?.addEventListener("abort", () => reject(signal.reason));
      });
    },
    { requestId: crypto.randomUUID(), endpoint: "credits/GET", signal: caller },
    () => {
      unseen++;
    },
  ).then(
    (response) => response.text(),
    (error: Error) => error.name,
  );
  return {
    copies,
    answer: () => answers.at(-1)?.(new Response("answer")),
    unseen: () => unseen,
    result,
  };
}

it("sends one new copy once the hub twice did not know the request", async () => {
  const call = start();
  await pass(6_000);
  expect(call.copies).toHaveLength(1);
  await pass(3_000);
  expect(call.copies).toHaveLength(2);
  expect(call.copies[0]?.aborted).toBe(true);
  expect(call.unseen()).toBe(1);
  await pass(30_000);
  expect(call.copies).toHaveLength(2);
  call.answer();
  expect(await call.result).toBe("answer");
});

it("waits for a call the server works on, and while the line is silent", async () => {
  arrival = "begun";
  const call = start();
  await pass(30_000);
  arrival = null;
  await pass(30_000);
  expect(call.copies).toHaveLength(1);
  call.answer();
  expect(await call.result).toBe("answer");
  expect(call.unseen()).toBe(0);
});

it("ends with the caller and sends nothing more", async () => {
  const caller = new AbortController();
  const call = start(caller.signal);
  await pass(6_000);
  caller.abort();
  expect(await call.result).toBe("AbortError");
  await pass(30_000);
  expect(call.copies).toHaveLength(1);
});
