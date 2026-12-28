/**
 * Chat export parser: format detection, ChatGPT active-branch walk, Claude
 * content blocks, placeholders, limits and input decoding.
 */

import { describe, expect, it } from "bun:test";
import { zipSync } from "fflate";

import { readImportText } from "./archive";

import {
  CHAT_IMPORT_MAX_BYTES,
  CHAT_IMPORT_MAX_MESSAGE_CHARS,
} from "./constants";
import { ChatImportSource } from "./enum";
import {
  parseChatExport,
  stableImportUuid,
} from "./parser";

const placeholders = {
  image: "[image]",
  attachment: (name: string): string => `[file: ${name}]`,
  truncated: "[cut]",
};

type Part = string | { content_type: string; name?: string };

interface FixtureNode {
  id: string;
  parent: string | null;
  children: string[];
  message: {
    author: { role: string };
    content: { content_type: string; parts: Part[] };
    create_time: number | null;
    recipient: string;
    metadata: { is_visually_hidden_from_conversation?: boolean };
  } | null;
}

function node(
  id: string,
  parent: string | null,
  children: string[],
  message: {
    role: string;
    parts?: Part[];
    contentType?: string;
    time?: number;
    recipient?: string;
    hidden?: boolean;
  } | null,
): FixtureNode {
  return {
    id,
    parent,
    children,
    message: message
      ? {
          author: { role: message.role },
          content: {
            content_type: message.contentType ?? "text",
            parts: message.parts ?? [],
          },
          create_time: message.time ?? null,
          recipient: message.recipient ?? "all",
          metadata: message.hidden
            ? { is_visually_hidden_from_conversation: true }
            : {},
        }
      : null,
  };
}

const CHATGPT_EXPORT = [
  {
    id: "conv-1",
    title: "Lisbon trip",
    create_time: 1_700_000_000,
    update_time: 1_700_000_100,
    current_node: "a2",
    mapping: {
      root: node("root", null, ["sys"], null),
      sys: node("sys", "root", ["u1"], {
        role: "system",
        parts: ["You are ChatGPT"],
        hidden: true,
      }),
      u1: node("u1", "sys", ["a1-old", "tool"], {
        role: "user",
        parts: ["Plan three days in Lisbon"],
        time: 1_700_000_010,
      }),
      "a1-old": node("a1-old", "u1", [], {
        role: "assistant",
        parts: ["Old branch answer"],
        time: 1_700_000_011,
      }),
      tool: node("tool", "u1", ["toolout"], {
        role: "assistant",
        contentType: "code",
        parts: ["search('lisbon')"],
        recipient: "browser",
        time: 1_700_000_012,
      }),
      toolout: node("toolout", "tool", ["u2"], {
        role: "tool",
        parts: ["results"],
        time: 1_700_000_013,
      }),
      u2: node("u2", "toolout", ["a2"], {
        role: "user",
        contentType: "multimodal_text",
        parts: [
          { content_type: "image_asset_pointer" },
          "What about this place?",
        ],
        time: 1_700_000_020,
      }),
      a2: node("a2", "u2", [], {
        role: "assistant",
        parts: ["Day 1: Alfama."],
        time: 1_700_000_030,
      }),
    },
  },
  {
    id: "conv-empty",
    title: "Only system",
    create_time: 1_700_000_000,
    current_node: "s",
    mapping: {
      s: node("s", null, [], { role: "system", parts: ["hidden"] }),
    },
  },
];

const CLAUDE_EXPORT = [
  {
    uuid: "c-1",
    name: "",
    created_at: "2025-03-01T10:00:00.000Z",
    updated_at: "2025-03-01T10:05:00.000Z",
    chat_messages: [
      {
        sender: "human",
        text: "Summarize this",
        content: [{ type: "text", text: "Summarize this" }],
        created_at: "2025-03-01T10:00:00.000Z",
        attachments: [{ file_name: "notes.pdf" }],
        files: [],
      },
      {
        sender: "assistant",
        text: "ignored when content exists",
        content: [
          { type: "thinking", text: "internal" },
          { type: "text", text: "Here is the summary." },
          { type: "tool_use", text: null },
        ],
        created_at: "2025-03-01T10:00:00.000Z",
      },
      { sender: "assistant", text: "   ", created_at: null },
    ],
  },
];

