import { expect, spyOn, test } from "bun:test";

import { cliResourceManager } from "./debug";
import { CliInputParser } from "./parsing";
import { RouteDelegationHandler } from "./route-executor";
import { runCli } from "./run-cli";

test.each(["", "{broken", "[1]", '"text"', "null"])(
  "reads %p as no input instead of an empty one",
  (value) => {
    expect(CliInputParser.parseJsonData(value)).toBeNull();
  },
);

test("keeps an empty object, which a caller can mean", () => {
  expect(CliInputParser.parseJsonData("{}")).toEqual({});
});

test("does not run a tool whose --data came out empty", async () => {
  // In this process: a command of its own is refused by the test guard.
  const ended = Promise.withResolvers<{ success: boolean; error?: string }>();
  const args = process.argv;
  const run = spyOn(RouteDelegationHandler, "executeRoute");
  const exit = spyOn(cliResourceManager, "cleanupAndExit");
  const print = spyOn(process.stdout, "write");
  exit.mockImplementation(async (...[, , result]) => ended.resolve(result));
  print.mockImplementation((...[, done]) => {
    if (typeof done === "function") {
      done();
    }
    return true;
  });
  process.argv = [...args.slice(0, 2), "--locale=en-US", "--data=", "tool-help"];
  try {
    runCli({ name: "vibe" });
    const result = await ended.promise;
    expect(result.success).toBe(false);
    expect(result.error).toContain("Nothing was sent");
    expect(run).not.toHaveBeenCalled();
  } finally {
    process.argv = args;
    print.mockRestore();
    exit.mockRestore();
    run.mockRestore();
  }
});
