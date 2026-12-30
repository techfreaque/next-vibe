import { describe, expect, it } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";

import type { ChatMessage } from "../../../../../db";
import { ChatMessageRole } from "../../../../../enum";
import { pictureAddress, websiteHost } from "./address";
import { pictureContent, shortenQuestion } from "./content";

function msg(
  id: string,
  parentId: string | null,
  role: ChatMessageRole,
  content: string,
  extra: Partial<ChatMessage> = {},
): ChatMessage {
  const at = new Date("2026-12-30T12:00:00Z");
  return {
    id,
    threadId: "thread",
    role,
    content,
    parentId,
    sequenceId: null,
    authorId: "someone",
    authorName: "Some One",
    isAI: role !== ChatMessageRole.USER,
    model: null,
    skill: null,
    errorType: null,
    errorMessage: null,
    errorCode: null,
    metadata: {},
    upvotes: 0,
    downvotes: 0,
    createdAt: at,
    updatedAt: at,
    ...extra,
  };
}

describe("pictureContent", () => {
  const sequence = { sequenceId: "turn" };
  const thread = [
    msg("q0", null, ChatMessageRole.USER, "Earlier question"),
    msg("a0", "q0", ChatMessageRole.ASSISTANT, "Earlier answer"),
    msg("q1", "a0", ChatMessageRole.USER, "The question", {
      metadata: {
        attachments: [
          {
            id: "f1",
            url: "",
            data: "AAAA",
            filename: "me.png",
            mimeType: "image/png",
            size: 3,
          },
          {
            id: "f2",
            url: "/files/tax.pdf",
            filename: "tax.pdf",
            mimeType: "application/pdf",
            size: 3,
          },
        ],
      },
    }),
    msg("a1", "q1", ChatMessageRole.ASSISTANT, "<think>secret</think>One", {
      ...sequence,
    }),
    msg("t1", "a1", ChatMessageRole.TOOL, "", sequence),
    msg("a2", "t1", ChatMessageRole.ASSISTANT, "Two", sequence),
  ];

  it("takes the whole answer without reasoning and its own question", () => {
    const content = pictureContent(thread, "a2");
    expect(content?.question?.content).toBe("The question");
    expect(content?.answer[0].content).toBe("One\n\nTwo");
  });

  it("lets a written out address break after a slash, never a target", () => {
    const text =
      "See https://a.example/b/c, [here](https://a.example/b/c) and ![x](https://a.example/b.png)";
    const answer = msg("a", "q0", ChatMessageRole.ASSISTANT, text);
    expect(pictureContent([thread[0], answer], "a")?.answer[0].content).toBe(
      text.replace("https://a.example/b/c,", "https://a.example/\u200Bb/\u200Bc,"),
    );
  });

  it("wraps code below its own indent and keeps numbers with their unit", () => {
    const code = "```ts\n    groups.set(key, [...(groups.get(key) ?? []), item]);\n```";
    const table = "| A |\n| --- |\n| 63 mg per shot |";
    const answer = msg(
      "a",
      "q0",
      ChatMessageRole.ASSISTANT,
      `63 mg\n\n${code}\n\n${table}`,
    );
    expect(pictureContent([thread[0], answer], "a")?.answer[0].content).toBe(
      "63 mg\n\n```ts\n    groups.set(key,\n        [...(groups.get(key) ?? []),\n        item]);\n```\n\n| A |\n| --- |\n| 63\u00A0mg per shot |",
    );
  });

  it("offers attached images and never another file or a name", () => {
    const content = pictureContent(thread, "a2");
    expect(content?.questionImages).toMatchObject([
      { data: "AAAA", filename: "" },
    ]);
    expect(JSON.stringify(content)).not.toMatch(/tax|me\.png|Some One|someone/);
  });

  it("leaves an earlier answer out when a second model answers it", () => {
    const second = msg("a3", "a2", ChatMessageRole.ASSISTANT, "Second opinion");
    const content = pictureContent([...thread, second], "a3");
    expect(content?.answer[0].content).toBe("Second opinion");
    expect(content?.question?.content).toBe("The question");
  });

  it("ends on a parent loop and on a question that is not loaded", () => {
    const loop = msg("x", "x", ChatMessageRole.ASSISTANT, "Alone");
    expect(pictureContent([loop], "x")?.question).toBeNull();
    expect(pictureContent([], "x")).toBeNull();
  });
});

describe("shortenQuestion", () => {
  it("keeps a short question as it is", () => {
    expect(shortenQuestion("Why?\nReally")).toBe("Why?\nReally");
  });

  it("marks what it leaves out", () => {
    expect(shortenQuestion("word ".repeat(100))).toMatch(/word \[…\]$/);
    expect(shortenQuestion("a\nb\nc\nd\ne")).toBe("a\nb\nc\nd […]");
  });

  it("never splits a letter from its marks", () => {
    const cut = shortenQuestion("👩‍👩‍👧‍👦".repeat(300));
    expect(cut.replaceAll("👩‍👩‍👧‍👦", "")).toBe(" […]");
  });
});

describe("pictureAddress", () => {
  const thread = {
    locale: defaultLocale,
    threadId: "id",
    referralCode: null,
  };

  const host = websiteHost(defaultLocale);

  it("is there only with a referral code", () => {
    const rootFolderId = DefaultFolderId.PRIVATE;
    expect(pictureAddress({ ...thread, rootFolderId })).toBeNull();
    expect(
      pictureAddress({ ...thread, rootFolderId, referralCode: "friend" }),
    ).toBe(`${host}/r/friend`);
  });

  it("names the thread only when everyone may read it anyway", () => {
    expect(
      pictureAddress({ ...thread, rootFolderId: DefaultFolderId.PUBLIC }),
    ).toBe(`${host}/${defaultLocale}/threads/public/id`);
    expect(
      pictureAddress({ ...thread, rootFolderId: DefaultFolderId.SHARED }),
    ).toBeNull();
  });
});
