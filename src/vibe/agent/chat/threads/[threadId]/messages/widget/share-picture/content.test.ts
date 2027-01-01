import { describe, expect, it } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";

import type { ChatMessage } from "../../../../../db";
import { ChatMessageRole } from "../../../../../enum";
import { pictureAddress, websiteHost } from "./address";
import {
  answerWithQuestion,
  messagesWithRows,
  pictureBranch,
  pictureLines,
  type PictureMessage,
  pictureMessages,
} from "./content";
import { CODE_COLUMNS } from "./layout";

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

const at = (minute: number): Partial<ChatMessage> => ({
  createdAt: new Date(Date.UTC(2026, 11, 30, 12, minute)),
});
const step = (minute: number): Partial<ChatMessage> => ({
  ...at(minute),
  sequenceId: "turn",
});
const thread = [
  msg("q0", null, ChatMessageRole.USER, "Earlier question", at(0)),
  msg("a0", "q0", ChatMessageRole.ASSISTANT, "Earlier answer", at(1)),
  msg("q1", "a0", ChatMessageRole.USER, "The question", {
    ...at(2),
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
  msg("a1", "q1", ChatMessageRole.ASSISTANT, "One", step(3)),
  msg("t1", "a1", ChatMessageRole.TOOL, "", {
    ...step(4),
    metadata: {
      creditCost: 7,
      toolCall: {
        toolCallId: "t1",
        toolName: "web-search",
        args: {},
        result: {},
      },
    },
  }),
  msg("a2", "t1", ChatMessageRole.ASSISTANT, "Two", step(5)),
];
const only = (text: string): string | null | undefined =>
  pictureMessages(
    [msg("a", null, ChatMessageRole.ASSISTANT, text)],
    false,
  ).at(0)?.group.primary.content;

describe("pictureMessages", () => {
  it("keeps every word and every step, however long", () => {
    const long = "word ".repeat(20_000).trim();
    const messages = pictureMessages(
      [
        msg("q", null, ChatMessageRole.USER, long, at(0)),
        msg("a", "q", ChatMessageRole.ASSISTANT, long, at(1)),
      ],
      false,
    );
    expect(messages.map(({ group }) => group.primary.content)).toEqual([
      long,
      long,
    ]);
    const answer = pictureMessages(thread, false).at(-1);
    expect(answer?.rowIds).toEqual(["a1", "t1", "a2"]);
    expect(answer?.group.continuations.map(({ id }) => id)).toEqual([
      "t1",
      "a2",
    ]);
  });

  it("holds no name, cost or file the person did not choose", () => {
    const messages = pictureMessages(thread, false);
    expect(JSON.stringify(messages)).not.toMatch(
      /tax|me\.png|Some One|someone|creditCost/,
    );
    expect(messages[2].images).toMatchObject([{ data: "AAAA", filename: "" }]);
    expect(messages[2].group.primary.metadata).toEqual({});
  });

  it("leaves an answer out until it is finished", () => {
    const ids = (messages: PictureMessage[]): string[] =>
      messages.map(({ id }) => id);
    expect(ids(pictureMessages(thread, false))).toEqual([
      "q0",
      "a0",
      "q1",
      "a2",
    ]);
    // Between two steps no row says that it is streaming.
    expect(ids(pictureMessages(thread, true))).toEqual(["q0", "a0", "q1"]);
    const streaming = msg("a3", "a2", ChatMessageRole.ASSISTANT, "Half", {
      ...at(6),
      metadata: { isStreaming: true },
    });
    expect(ids(pictureMessages([...thread, streaming], false))).toEqual([
      "q0",
      "a0",
      "q1",
      "a2",
    ]);
  });

  it("lets a written out address break after a slash, never a target", () => {
    const text =
      "See https://a.example/b/c, [here](https://a.example/b/c) and ![x](https://a.example/b.png)";
    expect(only(text)).toBe(
      text.replace(
        "https://a.example/b/c,",
        "https://a.example/\u200Bb/\u200Bc,",
      ),
    );
  });

  it("wraps long code without losing a character", () => {
    const line = `    groups.set(key, [...(groups.get(key) ?? []), ${"item, ".repeat(20)}]);`;
    const wrapped = only(`\`\`\`ts\n${line}\n\`\`\``) ?? "";
    const code = wrapped.split("\n").slice(1, -1);
    expect(code.length).toBeGreaterThan(2);
    expect(code.every(({ length }) => length <= CODE_COLUMNS)).toBe(true);
    expect(code.join("").replaceAll(/\s/g, "")).toBe(
      line.replaceAll(/\s/g, ""),
    );
  });
});

describe("pictureBranch", () => {
  const other = msg("x1", "q0", ChatMessageRole.ASSISTANT, "Other answer", at(9));
  const all = [...thread, other];

  it("stays in the branch that is shown", () => {
    expect(pictureBranch(all, thread, "a2")).toBe(thread);
    expect(pictureBranch(all, thread, undefined)).toBe(thread);
  });

  it("follows the message itself where all branches are shown", () => {
    expect(pictureBranch(all, thread, "x1").map(({ id }) => id)).toEqual([
      "q0",
      "x1",
    ]);
  });
});

describe("choosing", () => {
  const messages = pictureMessages(thread, false);

  it("starts with the answer and its own question", () => {
    expect(answerWithQuestion(messages, "t1")).toEqual(["q1", "a2"]);
    expect(answerWithQuestion(messages, "unknown")).toEqual([]);
  });

  it("finds the messages on screen by any of their rows", () => {
    expect(messagesWithRows(messages, new Set(["a0", "a1"]))).toEqual([
      "a0",
      "a2",
    ]);
  });

  it("marks what is left out in the middle and nowhere else", () => {
    const lines = (chosen: string[]): string[] =>
      pictureLines(messages, new Set(chosen)).map((line) =>
        line.kind === "gap"
          ? "…"
          : `${line.message.id}${line.withLogo ? " logo" : ""}`,
      );
    expect(lines(["a0", "a2"])).toEqual(["a0 logo", "…", "a2"]);
    expect(lines(["a0", "q1"])).toEqual(["a0 logo", "q1"]);
    expect(lines([])).toEqual([]);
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
