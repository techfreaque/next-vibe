import { expect, it } from "bun:test";
import type { StepResult, ToolSet } from "ai";

import { SearchProgressTracker, searchProgressNote } from "./search-progress";

function lookupStep(
  id: string,
  toolName: string,
  input: { [key: string]: string },
): Pick<StepResult<ToolSet>, "toolCalls"> {
  return {
    toolCalls: [
      {
        type: "tool-call",
        toolCallId: id,
        toolName: "execute-tool",
        input: { toolName, input },
        dynamic: true,
      },
    ],
  };
}

it("notes the turn's lookup count at 8, then every 4, whatever they asked", () => {
  const tracker = new SearchProgressTracker();
  const noted: number[] = [];
  for (let i = 1; i <= 16; i += 1) {
    const lookups = tracker.recordStep(
      lookupStep(`${i}`, "fetch-url-content", { url: "https://a.com/p" }),
    );
    if (lookups !== null) {
      noted.push(lookups);
    }
  }
  expect(noted).toEqual([8, 12, 16]);
  expect(searchProgressNote(8)).toContain("8 searches or fetches");
});

it("ignores other tools and resets for a new turn", () => {
  const tracker = new SearchProgressTracker();
  for (let i = 0; i < 20; i += 1) {
    expect(
      tracker.recordStep(lookupStep(`${i}`, "cortex-read", { path: "/a" })),
    ).toBeNull();
  }
  for (let i = 1; i <= 8; i += 1) {
    tracker.recordStep(
      lookupStep(`${i}`, "fetch-url-content", { url: `https://s${i}.com` }),
    );
  }
  tracker.reset();
  expect(
    tracker.recordStep(
      lookupStep("n", "fetch-url-content", { url: "https://s1.com" }),
    ),
  ).toBeNull();
});
