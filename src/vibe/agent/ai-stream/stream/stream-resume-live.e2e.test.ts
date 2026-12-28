/**
 * E2E: a phone comes back to the chat while the agent run is still going.
 *
 * Android Chrome (tab or installed PWA), cellular link, long thread: the
 * catch-up read takes seconds and the run keeps emitting meanwhile. Both ways
 * the reporter leaves: an app switch, and a switch to another thread. The view
 * must end on the server's state (final step on screen, stop button gone)
 * without a reload (prod reports 2026-12-05 to 2026-12-07).
 *
 * The run is driven from the test process (testing/e2e-live-run.ts), so no
 * model call and no fixture. Requires a server (Atlas dev by default).
 */

import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe } from "vitest";

import {
  returnMidRunOnCellular,
  sleepPastReplayMidAnswer,
  switchThreadMidRunOnCellular,
} from "../testing/e2e-resume-live";

describe("E2E: chat resume mid-run (still streaming)", () => {
  const e2e = useE2E("vibe/agent/ai-stream/stream");
  e2e.it(
    "returns from the background on cellular while the run opens its final step and ends",
    (fixtures) => returnMidRunOnCellular(fixtures),
  );
  e2e.it(
    "switches to another thread mid-run and back on cellular after the run outgrew the replay buffer",
    (fixtures) => switchThreadMidRunOnCellular(fixtures),
  );
  e2e.it(
    "wakes in the middle of a long answer after the replay ran out and shows its whole text while it goes on",
    (fixtures) => sleepPastReplayMidAnswer(fixtures),
  );
});
