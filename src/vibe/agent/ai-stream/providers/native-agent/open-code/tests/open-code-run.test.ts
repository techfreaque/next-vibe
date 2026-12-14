import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "bun:test";

import type { NativeEvent } from "../../../../../coding-agent/runtime/native-events";
import { parseNativeModel } from "../../provider";
import { nativeLaunchSchema } from "../../supervision/protocol";
import { OpenCodeRun } from "../run";

const model = "opencode-go/synthetic";
const fixture = fileURLToPath(
  new URL("./fake-opencode.fixture.mjs", import.meta.url),
);

function options(onEvent: (event: NativeEvent) => void) {
  return {
    model,
    prompt: "/compact",
    system: "Synthetic system context.",
    history: [
      { role: "assistant", content: "Synthetic history." },
    ] satisfies Array<{
      role: "assistant";
      content: string;
    }>,
    runDir: "/unused",
    onEvent,
  };
}

function fakeRun(scenario: string, onEvent?: (event: NativeEvent) => void) {
  const events: NativeEvent[] = [];
  const runner = new OpenCodeRun(
    options((event) => {
      events.push(event);
      onEvent?.(event);
    }),
    {
      version: "test",
      start: () =>
        spawn(process.execPath, ["--no-env-file", fixture, scenario, model], {
          cwd: tmpdir(),
          env: { NODE_ENV: "test" },
          stdio: "pipe",
        }),
    },
  );
  return { runner, events };
}

describe("OpenCode ACP runner", () => {
  it("uses a single child-pipe prompt and streams metered output without tool access", async () => {
    const { runner, events } = fakeRun("answer");
    runner.start();
    runner.start();
    try {
      expect(await runner.result()).toEqual({
        status: "completed",
        threadId: "ses_synthetic",
        error: undefined,
      });
      expect(events.filter(({ type }) => type === "usage")).toEqual([
        {
          type: "usage",
          scope: "turn",
          usage: {
            inputTokens: 8,
            outputTokens: 3,
            cacheReadTokens: 2,
            cacheWriteTokens: 0,
          },
        },
      ]);
      expect(events.at(-1)).toEqual({
        type: "turn-end",
        status: "completed",
        finalText: "Safe answer",
      });
      expect(events.some(({ type }) => type === "tool-start")).toBe(false);
    } finally {
      await runner.close();
    }
  });

  it("denies permission prompts and rejects client terminal commands", async () => {
    const { runner, events } = fakeRun("permission");
    runner.start();
    try {
      expect((await runner.result()).status).toBe("completed");
      expect(events.at(-1)).toMatchObject({ finalText: "Host access denied" });
    } finally {
      await runner.close();
    }
  });

  it.each([
    ["wrong-version", "verified ACP version"],
    ["wrong-model", "verified model"],
    ["tool", "attempted a tool call"],
    ["output-limit", "output exceeded"],
    ["bad-frame", "invalid ACP frame"],
    ["no-usage", "did not report turn usage"],
  ])("fails closed for %s", async (scenario, reason) => {
    const { runner, events } = fakeRun(scenario);
    runner.start();
    try {
      const result = await runner.result();
      expect(result.status).toBe("failed");
      expect(result.error).toContain(reason);
      expect(events.filter(({ type }) => type === "turn-end")).toHaveLength(1);
    } finally {
      await runner.close();
    }
  });

  it("interrupts and reaps a live pipe without sending another prompt", async () => {
    const ready = Promise.withResolvers<void>();
    const { runner, events } = fakeRun("interrupt", (event) => {
      if (event.type === "text-delta") {
        ready.resolve();
      }
    });
    runner.start();
    try {
      await ready.promise;
      await expect(runner.say()).rejects.toMatchObject({
        code: "conflict",
      });
      expect(await runner.interrupt()).toBe(true);
      expect((await runner.result()).status).toBe("interrupted");
      expect(events.at(-1)).toMatchObject({ finalText: "partial" });
    } finally {
      await runner.close();
    }
    expect(await runner.interrupt()).toBe(false);
  });

  it("rejects unknown models and any gateway or executable in the supervised launch", async () => {
    expect(parseNativeModel(`open-code:${model}`)).toBeNull();
    const runner = new OpenCodeRun(options(() => undefined));
    runner.start();
    expect((await runner.result()).error).toContain(
      "outside the verified subscription catalog",
    );

    const launch = {
      cli: "open-code",
      ...options(() => undefined),
      workspace: "/scratch",
      gateway: false,
    };
    const { onEvent, ...payload } = launch;
    void onEvent;
    expect(nativeLaunchSchema.safeParse(payload).success).toBe(true);
    expect(
      nativeLaunchSchema.safeParse({ ...payload, gateway: true }).success,
    ).toBe(false);
    expect(
      nativeLaunchSchema.safeParse({ ...payload, bin: "/bin/sh" }).success,
    ).toBe(false);
    expect(
      nativeLaunchSchema.safeParse({ ...payload, resumeSessionId: "old" })
        .success,
    ).toBe(false);
  });
});