describe("parseChatExport: ChatGPT", () => {
  it("imports only the active branch, skipping system, tool and hidden nodes", () => {
    const result = parseChatExport(
      JSON.stringify(CHATGPT_EXPORT),
      placeholders,
    );
    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }
    expect(result.source).toBe(ChatImportSource.CHATGPT);
    expect(result.empty).toBe(1);
    expect(result.conversations).toHaveLength(1);
    const [conv] = result.conversations;
    expect(conv?.sourceId).toBe("conv-1");
    expect(conv?.title).toBe("Lisbon trip");
    expect(conv?.messages.map((m) => [m.role, m.content])).toEqual([
      ["user", "Plan three days in Lisbon"],
      ["user", "[image]\nWhat about this place?"],
      ["assistant", "Day 1: Alfama."],
    ]);
    expect(conv?.messages[0]?.createdAt.getTime()).toBe(1_700_000_010_000);
    expect(conv?.createdAt.getTime()).toBe(1_700_000_000_000);
    expect(conv?.updatedAt.getTime()).toBe(1_700_000_100_000);
  });

  it("falls back to the latest leaf without current_node", () => {
    const [first] = CHATGPT_EXPORT;
    const withoutCurrent = { ...first, current_node: undefined };
    const result = parseChatExport(
      JSON.stringify([withoutCurrent]),
      placeholders,
    );
    expect(result.ok && result.conversations[0]?.messages.at(-1)?.content).toBe(
      "Day 1: Alfama.",
    );
  });

  it("accepts a single conversation object", () => {
    const result = parseChatExport(
      JSON.stringify(CHATGPT_EXPORT[0]),
      placeholders,
    );
    expect(result.ok && result.conversations).toHaveLength(1);
  });
});

describe("parseChatExport: Claude", () => {
  it("reads text blocks, attachment placeholders and fixes timestamp order", () => {
    const result = parseChatExport(JSON.stringify(CLAUDE_EXPORT), placeholders);
    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }
    expect(result.source).toBe(ChatImportSource.CLAUDE);
    const [conv] = result.conversations;
    expect(conv?.sourceId).toBe("c-1");
    // No name: title comes from the first user message.
    expect(conv?.title).toBe("Summarize this [file: notes.pdf]");
    expect(conv?.messages.map((m) => [m.role, m.content])).toEqual([
      ["user", "Summarize this\n\n[file: notes.pdf]"],
      ["assistant", "Here is the summary."],
    ]);
    const [a, b] = conv?.messages ?? [];
    expect((b?.createdAt.getTime() ?? 0) > (a?.createdAt.getTime() ?? 0)).toBe(
      true,
    );
  });
});

describe("parseChatExport: limits and errors", () => {
  it("rejects invalid JSON and unknown formats", () => {
    expect(parseChatExport("[{", placeholders)).toEqual({
      ok: false,
      reason: "invalidJson",
    });
    expect(parseChatExport('[{"foo":1}]', placeholders)).toEqual({
      ok: false,
      reason: "unknownFormat",
      shape: {
        topLevel: "array",
        itemCount: 1,
        firstItemKeys: ["foo"],
        looksLikeExport: false,
      },
    });
    expect(parseChatExport("[]", placeholders)).toEqual({
      ok: false,
      reason: "unknownFormat",
      shape: {
        topLevel: "array",
        itemCount: 0,
        firstItemKeys: [],
        looksLikeExport: false,
      },
    });
    // A conversation list we could not read: the shape names it as an export.
    expect(
      parseChatExport('[{"title":"x","mapping":3}]', placeholders),
    ).toMatchObject({
      ok: false,
      reason: "unknownFormat",
      shape: { firstItemKeys: ["mapping", "title"], looksLikeExport: true },
    });
  });

  it("cuts very long messages with a marker", () => {
    const long = "x".repeat(CHAT_IMPORT_MAX_MESSAGE_CHARS + 10);
    const result = parseChatExport(
      JSON.stringify([
        {
          uuid: "long",
          name: "Long",
          created_at: "2025-01-01T00:00:00Z",
          chat_messages: [{ sender: "human", text: long }],
        },
      ]),
      placeholders,
    );
    const content = result.ok ? result.conversations[0]?.messages[0]?.content : "";
    expect(content?.endsWith("[cut]")).toBe(true);
    expect(content?.length).toBe(CHAT_IMPORT_MAX_MESSAGE_CHARS + 7);
  });
});

