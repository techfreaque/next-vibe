import { afterEach, describe, expect, it, jest } from "bun:test";

import { OperationalOutcome } from "./operational-outcomes";
import type { EndpointLogger } from "./types";
import {
  NOTICE_DELAY_MS,
  registerUpdateNotice,
  resetUpdateNoticeForTests,
  showUpdateNotice,
} from "./update-notice";

const infos: string[] = [];
const logger: EndpointLogger = {
  isDebugEnabled: false,
  debug: () => undefined,
  info: (message) => {
    infos.push(message);
  },
  warn: () => undefined,
  error: () => undefined,
  vibe: () => undefined,
};

describe("update notice", () => {
  afterEach(() => {
    jest.useRealTimers();
    resetUpdateNoticeForTests();
    infos.length = 0;
  });

  it("comes once per page, after the failed action's own message", () => {
    jest.useFakeTimers();
    let drawn = 0;
    registerUpdateNotice(() => {
      drawn += 1;
    });
    showUpdateNotice(logger, "unreadable-answer");
    showUpdateNotice(logger, "file-gone");
    expect(drawn).toBe(0);
    jest.advanceTimersByTime(NOTICE_DELAY_MS);
    expect(drawn).toBe(1);
    expect(infos).toEqual([OperationalOutcome.UPDATE_NOTICE_SHOWN]);
  });

  it("counts nothing when no app is mounted to draw it", () => {
    showUpdateNotice(logger, "file-gone");
    expect(infos).toEqual([]);
  });
});
