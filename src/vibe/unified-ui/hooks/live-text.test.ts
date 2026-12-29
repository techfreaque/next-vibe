import { describe, expect, it } from "bun:test";
import { z } from "zod";

import { StreamErrorType } from "../../agent/ai-stream/repository/run-state/constants";
import type { WidgetData } from "../../core/utils/json";
import { deltaOffset, LiveTextRuns, snapshotIsSettled } from "./live-text";

const ID = "answer";
const page = (content: string | null): WidgetData => ({
  streamingState: "streaming",
  messages: [
    { id: "question", content: "?" },
    { id: ID, content },
  ],
});
const delta = (content: string): WidgetData => ({
  messages: [{ id: ID, content }],
});
const pageSchema = z.object({
  messages: z.array(z.object({ id: z.string(), content: z.string().nullable() })),
});
function text(data: WidgetData): string | null {
  return (
    pageSchema.parse(data).messages.find((message) => message.id === ID)
      ?.content ?? null
  );
}

describe("live text", () => {
  it("appends deltas that follow the text on the page", () => {
    const runs = new LiveTextRuns();
    let data = page("Hel");
    for (const [offset, part] of [
      [3, "lo"],
      [5, " you"],
    ] as const) {
      runs.receive(delta(part), offset);
      data = runs.applyTo(data);
    }
    expect(text(data)).toBe("Hello you");
    expect(runs.gaps(data)).toEqual([]);
  });

  it("never shows text behind a hole, and closes the hole with a later row", () => {
    const runs = new LiveTextRuns();
    // Asleep while "lo dear " was sent; the first delta after the wake:
    runs.receive(delta("friend"), 11);
    let data = runs.applyTo(page("Hel"));
    expect(text(data)).toBe("Hel");
    expect(runs.gaps(data)).toEqual([ID]);
    // The first read still lacks the last second of text.
    data = runs.applyTo(page("Hello de"));
    expect(runs.gaps(data)).toEqual([ID]);
    runs.receive(delta("!"), 17);
    data = runs.applyTo(page("Hello dear "));
    expect(text(data)).toBe("Hello dear friend!");
    expect(runs.gaps(data)).toEqual([]);
  });

  it("repeats nothing when the row is ahead of the deltas", () => {
    const runs = new LiveTextRuns();
    let data = page("Hello you");
    runs.receive(delta("lo"), 3);
    data = runs.applyTo(data);
    expect(text(data)).toBe("Hello you");
    runs.receive(delta(" you!"), 5);
    expect(text(runs.applyTo(data))).toBe("Hello you!");
  });

  it("loses nothing when a read answers with an older row", () => {
    const runs = new LiveTextRuns();
    let data = page("Hel");
    runs.receive(delta("lo you"), 3);
    data = runs.applyTo(data);
    expect(text(data)).toBe("Hello you");
    expect(text(runs.applyTo(page("Hello")))).toBe("Hello you");
    expect(text(runs.applyTo(page(null)))).toBe("Hello you");
  });

  it("keeps received text when reconnecting to an interrupted answer", () => {
    const runs = new LiveTextRuns();
    runs.receive(delta("lo you"), 3);
    expect(text(runs.applyTo(page("Hel")))).toBe("Hello you");
    const interrupted = {
      streamingState: "idle",
      messages: [
        { id: "question", role: "user", content: "?" },
        { id: ID, parentId: "question", role: "assistant", content: "Hello" },
        {
          id: "error", parentId: ID, role: "error", content: "Server stopped",
          errorType: StreamErrorType.STREAM_OWNER_LOST,
        },
      ],
    };
    runs.settleSnapshot(interrupted);
    expect(text(runs.applyTo(interrupted))).toBe("Hello you");

    const completed = { ...interrupted, messages: interrupted.messages.slice(0, 2) };
    runs.settleSnapshot(completed);
    expect(text(runs.applyTo(completed))).toBe("Hello");
  });

  it("goes on after an accepted hole, and a complete row still heals it", () => {
    const runs = new LiveTextRuns();
    runs.receive(delta("friend"), 11);
    let data = runs.applyTo(page("Hel"), true);
    expect(text(data)).toBe("Helfriend");
    runs.receive(delta("!"), 17);
    data = runs.applyTo(data);
    expect(text(data)).toBe("Helfriend!");
    expect(runs.gaps(data)).toEqual([]);
    data = runs.applyTo(page("Hello dear friend!"));
    expect(text(data)).toBe("Hello dear friend!");
    runs.receive(delta("?"), 18);
    expect(text(runs.applyTo(data))).toBe("Hello dear friend!?");
  });

  it("forgets the deltas once an event sets the whole text", () => {
    const runs = new LiveTextRuns();
    runs.receive(delta("draft"), 0);
    runs.settle({ messages: [{ id: ID, content: "final" }] });
    expect(text(runs.applyTo(page("fin")))).toBe("fin");
    runs.receive(delta(" word"), 5);
    expect(text(runs.applyTo(page("final")))).toBe("final word");
  });

  it("reads the position and the settled state", () => {
    expect(deltaOffset({ offset: 0 })).toBe(0);
    expect(deltaOffset(undefined)).toBeUndefined();
    expect(deltaOffset({})).toBeUndefined();
    expect(snapshotIsSettled({ streamingState: "idle" })).toBe(true);
    expect(snapshotIsSettled(page(""))).toBe(false);
  });
});
