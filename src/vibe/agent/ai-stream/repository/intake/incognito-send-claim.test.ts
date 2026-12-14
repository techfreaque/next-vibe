import { beforeEach, describe, expect, it } from "bun:test";

import { DefaultFolderId } from "../../../../core/execution-context";
import {
  isDuplicateIncognitoSend,
  resetIncognitoSendClaimsForTest,
} from "./incognito-send-claim";

const send = {
  operation: "send",
  rootFolderId: DefaultFolderId.INCOGNITO,
  threadId: "t1",
  userMessageId: "m1",
};

describe("isDuplicateIncognitoSend", () => {
  beforeEach(resetIncognitoSendClaimsForTest);

  it("accepts the first copy and flags the second", () => {
    expect(isDuplicateIncognitoSend(send, "u1", 1000)).toBe(false);
    expect(isDuplicateIncognitoSend(send, "u1", 2000)).toBe(true);
  });

  it("keeps owners and messages apart", () => {
    expect(isDuplicateIncognitoSend(send, "u1", 1000)).toBe(false);
    expect(isDuplicateIncognitoSend(send, "u2", 1000)).toBe(false);
    expect(isDuplicateIncognitoSend({ ...send, userMessageId: "m2" }, "u1", 1000)).toBe(false);
  });

  it("forgets a claim after the window", () => {
    expect(isDuplicateIncognitoSend(send, "u1", 1000)).toBe(false);
    expect(isDuplicateIncognitoSend(send, "u1", 1000 + 11 * 60 * 1000)).toBe(false);
  });

  it("ignores stored-folder sends and non-send operations", () => {
    const stored = { ...send, rootFolderId: DefaultFolderId.PRIVATE };
    expect(isDuplicateIncognitoSend(stored, "u1")).toBe(false);
    expect(isDuplicateIncognitoSend(stored, "u1")).toBe(false);
    const retry = { ...send, operation: "retry" };
    expect(isDuplicateIncognitoSend(retry, "u1")).toBe(false);
    expect(isDuplicateIncognitoSend(retry, "u1")).toBe(false);
  });
});
