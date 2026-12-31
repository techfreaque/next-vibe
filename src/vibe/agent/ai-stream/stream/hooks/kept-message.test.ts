import { describe, expect, it, mock } from "bun:test";
import { pageLifecycle } from "next-vibe/logger/page-lifecycle";

import {
  isKeptByThisPage,
  isLeftToNextPage,
  noteKeptMessage,
  releaseKeptMessage,
} from "./kept-message";

const lifecycle = (closedAt: number | null): ReturnType<typeof pageLifecycle> => ({
  ...pageLifecycle(),
  pageUnloadedSince: (startedAt) =>
    closedAt !== null && closedAt >= startedAt ? closedAt - startedAt : null,
});

describe("a message whose page closes during the send (prod a_YdKZQAtIFQSIjI)", () => {
  const keep = (id: string, whole = true): (() => void) => {
    const release = mock();
    noteKeptMessage(id, { keptAt: 1_000, whole, release });
    return release;
  };

  it("is left to the next page once this one is gone", () => {
    keep("closed");
    expect(isLeftToNextPage("closed", lifecycle(null))).toBe(false);
    // An earlier pagehide belongs to another send.
    expect(isLeftToNextPage("closed", lifecycle(500))).toBe(false);
    expect(isLeftToNextPage("closed", lifecycle(27_528))).toBe(true);
  });

  it("stays this page's business when it is not stored, or not whole", () => {
    keep("too-large", false);
    expect(isLeftToNextPage("too-large", lifecycle(27_528))).toBe(false);
    expect(isLeftToNextPage("incognito", lifecycle(27_528))).toBe(false);
    expect(isLeftToNextPage(null, lifecycle(27_528))).toBe(false);
  });

  it("ends its lock when the send ended", () => {
    const release = keep("sent");
    releaseKeptMessage("sent");
    expect(release).toHaveBeenCalledTimes(1);
    expect(isKeptByThisPage("sent")).toBe(false);
  });
});
