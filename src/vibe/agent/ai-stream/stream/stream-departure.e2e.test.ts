import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe } from "vitest";

import { leaveChatAfterSend } from "../testing/e2e-resume";

describe("E2E: leave chat while a run is in progress", () => {
  const e2e = useE2E("chat/departure");
  e2e.it(
    "reopens the finished private thread in another tab",
    (fixture) => leaveChatAfterSend(fixture, "close"),
    150_000,
  );
  e2e.it(
    "goes back to a finished private thread",
    (fixture) => leaveChatAfterSend(fixture, "navigate"),
    150_000,
  );
  e2e.it(
    "recovers the incognito answer when the chat is reopened in another tab",
    (fixture) => leaveChatAfterSend(fixture, "incognito-close"),
    150_000,
  );
  e2e.it(
    "recovers the incognito composer when a socket replay is incomplete",
    (fixture) => leaveChatAfterSend(fixture, "incognito-replay-gap"),
    150_000,
  );
});
