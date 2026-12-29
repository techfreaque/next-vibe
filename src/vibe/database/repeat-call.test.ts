import { expect, it, spyOn } from "bun:test";

import { defaultLocale } from "../core/i18n/core/config";
import { createEndpointLogger } from "../logger/server";
import { runThroughPgOutages } from "./query-context";
import { repeatDatabaseCall } from "./repeat-call";

const logger = createEndpointLogger(false, defaultLocale);
spyOn(logger, "warn").mockImplementation(() => undefined);

const failure = (message: string, code?: string): Error =>
  Object.assign(new Error("Failed query"), {
    cause: Object.assign(new Error(message), code ? { code } : {}),
  });

/** Fails with each error in turn, then answers. */
function flaky(errors: Error[]): { run: () => Promise<string>; calls: number } {
  const call = {
    calls: 0,
    run: (): Promise<string> => {
      const error = errors[call.calls++];
      return error ? Promise.reject(error) : Promise.resolve("saved");
    },
  };
  return call;
}

const outcome = (call: Promise<string>): Promise<string> =>
  call.catch((error: Error) =>
    error.cause instanceof Error ? error.cause.message : error.message,
  );

it.each([
  ["no free connection", failure("timeout exceeded when trying to connect")],
  ["a lock", failure("lock", "55P03")],
  ["a deadlock", failure("deadlock", "40P01")],
  ["a statement timeout", failure("timeout", "57014")],
  ["too many connections", failure("too many", "53300")],
])("a run outlasts %s, a page request does not wait", async (_, error) => {
  const inRun = flaky([error, error]);
  expect(
    await runThroughPgOutages(new AbortController().signal, () =>
      outcome(repeatDatabaseCall("row", inRun.run, logger)),
    ),
  ).toBe("saved");
  expect(inRun.calls).toBe(3);

  const inRequest = flaky([error]);
  await outcome(repeatDatabaseCall("row", inRequest.run, logger));
  expect(inRequest.calls).toBe(1);
});

it.each([
  ["on the server", failure("canceling statement", "57014")],
  ["in the client", failure("Query read timeout")],
])("gives up a statement that keeps timing out %s", async (_, timeout) => {
  const call = flaky(Array.from({ length: 50 }, () => timeout));
  await runThroughPgOutages(new AbortController().signal, () =>
    outcome(repeatDatabaseCall("row", call.run, logger)),
  );
  expect(call.calls).toBe(3);

  // Another failure in between starts the count again.
  const lock = failure("lock", "55P03");
  const mixed = flaky([timeout, timeout, lock, timeout, timeout]);
  expect(
    await runThroughPgOutages(new AbortController().signal, () =>
      outcome(repeatDatabaseCall("row", mixed.run, logger)),
    ),
  ).toBe("saved");
});

it("gives up at once on a value the database can never store", async () => {
  const call = flaky([failure("unsupported Unicode escape", "22P05")]);
  await runThroughPgOutages(new AbortController().signal, () =>
    outcome(repeatDatabaseCall("row", call.run, logger)),
  );
  expect(call.calls).toBe(1);
});

it("stops repeating when the run ends", async () => {
  const run = new AbortController();
  const busy = failure("timeout exceeded when trying to connect");
  const call = flaky(Array.from({ length: 50 }, () => busy));
  setTimeout(() => run.abort(), 50);
  expect(
    await runThroughPgOutages(run.signal, () =>
      outcome(repeatDatabaseCall("row", call.run, logger)),
    ),
  ).toBe("timeout exceeded when trying to connect");
  expect(call.calls).toBeLessThan(5);
});
