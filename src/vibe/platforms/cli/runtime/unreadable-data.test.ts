import { expect, test } from "bun:test";

import { CliInputParser } from "./parsing";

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
  const command = Bun.spawn(
    [
      process.execPath,
      "src/vibe/platforms/cli/vibe-runtime.ts",
      "--locale=en-US",
      "--data=",
      "tool-help",
    ],
    { stdout: "pipe", stderr: "pipe" },
  );
  const [exitCode, output] = await Promise.all([
    command.exited,
    new Response(command.stdout).text(),
  ]);
  expect(exitCode).toBe(1);
  expect(output).toContain("Nothing was sent");
}, 30_000);
