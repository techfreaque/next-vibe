import { describe, expect, it } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ChatMessageRole } from "../../../../enum";
import { isNoticeOutsideChat, showErrorNoticeOutsideChat } from "./error-notice";
import { upsertMessage } from "./update-messages";

const logger = createEndpointLogger(false, defaultLocale);

describe("server error notices outside the chat", () => {
  it("toasts a notice the thread holds no message for (unsupported voice language)", () => {
    const threadId = crypto.randomUUID();
    const replyId = crypto.randomUUID();
    upsertMessage(threadId, DefaultFolderId.PRIVATE, logger, {
      id: replyId,
      threadId,
      role: ChatMessageRole.ASSISTANT,
      content: "Hallo",
      parentId: null,
      sequenceId: null,
      authorId: null,
      authorName: null,
      isAI: true,
      model: null,
      skill: null,
      errorType: null,
      errorMessage: null,
      errorCode: null,
      metadata: {},
      upvotes: 0,
      downvotes: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    // What the server's `error` event carries: a fresh id the merge drops.
    const notice = {
      id: crypto.randomUUID(),
      content: "Bella does not support de. Choose a voice that speaks this language.",
    };
    const shown = (n: { id?: string; content?: string | null }): boolean =>
      showErrorNoticeOutsideChat({
        threadId,
        rootFolderId: DefaultFolderId.PRIVATE,
        notice: n,
        locale: defaultLocale,
        logger,
      });
    expect(shown(notice)).toBe(true);
    // An error for a stored message is already in the chat: no toast.
    expect(shown({ id: replyId, content: "failed" })).toBe(false);
    // Nothing to say, or not a chat folder.
    expect(shown({ id: crypto.randomUUID(), content: "" })).toBe(false);
    expect(
      showErrorNoticeOutsideChat({
        threadId,
        rootFolderId: "not-a-folder",
        notice,
        locale: defaultLocale,
        logger,
      }),
    ).toBe(false);
  });

  it("reads only id and content", () => {
    expect(isNoticeOutsideChat(new Set(), undefined)).toBe(false);
    expect(isNoticeOutsideChat(new Set(["a"]), { id: "a", content: "x" })).toBe(
      false,
    );
    expect(isNoticeOutsideChat(new Set(), { id: "a", content: null })).toBe(
      false,
    );
    expect(isNoticeOutsideChat(new Set(), { id: "a", content: "x" })).toBe(
      true,
    );
  });
});
