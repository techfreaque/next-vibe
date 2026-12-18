import { describe, expect, it } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";

import { withCurrentChatThread } from "./shared-thread";

interface SharedThreadInput {
  shareThread?: boolean;
  threadId?: string;
  threadRootFolderId?: DefaultFolderId;
}

const CHAT = "6f0c4a52-3c1b-4e0e-9a43-6a1d2f0b7c11";
const OTHER = "0b8e1f6d-5a2c-4c3e-8d7f-1e2a3b4c5d6e";

describe("withCurrentChatThread", () => {
  it("attaches the chat an AI share-this-chat call runs in", () => {
    const call: SharedThreadInput = {
      shareThread: true,
      threadRootFolderId: DefaultFolderId.PUBLIC,
    };
    expect(
      withCurrentChatThread(call, {
        threadId: CHAT,
        rootFolderId: DefaultFolderId.PRIVATE,
      }),
    ).toEqual({
      shareThread: true,
      threadId: CHAT,
      threadRootFolderId: DefaultFolderId.PRIVATE,
    });
  });

  it("keeps an explicitly named thread", () => {
    const data = {
      shareThread: true,
      threadId: OTHER,
      threadRootFolderId: DefaultFolderId.INCOGNITO,
    };
    expect(
      withCurrentChatThread(data, {
        threadId: CHAT,
        rootFolderId: DefaultFolderId.PRIVATE,
      }),
    ).toBe(data);
  });

  it("attaches nothing without a share request or a current chat", () => {
    const noShare = { shareThread: false };
    expect(
      withCurrentChatThread(noShare, {
        threadId: CHAT,
        rootFolderId: DefaultFolderId.PRIVATE,
      }),
    ).toBe(noShare);
    const noChat = { shareThread: true };
    expect(
      withCurrentChatThread(noChat, {
        threadId: undefined,
        rootFolderId: DefaultFolderId.BACKGROUND,
      }),
    ).toBe(noChat);
  });
});
