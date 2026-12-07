import { describe, expect, it } from "bun:test";

import { parseStreamControl } from "./stream-control";

describe("stream control cancellation", () => {
  const threadId = "fixture-thread";
  const replacement = {
    threadId,
    action: "cancel",
    source: "replacement",
    replacingRunId: "new-run",
  };

  it("ignores a delayed replacement signal on the run that sent it", () => {
    expect(parseStreamControl(replacement, threadId, "new-run")).toBeNull();
    expect(parseStreamControl(replacement, threadId, "old-run")).toEqual({
      source: "replacement",
    });
  });

  it("only replaces the intended run even if a newer run is listening", () => {
    const targeted = { ...replacement, replacedRunId: "old-run" };
    expect(parseStreamControl(targeted, threadId, "old-run")).toEqual({
      source: "replacement",
    });
    expect(parseStreamControl(targeted, threadId, "newest-run")).toBeNull();
  });

  it("keeps explicit cancellation and older wire payloads working", () => {
    expect(
      parseStreamControl(
        { ...replacement, source: "cancel-request" },
        threadId,
        "new-run",
      ),
    ).toEqual({ source: "cancel-request" });
    expect(
      parseStreamControl({ threadId, action: "cancel" }, threadId, "new-run"),
    ).toEqual({ source: "legacy-control" });
    expect(
      parseStreamControl(replacement, "different-thread", "old-run"),
    ).toBeNull();
  });
});
