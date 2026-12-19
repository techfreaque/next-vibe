import { describe, expect, it } from "bun:test";

import type { ChatMessage } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import { refusedIncognitoSendIds } from "./incognito-refused-send";
import { resolveSendParentId } from "./send-parent";
import { selectIncognitoBranchHistory } from "./upload-limit";

let clock = Date.parse("2026-12-19T18:00:00Z");

function msg(
  id: string,
  role: ChatMessageRole,
  parentId: string | null,
): ChatMessage {
  clock += 1000;
  return {
    id,
    threadId: "thread",
    role,
    content: id,
    parentId,
    sequenceId: null,
    authorId: null,
    authorName: null,
    isAI: role !== ChatMessageRole.USER,
    model: null,
    skill: null,
    errorType: null,
    errorMessage: null,
    errorCode: null,
    metadata: {},
    upvotes: 0,
    downvotes: 0,
    createdAt: new Date(clock),
    updatedAt: new Date(clock),
  };
}

describe("refused incognito send", () => {
  const u1 = msg("u1", ChatMessageRole.USER, null);
  const a1 = msg("a1", ChatMessageRole.ASSISTANT, "u1");

  it("drops the refused user message and its error card, so the resend replays neither", () => {
    const refused = msg("u2", ChatMessageRole.USER, "a1");
    const card = msg("e2", ChatMessageRole.ERROR, "u2");
    const stored = [u1, a1, refused, card];

    const dropped = refusedIncognitoSendIds(stored, "u2");
    expect(dropped).toEqual(["u2", "e2"]);

    // The same text sent again hangs under the last real reply and its
    // history holds only the earlier turn.
    const left = stored.filter((message) => !dropped.includes(message.id));
    const parent = resolveSendParentId({
      threadMessages: left,
      explicitParentId: null,
      leafMessageId: "e2",
    });
    expect(parent).toBe("a1");
    expect(
      selectIncognitoBranchHistory(left, parent).map((message) => message.id),
    ).toEqual(["u1", "a1"]);
  });

  it("keeps a send the server answered", () => {
    const sent = msg("u2", ChatMessageRole.USER, "a1");
    const reply = msg("a2", ChatMessageRole.ASSISTANT, "u2");
    expect(refusedIncognitoSendIds([u1, a1, sent, reply], "u2")).toEqual([]);
  });

  it("never drops a message that is not the refused user message", () => {
    expect(refusedIncognitoSendIds([u1, a1], "a1")).toEqual([]);
    expect(refusedIncognitoSendIds([u1, a1], "missing")).toEqual([]);
  });
});