describe("chat import file decoding", () => {
  it("reads numbered conversation entries and ignores other ZIP contents", () => {
    const encode = (text: string): Uint8Array => new TextEncoder().encode(text);
    const archive = zipSync({
      "conversations-002.json": encode('[{"id":"second"}]'),
      "conversations-001.json": encode('[{"id":"first"}]'),
      "other.json": encode('{"ignored":true}'),
    });
    expect(readImportText(archive)).toEqual({
      ok: true,
      texts: ['[{"id":"first"}]', '[{"id":"second"}]'],
    });
  });

  it("rejects an oversized file and a ZIP with no conversations", () => {
    expect(readImportText(new Uint8Array(CHAT_IMPORT_MAX_BYTES + 1))).toEqual({
      ok: false,
      reason: "tooLarge",
    });
    expect(readImportText(zipSync({ "manifest.json": new Uint8Array() }))).toEqual({
      ok: false,
      reason: "missingConversations",
    });
  });

  it("names a malformed conversation without dropping its neighbour", () => {
    const broken = `{"name":"Broken travel notes","chat_messages":false,"extra":${"[".repeat(10_000)}null${"]".repeat(10_000)}}`;
    const valid = JSON.stringify({
      name: "Travel notes",
      chat_messages: [{ sender: "human", text: "Hello" }],
    });
    const parsed = parseChatExport(`[${broken},${valid}]`, placeholders);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) {
      return;
    }
    expect(parsed.conversations).toHaveLength(1);
    expect(parsed.skipped).toEqual([{ title: "Broken travel notes", position: 1 }]);
  });
});

describe("stableImportUuid", () => {
  it("is deterministic, user-scoped and a valid UUID", () => {
    const a = stableImportUuid("user-1", "chatgpt", "conv-1");
    expect(a).toBe(stableImportUuid("user-1", "chatgpt", "conv-1"));
    expect(a).not.toBe(stableImportUuid("user-2", "chatgpt", "conv-1"));
    expect(a).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
  });
});

describe("untrusted export fields", () => {
  it("treats far-future timestamps as missing and strips control characters", () => {
    const farFuture = "2099-01-01T00:00:00.000Z";
    const before = Date.now();
    const result = parseChatExport(
      JSON.stringify([
        {
          uuid: "future-conv",
          name: "Pinned\u001b]0;owned\u0007 forever",
          created_at: farFuture,
          updated_at: farFuture,
          chat_messages: [
            {
              sender: "human",
              text: "hi\u001b[2J there\nline two\tok",
              created_at: farFuture,
            },
          ],
        },
      ]),
      placeholders,
    );
    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }
    const [conversation] = result.conversations;
    expect(conversation?.title).toBe("Pinned]0;owned forever");
    expect(conversation?.messages[0]?.content).toBe(
      "hi[2J there\nline two\tok",
    );
    const limit = Date.now() + 60_000;
    expect(conversation?.createdAt.getTime()).toBeGreaterThanOrEqual(before);
    expect(conversation?.createdAt.getTime()).toBeLessThan(limit);
    expect(conversation?.updatedAt.getTime()).toBeLessThan(limit);
  });
});
