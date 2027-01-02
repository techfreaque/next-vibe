/**
 * The open chat's own posting right reaches the store the composer reads.
 */
import { beforeEach, describe, expect, it } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";

import { ThreadStatus, ThreadStreamingState } from "../enum";
import type { ThreadGetResponseOutput } from "../threads/[threadId]/definition";
import { useChatStore } from "./store";

const ID = "550e8400-e29b-41d4-a716-446655440000";

function read(canPost: boolean): ThreadGetResponseOutput {
  return {
    userId: "660e8400-e29b-41d4-a716-446655440000",
    leadId: null,
    title: "Public chat",
    rootFolderId: DefaultFolderId.PUBLIC,
    folderId: null,
    status: ThreadStatus.ACTIVE,
    defaultModel: null,
    defaultSkill: null,
    defaultFavoriteId: null,
    systemPrompt: null,
    pinned: false,
    archived: false,
    tags: [],
    description: null,
    metadata: {},
    createdAt: new Date(),
    updatedAt: new Date(),
    rolesView: null,
    rolesEdit: null,
    rolesPost: null,
    rolesModerate: null,
    rolesAdmin: null,
    published: false,
    streamingState: ThreadStreamingState.IDLE,
    canPost,
  };
}

describe("applyThreadRead", () => {
  beforeEach(() => {
    useChatStore.getState().reset();
  });

  it("adds a chat no list has named, with the server's posting right", () => {
    useChatStore.getState().applyThreadRead(ID, read(true));
    expect(useChatStore.getState().threads[ID]?.canPost).toBe(true);
  });

  it("changes only the posting right of a known chat", () => {
    useChatStore.getState().applyThreadRead(ID, read(true));
    const known = useChatStore.getState().threads[ID];
    useChatStore
      .getState()
      .applyThreadRead(ID, { ...read(false), title: "Older title" });
    expect(useChatStore.getState().threads[ID]).toEqual({
      ...known!,
      canPost: false,
    });
  });

  it("does not bring a deleted chat back", () => {
    useChatStore.getState().markThreadDeleted(ID);
    useChatStore.getState().applyThreadRead(ID, read(true));
    expect(useChatStore.getState().threads[ID]).toBeUndefined();
  });
});
