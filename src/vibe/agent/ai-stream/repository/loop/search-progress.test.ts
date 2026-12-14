import { describe, expect, it } from "bun:test";
import type { StepResult, ToolSet } from "ai";

import {
  SearchProgressTracker,
  searchProgressNote,
} from "./search-progress";

type StepLike = Pick<StepResult<ToolSet>, "toolCalls" | "content">;

function lookupStep(
  id: string,
  toolName: string,
  input: { [key: string]: string },
  urls: string[] = [],
): StepLike {
  return {
    toolCalls: [
      {
        type: "tool-call",
        toolCallId: id,
        toolName: "execute-tool",
        input: { toolName, input },
      },
    ],
    content: [
      {
        type: "tool-result",
        toolCallId: id,
        toolName: "execute-tool",
        input: { toolName, input },
        output: { results: urls.map((url) => ({ url, title: "t" })) },
      },
    ],
  } as StepLike;
}

describe("SearchProgressTracker", () => {
  it("stays quiet while each lookup brings something new", () => {
    const tracker = new SearchProgressTracker();
    expect(
      tracker.recordStep(
        lookupStep("1", "web-search", { query: "rust async runtimes" }, [
          "https://a.com/1",
          "https://b.com/2",
          "https://c.com/3",
        ]),
      ),
    ).toBeNull();
    expect(
      tracker.recordStep(
        lookupStep("2", "web-search", { query: "tokio vs async-std benchmark" }, [
          "https://d.com/1",
          "https://e.com/2",
          "https://f.com/3",
        ]),
      ),
    ).toBeNull();
  });

  it("nudges after re-worded queries and re-read pages, never stops", () => {
    const tracker = new SearchProgressTracker();
    const urls = ["https://a.com/1", "https://b.com/2", "https://c.com/3"];
    tracker.recordStep(
      lookupStep("1", "web-search", { query: "best uncensored ai chat 2026" }, urls),
    );
    expect(
      tracker.recordStep(
        lookupStep("2", "web-search", { query: "2026 best uncensored AI chat" }, urls),
      ),
    ).toBeNull(); // one stale lookup is not enough
    tracker.recordStep(lookupStep("3", "fetch-url-content", { url: "https://a.com/1?utm_source=x" }));
    const nudge = tracker.recordStep(
      lookupStep("4", "fetch-url-content", { url: "https://www.a.com/1/" }),
    );
    expect(nudge?.reason).toBe("stale");
    expect(searchProgressNote(nudge!)).toContain("Answer the user now");
  });

  it("treats a search whose results were all seen before as no new information", () => {
    const tracker = new SearchProgressTracker();
    const urls = ["https://a.com/1", "https://b.com/2", "https://c.com/3"];
    tracker.recordStep(lookupStep("1", "web-search", { query: "alpha beta" }, urls));
    tracker.recordStep(lookupStep("2", "web-search", { query: "gamma delta" }, urls));
    const nudge = tracker.recordStep(
      lookupStep("3", "web-search", { query: "epsilon zeta" }, urls),
    );
    expect(nudge?.reason).toBe("stale");
    expect(nudge?.staleLookups).toBe(2);
  });

  it("nudges on sheer lookup volume even with fresh queries, then every 4 lookups", () => {
    const tracker = new SearchProgressTracker();
    const nudged: number[] = [];
    for (let i = 1; i <= 16; i += 1) {
      const nudge = tracker.recordStep(
        lookupStep(`${i}`, "fetch-url-content", { url: `https://site${i}.com/p` }),
      );
      if (nudge) {
        expect(nudge.reason).toBe("volume");
        nudged.push(i);
      }
    }
    expect(nudged).toEqual([8, 12, 16]);
  });

  it("ignores other tools and resets for a new turn", () => {
    const tracker = new SearchProgressTracker();
    for (let i = 0; i < 20; i += 1) {
      expect(tracker.recordStep(lookupStep(`${i}`, "cortex-read", { path: "/a" }))).toBeNull();
    }
    for (let i = 1; i <= 8; i += 1) {
      tracker.recordStep(lookupStep(`${i}`, "fetch-url-content", { url: `https://s${i}.com` }));
    }
    tracker.reset();
    expect(
      tracker.recordStep(lookupStep("n", "fetch-url-content", { url: "https://s1.com" })),
    ).toBeNull();
  });
});
