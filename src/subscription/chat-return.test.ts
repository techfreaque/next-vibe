import { describe, expect, it } from "bun:test";

import { draftKeyOf } from "./chat-return";

describe("draftKeyOf", () => {
  it("finds the unsent message of a new chat, in a root or in a folder", () => {
    expect(draftKeyOf("/en-US/threads/private/new")).toBe(
      "chat-draft:private:new",
    );
    expect(draftKeyOf("/de-DE/threads/private/folder-1/new")).toBe(
      "chat-draft:private:folder-1:new",
    );
  });

  it("finds the unsent message of an existing chat", () => {
    expect(draftKeyOf("/en-US/threads/private/thread-1")).toBe(
      "chat-draft:thread-1",
    );
    expect(draftKeyOf("/en-US/threads/private/folder-1/thread-1")).toBe(
      "chat-draft:thread-1",
    );
  });

  it("has none for the folder list itself", () => {
    expect(draftKeyOf("/en-US/threads/private")).toBeNull();
    expect(draftKeyOf("/en-US/threads")).toBeNull();
  });
});
