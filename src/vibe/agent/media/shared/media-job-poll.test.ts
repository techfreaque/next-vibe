import { expect, it } from "bun:test";

import { FIXTURE_REPLAY_HEADER } from "../../ai-stream/testing/fetch-cache";
import {
  isRetryablePollStatus,
  MEDIA_JOB_SAFETY_BOUND_MS,
  MediaJobPoll,
} from "./media-job-poll";

const replayed = new Response(null, {
  headers: { [FIXTURE_REPLAY_HEADER]: "true" },
});

it("stays open for the whole safety bound, not a fixed poll count", async () => {
  const poll = new MediaJobPoll(60_000);
  let polls = 0;
  while (poll.open) {
    await poll.wait(replayed);
    polls++;
  }
  expect(polls).toBe(MEDIA_JOB_SAFETY_BOUND_MS / 60_000);
  expect(poll.polls).toBe(polls);
});

it("retries only busy and gateway answers", () => {
  for (const status of [408, 425, 429, 500, 502, 503, 504]) {
    expect(isRetryablePollStatus(status)).toBe(true);
  }
  for (const status of [400, 401, 403, 404, 410, 422]) {
    expect(isRetryablePollStatus(status)).toBe(false);
  }
});
