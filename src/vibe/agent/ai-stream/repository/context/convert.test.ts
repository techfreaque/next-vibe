import { describe, expect, it, spyOn } from "bun:test";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { MAX_UPLOAD_BYTES } from "next-vibe/core/route/body-limit";
import { STILL_BEING_MADE } from "next-vibe/execute-tool/tool-cancel";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import type { ChatMessage, ToolCall } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import { encodeReasoningDelta } from "../../../chat/threads/[threadId]/messages/reasoning-content";
import {
  applyAttachmentRemovals,
  AttachmentRemovalReason,
} from "../../../chat/threads/[threadId]/messages/attachment-moderation";
import { ChatMediaNames } from "../../../chat/storage/chat-media-names";
import { buildStorageFilePath } from "../../../chat/storage/storage-url";
import { ChatFileRepository } from "../../../chat/threads/files/[threadId]/[filename]/repository";
import type { FfmpegWorkspace } from "../../../media/shared/ffmpeg";
import {
  ChatModelId,
  type ChatModelOption,
  chatModelOptionsPool,
} from "../../models";
import { AudioAttachmentMode } from "../../stream/audio-attachment-mode";
import { estimateModelMessageTokens } from "../billing/token-estimator";
import { audioModeOfPart } from "./bridged-attachment";
import {
  type MediaPreparation,
  toAiSdkMessage,
  toAiSdkMessages,
} from "./convert";

const threadId = "00000000-0000-4000-8000-000000000001";
let seq = 0;

function toolMessage(toolCall: ToolCall): ChatMessage {
  seq++;
  return {
    id: `00000000-0000-4000-8000-${String(seq).padStart(12, "0")}`,
    threadId,
    role: ChatMessageRole.TOOL,
    content: null,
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
    metadata: { toolCall },
    upvotes: 0,
    downvotes: 0,
    createdAt: new Date(1_700_000_000_000 + seq * 1000),
    updatedAt: new Date(1_700_000_000_000 + seq * 1000),
  };
}

function call(
  id: string,
  args: ToolCall["args"],
  result: ToolCall["result"] = { ok: true },
): ToolCall {
  return {
    toolCallId: id,
    toolName: "execute-tool",
    args,
    result,
    isPartial: false,
  };
}

function toolCallIds(
  messages: Awaited<ReturnType<typeof toAiSdkMessages>>,
): string[] {
  const ids: string[] = [];
  for (const m of messages) {
    if (m.role === "assistant" && Array.isArray(m.content)) {
      for (const part of m.content) {
        if (part.type === "tool-call") {
          ids.push(part.toolCallId);
        }
      }
    }
  }
  return ids;
}

describe("toAiSdkMessages tool-call id uniqueness", () => {
  const logger = createEndpointLogger(false, defaultLocale);

  it("keeps calls whose provider-numbered ids repeat across steps", async () => {
    const result = await toAiSdkMessages(
      [
        toolMessage(call("execute-tool_0", { toolName: "a" })),
        toolMessage(call("execute-tool_0", { toolName: "b" })),
      ],
      logger,
      "UTC",
      DefaultFolderId.PRIVATE,
      undefined,
      false,
      rootlessToolExecutionContext(),
    );
    expect(toolCallIds(result)).toEqual([
      "execute-tool_0",
      "execute-tool_0_dup2",
    ]);
  });

  it("replays the original arguments when display fields include server defaults", async () => {
    const rawArgs = {
      toolName: "generate_image",
      input: { prompt: "Test image" },
    };
    const stored = {
      ...call("enriched", {
        toolName: "generate_image",
        input: { prompt: "Test image", model: "display default" },
      }),
      rawArgs,
    };
    const messages = await toAiSdkMessages(
      [toolMessage(stored)],
      logger,
      "UTC",
      DefaultFolderId.PRIVATE,
      undefined,
      false,
      rootlessToolExecutionContext(),
    );
    expect(messages).toContainEqual(
      expect.objectContaining({
        role: "assistant",
        content: [
          expect.objectContaining({ type: "tool-call", input: rawArgs }),
        ],
      }),
    );
  });

  it("drops a true duplicate (same id, same args)", async () => {
    const result = await toAiSdkMessages(
      [
        toolMessage(call("execute-tool_1", { toolName: "a" })),
        toolMessage(call("execute-tool_1", { toolName: "a" })),
      ],
      logger,
      "UTC",
      DefaultFolderId.PRIVATE,
      undefined,
      false,
      rootlessToolExecutionContext(),
    );
    expect(toolCallIds(result)).toEqual(["execute-tool_1"]);
  });

  it("keeps a same-args retry whose outcome differs", async () => {
    const result = await toAiSdkMessages(
      [
        toolMessage(call("execute-tool_2", { toolName: "a" }, { ok: false })),
        toolMessage(call("execute-tool_2", { toolName: "a" }, { ok: true })),
      ],
      logger,
      "UTC",
      DefaultFolderId.PRIVATE,
      undefined,
      false,
      rootlessToolExecutionContext(),
    );
    expect(toolCallIds(result)).toEqual([
      "execute-tool_2",
      "execute-tool_2_dup2",
    ]);
  });
});

describe("toAiSdkMessages old lookup results", () => {
  it("shortens them in the turn's first request, as every later step does", async () => {
    const page = "lorem ipsum ".repeat(2_000);
    const history = [1, 2, 3].flatMap((n) => [
      {
        ...toolMessage(
          call(`f${String(n)}`, { toolName: "fetch-url" }, { content: page }),
        ),
      },
      {
        ...toolMessage(call("unused", {})),
        role: ChatMessageRole.ASSISTANT,
        content: `Read page ${String(n)}.`,
        metadata: {},
      },
    ]);
    const result = await toAiSdkMessages(
      history,
      createEndpointLogger(false, defaultLocale),
      "UTC",
      DefaultFolderId.PRIVATE,
      undefined,
      false,
      rootlessToolExecutionContext(),
    );
    const sizes = result
      .filter((m) => m.role === "tool")
      .map((m) => JSON.stringify(m.content).length);
    expect(sizes).toHaveLength(3);
    expect(sizes[0]).toBeLessThan(2_000);
    expect(sizes[2]).toBeGreaterThan(page.length);
  });
});

describe("toAiSdkMessages stopped media call", () => {
  it("tells the next turn that the file is still being made", async () => {
    const messages = await toAiSdkMessages(
      [
        toolMessage({
          ...call("picture-1", { prompt: "a red boat" }),
          toolName: "generate_image",
          result: undefined,
          status: "pending",
          isStopped: true,
        }),
      ],
      createEndpointLogger(false, defaultLocale),
      "UTC",
      DefaultFolderId.PRIVATE,
      undefined,
      false,
      rootlessToolExecutionContext(),
    );
    expect(JSON.stringify(messages)).toContain(STILL_BEING_MADE);
  });
});

describe("toAiSdkMessages resolved wakeUp dispatch", () => {
  const logger = createEndpointLogger(false, defaultLocale);

  it("keeps the dispatch taskId once its deferred result exists", async () => {
    const dispatch: ToolCall = {
      ...call(
        "call-wu",
        { toolName: "cortex-write", callbackMode: "wakeUp" },
        { taskId: "local-wu-call-wu", hint: "Dispatched" },
      ),
      callbackMode: "wakeUp",
    };
    const deferred: ToolCall = {
      ...call(
        "call-wu",
        { toolName: "cortex-write", callbackMode: "wakeUp" },
        { responsePath: "/memories/x" },
      ),
      callbackMode: "wakeUp",
      isDeferred: true,
      originalToolCallId: "call-wu",
    };
    for (const isRevival of [true, false]) {
      const result = await toAiSdkMessages(
        [toolMessage(dispatch), toolMessage(deferred)],
        logger,
        "UTC",
        DefaultFolderId.PRIVATE,
        undefined,
        isRevival,
        rootlessToolExecutionContext(),
      );
      const serialized = JSON.stringify(result);
      expect(serialized).toContain("/memories/x");
      // Every mode marks the deferred row as the dispatch's outcome.
      expect(serialized).toContain(
        "The cortex-write result above was delivered automatically after its wakeUp dispatch (task local-wu-call-wu)",
      );
      if (isRevival) {
        // The dispatch row stays visible with the taskId it returned.
        expect(serialized).toContain("local-wu-call-wu");
        expect(serialized).toContain("deferred-call-wu");
      }
    }
  });
});

describe("toAiSdkMessage untrusted attachment URLs", () => {
  const logger = createEndpointLogger(false, defaultLocale);

  function userMessageWithAttachment(url: string): ChatMessage {
    seq++;
    return {
      ...toolMessage(call(`att-${String(seq)}`, {})),
      role: ChatMessageRole.USER,
      content: "summarize the file",
      isAI: false,
      metadata: {
        attachments: [
          {
            id: "00000000-0000-4000-8000-0000000000aa",
            url,
            filename: "notes.txt",
            mimeType: "text/plain",
            size: 5,
          },
        ],
      },
    };
  }

  function recordingFetch(respond: (url: string) => Response): {
    fetchImpl: typeof globalThis.fetch;
    calls: string[];
    inits: RequestInit[];
  } {
    const calls: string[] = [];
    const inits: RequestInit[] = [];
    const fetchImpl = Object.assign(
      (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
        const url =
          typeof input === "string"
            ? input
            : input instanceof URL
              ? input.toString()
              : input.url;
        calls.push(url);
        inits.push(init ?? {});
        return Promise.resolve(respond(url));
      },
      { preconnect: (): void => undefined },
    );
    return { fetchImpl, calls, inits };
  }

  it("never fetches a file:// attachment URL from client-supplied history", async () => {
    const { fetchImpl, calls } = recordingFetch(() => new Response("SECRET=1"));
    const result = await toAiSdkMessage(
      userMessageWithAttachment("file:///proc/self/environ"),
      logger,
      undefined,
      undefined,
      undefined,
      fetchImpl,
    );
    expect(calls).toEqual([]);
    expect(JSON.stringify(result)).not.toContain("SECRET=1");
  });

  it("refuses a public URL that redirects to a non-http scheme", async () => {
    const { fetchImpl, calls } = recordingFetch((url) =>
      url === "https://files.example.com/notes.txt"
        ? new Response(null, {
            status: 302,
            headers: { location: "file:///etc/passwd" },
          })
        : new Response("root:x:0:0"),
    );
    const result = await toAiSdkMessage(
      userMessageWithAttachment("https://files.example.com/notes.txt"),
      logger,
      undefined,
      undefined,
      undefined,
      fetchImpl,
    );
    expect(calls).toEqual(["https://files.example.com/notes.txt"]);
    expect(JSON.stringify(result)).not.toContain("root:x:0:0");
  });

  it("fetches a public URL without auto-following redirects", async () => {
    const { fetchImpl, inits } = recordingFetch(() => new Response("hello"));
    const result = await toAiSdkMessage(
      userMessageWithAttachment("https://files.example.com/notes.txt"),
      logger,
      undefined,
      undefined,
      undefined,
      fetchImpl,
    );
    expect(inits[0]?.redirect).toBe("manual");
    expect(JSON.stringify(result)).toContain("hello");
  });
});

function chatMessage(
  role: ChatMessageRole,
  content: string,
  sequenceId: string | null = null,
): ChatMessage {
  const base = toolMessage(call(`unused-${String(seq)}`, {}));
  return { ...base, role, content, sequenceId, metadata: {} };
}

it("loads stored files concurrently once for estimation and prompt conversion", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const { getStorageAdapter } = await import("../../../chat/storage");
  const storage = getStorageAdapter();
  const ids = [crypto.randomUUID(), crypto.randomUUID()];
  const attachments = ids.map((id, index) => {
    const filename = `${id}.txt`;
    return {
      id,
      url: buildStorageFilePath(threadId, filename),
      filename: `file-${index}.txt`,
      mimeType: "text/plain",
      size: 1,
    };
  });
  let readsInFlight = 0;
  let peakReads = 0;
  const read = spyOn(storage, "readFileBytes").mockImplementation(
    async (id, storedThreadId) => {
      readsInFlight++;
      peakReads = Math.max(peakReads, readsInFlight);
      await Bun.sleep(0);
      readsInFlight--;
      return {
        bytes: Buffer.from(id === ids[0] ? "a" : "b"),
        metadata: {
          id,
          filename: `${id}.txt`,
          originalFilename: `${id}.txt`,
          mimeType: "text/plain",
          size: 1,
          uploadedAt: new Date(),
          threadId: storedThreadId,
        },
      };
    },
  );
  try {
    const message = {
      ...chatMessage(ChatMessageRole.USER, "Read both files"),
      metadata: { attachments },
    };
    const context = rootlessToolExecutionContext();
    const convert = (mode: "estimate" | "inline") =>
      toAiSdkMessages(
        [message],
        logger,
        "UTC",
        DefaultFolderId.PRIVATE,
        undefined,
        undefined,
        context,
        defaultLocale,
        mode,
      );
    await convert("estimate");
    const prompt = await convert("inline");
    expect(read).toHaveBeenCalledTimes(2);
    expect(peakReads).toBe(2);
    const user = prompt.find((entry) => entry.role === "user");
    const parts = Array.isArray(user?.content) ? user.content : [];
    expect(
      parts.flatMap((part) => (part.type === "text" ? [part.text] : [])),
    ).toEqual([
      "Read both files",
      "\n\n[File: file-0.txt]\na\n[End of file]",
      "\n\n[File: file-1.txt]\nb\n[End of file]",
    ]);
  } finally {
    read.mockRestore();
  }
});

/** OpenAI-compatible routes send an assistant message without text or tool
 * calls as content null; strict upstreams reject the request. */
function assistantsWithoutContent(
  messages: Awaited<ReturnType<typeof toAiSdkMessages>>,
): number {
  return messages.filter(
    (m) =>
      m.role === "assistant" &&
      Array.isArray(m.content) &&
      !m.content.some((p) => p.type === "text" || p.type === "tool-call"),
  ).length;
}

describe("toAiSdkMessages assistant messages always carry content", () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const convert = (
    messages: ChatMessage[],
  ): ReturnType<typeof toAiSdkMessages> =>
    toAiSdkMessages(
      messages,
      logger,
      "UTC",
      DefaultFolderId.PRIVATE,
      undefined,
      false,
      rootlessToolExecutionContext(),
    );

  it("drops a turn that stopped after reasoning, with its context line", async () => {
    const result = await convert([
      chatMessage(ChatMessageRole.USER, "first"),
      chatMessage(
        ChatMessageRole.ASSISTANT,
        "<think>planning</think>",
        "seq-a",
      ),
      chatMessage(ChatMessageRole.USER, "second"),
    ]);
    expect(assistantsWithoutContent(result)).toBe(0);
    expect(result.filter((m) => m.role === "assistant")).toHaveLength(0);
    expect(result.map((m) => m.role)).toEqual([
      "system",
      "user",
      "system",
      "user",
    ]);
  });

  it("drops an empty error turn instead of sending an empty message (prod 12-19 eqEh4C17)", async () => {
    const result = await convert([
      chatMessage(ChatMessageRole.USER, "first"),
      chatMessage(ChatMessageRole.ERROR, ""),
      chatMessage(ChatMessageRole.USER, "second"),
    ]);
    expect(
      result.filter(
        (m) =>
          (m.role === "user" || m.role === "assistant") &&
          m.content.length === 0,
      ),
    ).toHaveLength(0);
    expect(result.filter((m) => m.role === "assistant")).toHaveLength(0);
  });

  it("merges a step's tool calls into its reasoning-only assistant message", async () => {
    const result = await convert([
      chatMessage(ChatMessageRole.USER, "look it up"),
      chatMessage(
        ChatMessageRole.ASSISTANT,
        "<think>need a tool</think>",
        "seq-b",
      ),
      toolMessage(call("lookup_1", { toolName: "a" })),
      chatMessage(ChatMessageRole.ASSISTANT, "found it", "seq-b"),
    ]);
    expect(assistantsWithoutContent(result)).toBe(0);
    const assistants = result.filter((m) => m.role === "assistant");
    expect(assistants[0]).toEqual({
      role: "assistant",
      content: [
        { type: "reasoning", text: "need a tool" },
        expect.objectContaining({ type: "tool-call", toolCallId: "lookup_1" }),
      ],
    });
    expect(result.map((m) => m.role)).toEqual([
      "system",
      "user",
      "system",
      "assistant",
      "tool",
      "assistant",
    ]);
  });

  it("merges tool calls into an assistant message with reasoning and text", async () => {
    const result = await convert([
      chatMessage(ChatMessageRole.USER, "look it up"),
      chatMessage(
        ChatMessageRole.ASSISTANT,
        "<think>hm</think>Checking.",
        "seq-c",
      ),
      toolMessage(call("lookup_2", { toolName: "a" })),
    ]);
    const assistants = result.filter((m) => m.role === "assistant");
    expect(assistants).toHaveLength(1);
    expect(assistants[0]?.content).toEqual([
      { type: "reasoning", text: "hm" },
      { type: "text", text: "Checking." },
      expect.objectContaining({ type: "tool-call", toolCallId: "lookup_2" }),
    ]);
  });

  it("replays delimiter-like reasoning as a typed part with its signature", async () => {
    const reasoning = "Check </think> and &lt; in the example.";
    const message = chatMessage(
      ChatMessageRole.ASSISTANT,
      `<think>${encodeReasoningDelta(reasoning)}</think>Finished.`,
    );
    const result = await convert([
      chatMessage(ChatMessageRole.USER, "Check the example."),
      { ...message, metadata: { reasoningSignature: "synthetic-signature" } },
    ]);

    expect(result.find((part) => part.role === "assistant")?.content).toEqual([
      {
        type: "reasoning",
        text: reasoning,
        providerOptions: { anthropic: { signature: "synthetic-signature" } },
      },
      { type: "text", text: "Finished." },
    ]);
  });
});

describe("toAiSdkMessage oversized inline image compaction", () => {
  const logger = createEndpointLogger(false, defaultLocale);

  it("downscales inline image attachments larger than 1 MiB before sending to vision models", async () => {
    const { default: sharp } = await import("sharp");
    const width = 2600;
    const height = 2600;
    const rawRgb = Buffer.alloc(width * height * 3);
    for (let i = 0; i < rawRgb.length; i++) {
      rawRgb[i] = (i * 31 + (i >> 7)) & 0xff;
    }
    const bigPng = await sharp(rawRgb, {
      raw: { width, height, channels: 3 },
    })
      .png({ compressionLevel: 0 })
      .toBuffer();
    expect(bigPng.byteLength).toBeGreaterThan(1024 * 1024);

    const userMsg: ChatMessage = {
      ...chatMessage(ChatMessageRole.USER, "describe this photo"),
      metadata: {
        attachments: [
          {
            id: "att-big-1",
            url: "",
            filename: "photo.png",
            mimeType: "image/png",
            size: bigPng.byteLength,
            data: bigPng.toString("base64"),
          },
        ],
      },
    };

    const converted = await toAiSdkMessage(userMsg, logger);
    const single = Array.isArray(converted) ? converted[0] : converted;

    expect(single?.role).toBe("user");
    expect(Array.isArray(single?.content)).toBe(true);
    const imagePart = Array.isArray(single?.content)
      ? single.content.find((part) => part.type === "image")
      : undefined;
    expect(imagePart?.type).toBe("image");
    const dataUri =
      imagePart &&
      imagePart.type === "image" &&
      typeof imagePart.image === "string"
        ? imagePart.image
        : "";
    expect(dataUri.startsWith("data:image/jpeg;base64,")).toBe(true);
    expect(dataUri.length).toBeLessThan(bigPng.toString("base64").length / 2);
  });
});

it.each(["image/jpeg", "application/x-unknown"])(
  "tells the model that a file named like a picture is none (%s)",
  async (mimeType) => {
    const bytes = Buffer.from([0x4d, 0x5a, 0x90, 0, 3, 0, 0, 0, 4, 0, 0, 0]);
    const converted = await toAiSdkMessage(
      {
        ...chatMessage(ChatMessageRole.USER, "what is on it?"),
        metadata: {
          attachments: [
            {
              id: "att-named-1",
              url: "",
              filename: "photo.jpg",
              mimeType,
              size: bytes.byteLength,
              data: bytes.toString("base64"),
            },
          ],
        },
      },
      createEndpointLogger(false, defaultLocale),
    );
    const content = JSON.stringify(converted);
    expect(content).toContain("[File: photo.jpg — it");
    expect(content).not.toContain('"type":"image"');
  },
);

it("gives a tool model a short reference to an inline image", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const toolModel = chatModelOptionsPool.find(
    (option) => option.supportsTools && option.inputs.includes("image"),
  );
  if (!toolModel) {
    expect.unreachable("no tool-calling vision route in the catalog");
    return;
  }
  const userMsg: ChatMessage = {
    ...chatMessage(ChatMessageRole.USER, "make the sky purple"),
    metadata: {
      attachments: [
        {
          id: "att-inline-1",
          url: "",
          filename: "sky.png",
          mimeType: "image/png",
          size: 68,
          data: "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
        },
      ],
    },
  };
  const names = new ChatMediaNames(
    { isPublic: true, leadId: crypto.randomUUID(), roles: [UserPermissionRole.PUBLIC] },
    defaultLocale,
    logger,
    true,
  );
  const converted = await toAiSdkMessage(
    userMsg, logger, toolModel, true, undefined, undefined, undefined,
    defaultLocale, "inline", { mediaNames: names },
  );
  const single = Array.isArray(converted) ? converted[0] : converted;
  const texts = Array.isArray(single?.content)
    ? single.content.flatMap((part) =>
        part.type === "text" ? [part.text] : [],
      )
    : [];
  const file = names.files()[0];
  expect(file?.name).toMatch(/^[a-z]+-[a-z]+-[0-9a-f]{24}\.png$/);
  expect(texts.join("\n")).toContain(`[Attachment 1 of 1, image: ${file?.name}, uploaded as "sky.png"]`);
  expect(file?.path).toStartWith("data:image/png;base64,");
});

it("names an authorized picture from copied history and excludes a denied one", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const toolModel = chatModelOptionsPool.find(
    (option) => option.supportsTools && option.inputs.includes("image"),
  );
  expect(toolModel).toBeDefined();
  const oldThread = crypto.randomUUID();
  const permitted = `${crypto.randomUUID()}.png`;
  const denied = `${crypto.randomUUID()}.png`;
  const png = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";
  const message: ChatMessage = {
    ...chatMessage(ChatMessageRole.USER, "Use the second one"),
    metadata: {
      attachments: [denied, permitted].map((filename) => ({
        id: filename,
        url: buildStorageFilePath(oldThread, filename),
        filename,
        mimeType: "image/png",
        size: 68,
        data: png,
      })),
    },
  };
  const names = new ChatMediaNames(
    { isPublic: true, leadId: crypto.randomUUID(), roles: [UserPermissionRole.PUBLIC] },
    defaultLocale,
    logger,
    true,
  );
  const lookup = spyOn(ChatFileRepository, "getFileSourceWithReason")
    .mockImplementation(async (ref) => ref.filename === permitted
      ? { source: { ...ref, contentType: "image/png" } }
      : { source: null, denialCode: "attachment-thread-access-denied" });
  try {
    const converted = await toAiSdkMessage(
      message, logger, toolModel, true, undefined, undefined, undefined,
      defaultLocale, "inline", { mediaNames: names },
    );
    expect(lookup.mock.calls.map(([ref]) => ref)).toEqual([
      { threadId: oldThread, filename: denied },
      { threadId: oldThread, filename: permitted },
    ]);
    const [image] = names.files();
    expect(names.files()).toHaveLength(1);
    expect(image?.path).toBe(buildStorageFilePath(oldThread, permitted));
    const text = JSON.stringify(converted);
    expect(text).toContain(`[File: ${denied} — the attachment is unavailable.`);
    expect(text).toContain(`[Attachment 2 of 2, image: ${image?.name}]`);
  } finally {
    lookup.mockRestore();
  }
});

it("names an unreadable file before the next readable file", async () => {
  const message: ChatMessage = {
    ...chatMessage(ChatMessageRole.USER, "Read these files"),
    metadata: {
      attachments: [
        { id: "missing", filename: "missing.txt", url: "", mimeType: "text/plain", size: 10 },
        { id: "readable", filename: "readable.txt", url: "", mimeType: "text/plain", size: 5, data: "aGVsbG8=" },
      ],
    },
  };
  const converted = await toAiSdkMessage(message, createEndpointLogger(false, defaultLocale));
  const text = JSON.stringify(converted);
  expect(text).toContain("[File: missing.txt — the file could not be loaded.");
  expect(text).toContain("Tell the user");
  expect(text).toContain("[File: readable.txt]");
  expect(text.indexOf("missing.txt")).toBeLessThan(text.indexOf("readable.txt"));
});

it("names a stored image by its path and pixel size, so a crop box can fit it", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const toolModel = chatModelOptionsPool.find(
    (option) => option.supportsTools && option.inputs.includes("image"),
  );
  if (!toolModel) {
    expect.unreachable("no tool-calling vision route in the catalog");
    return;
  }
  const original = chatMessage(ChatMessageRole.USER, "cut the left half out");
  const threadId = crypto.randomUUID();
  const path = buildStorageFilePath(threadId, `${crypto.randomUUID()}.png`);
  const converted = await toAiSdkMessage(
    {
      ...original,
      threadId,
      metadata: {
        attachments: [
          {
            id: "att-stored-1",
            url: path,
            filename: "sky.png",
            mimeType: "image/png",
            size: 68,
            data: "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
          },
        ],
      },
    },
    logger,
    toolModel,
  );
  const single = Array.isArray(converted) ? converted[0] : converted;
  const texts = Array.isArray(single?.content)
    ? single.content.flatMap((part) =>
        part.type === "text" ? [part.text] : [],
      )
    : [];
  expect(texts.join("\n")).toContain(
    `[Attached image fileUrl: ${path}] 1x1 px.`,
  );
});

/** Four seconds of silence. */
function silentWav(): Buffer {
  const sampleRate = 8_000;
  const audioBytes = sampleRate * 2 * 4;
  const wav = Buffer.alloc(44 + audioBytes);
  wav.write("RIFF", 0);
  wav.writeUInt32LE(wav.length - 8, 4);
  wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(sampleRate, 24);
  wav.writeUInt32LE(sampleRate * 2, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(audioBytes, 40);
  return wav;
}

it("hands a recording over the upload limit to the bridge as a small copy", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const deaf = chatModelOptionsPool.find(
    (option) => !option.inputs.includes("audio"),
  );
  if (!deaf) {
    return expect.unreachable("every route in the catalog hears audio");
  }
  const { getStorageAdapter } = await import("../../../chat/storage");
  const id = crypto.randomUUID();
  const file = {
    filename: `${id}.wav`,
    mimeType: "audio/wav",
    size: MAX_UPLOAD_BYTES + 1,
  };
  const read = spyOn(getStorageAdapter(), "readFileBytes").mockResolvedValue({
    bytes: silentWav(),
    metadata: {
      ...file,
      id,
      originalFilename: "lecture.wav",
      uploadedAt: new Date(),
      threadId,
    },
  });
  try {
    const converted = await toAiSdkMessage(
      {
        ...chatMessage(ChatMessageRole.USER, "Write this down"),
        metadata: {
          attachments: [
            {
              ...file,
              id,
              url: buildStorageFilePath(threadId, file.filename),
              filename: "lecture.wav",
              audioMode: AudioAttachmentMode.WORDS,
            },
          ],
        },
      },
      logger,
      deaf,
    );
    const message = Array.isArray(converted) ? converted[0] : converted;
    const part = Array.isArray(message?.content)
      ? message.content.find((entry) => entry.type === "file")
      : undefined;
    expect(part).toMatchObject({ mediaType: "audio/mpeg" });
    expect(part && audioModeOfPart(part)).toBe(AudioAttachmentMode.WORDS);
  } finally {
    read.mockRestore();
  }
});

it("gives a tool-calling model the path and measured length of an audio clip", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const model = chatModelOptionsPool.find((option) => option.supportsTools);
  if (!model) {
    return expect.unreachable("no tool-calling route in the catalog");
  }
  const wav = silentWav();
  const original = chatMessage(ChatMessageRole.USER, "Use this sample");
  const path = buildStorageFilePath(original.threadId, `${crypto.randomUUID()}.wav`);
  const converted = await toAiSdkMessage(
    {
      ...original,
      metadata: {
        attachments: [{
          id: "audio-sample",
          url: path,
          filename: "sample.wav",
          mimeType: "audio/wav",
          size: wav.length,
          data: wav.toString("base64"),
        }],
      },
    },
    logger,
    model,
  );

  const message = Array.isArray(converted) ? converted[0] : converted;
  const label = Array.isArray(message?.content)
    ? message.content.find((part) => part.type === "text" && part.text.includes(path))
    : undefined;
  expect(label).toMatchObject({
    type: "text",
    text: expect.stringContaining("Duration: 4.000 seconds."),
  });
});

it("preserves the message text and gives the model a localized marker for a removed image", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const original = toolMessage(call("test", {}));
  const result = await toAiSdkMessages(
    [
      {
        ...original,
        role: ChatMessageRole.USER,
        content: "Preserved message",
        metadata: applyAttachmentRemovals(
          {
            attachments: [
              {
                id: "removed",
                url: "https://example.invalid/synthetic.png",
                filename: "synthetic.png",
                mimeType: "image/png",
                size: 1,
              },
            ],
          },
          [
            {
              id: "removed",
              kind: "image",
              removedBy: "moderator",
              removedAt: "2026-01-15T10:00:00.000Z",
              reason: AttachmentRemovalReason.PRIVACY,
            },
          ],
        ),
      },
    ],
    logger,
    "UTC",
    DefaultFolderId.PUBLIC,
    undefined,
    false,
    rootlessToolExecutionContext(),
    "de-DE",
  );
  expect(result).toContainEqual({
    role: "user",
    content: [
      {
        type: "text",
        text: "Preserved message\n\n[bild vom moderationsteam entfernt: Privatsphäre]",
      },
    ],
  });
});

it("names the exact path of an image the model generated in an earlier reply (prod nQggUZqh)", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const toolModel = chatModelOptionsPool.find(
    (option) => option.supportsTools && option.inputs.includes("image"),
  );
  if (!toolModel) {
    expect.unreachable("no tool-calling vision route in the catalog");
    return;
  }
  const { getStorageAdapter } = await import("../../../chat/storage");
  const generatedThread = crypto.randomUUID();
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
    "base64",
  );
  const uploaded = await getStorageAdapter().uploadFile(png, {
    filename: "generated.png",
    mimeType: "image/png",
    threadId: generatedThread,
  });
  try {
    const assistantMsg: ChatMessage = {
      ...chatMessage(ChatMessageRole.ASSISTANT, "Here it is."),
      threadId: generatedThread,
      metadata: {
        generatedMedia: {
          type: "image",
          url: uploaded.url,
          prompt: "a red square",
          modelId: "fixture",
          mimeType: "image/png",
          creditCost: 0,
        },
      },
    };
    const converted = await toAiSdkMessage(assistantMsg, logger, toolModel);
    const single = Array.isArray(converted) ? converted[0] : converted;
    const texts = Array.isArray(single?.content)
      ? single.content.flatMap((part) =>
          part.type === "text" ? [part.text] : [],
        )
      : [];
    const path = buildStorageFilePath(
      generatedThread,
      uploaded.url.slice(uploaded.url.lastIndexOf("/") + 1),
    );
    expect(texts.join("\n")).toContain(`[Generated image fileUrl: ${path}]`);
  } finally {
    await getStorageAdapter().deleteFile(uploaded.fileId, generatedThread);
  }
});

it("counts stored media for a token estimate without reading it", async () => {
  const urlUtils = await import("../../../chat/storage/url-utils");
  const storageUrl = await import("../../../chat/storage/storage-url");
  const readSpy = spyOn(urlUtils, "fetchStorageFileAsBase64");
  const compactVideo = await import("../../../media/describe-video/compact-video");
  const encodeSpy = spyOn(compactVideo, "compactVideoForVision");
  const logger = createEndpointLogger(false, defaultLocale);
  const userMsg: ChatMessage = {
    ...chatMessage(ChatMessageRole.USER, "compare these"),
    metadata: {
      attachments: [
        {
          id: "att-stored-1",
          url: storageUrl.buildStorageFilePath(threadId, "att-stored-1.png"),
          filename: "a.png",
          mimeType: "image/png",
          size: 900_000,
        },
        {
          id: "att-stored-2",
          url: storageUrl.buildStorageFilePath(threadId, "att-stored-2.mp3"),
          filename: "b.mp3",
          mimeType: "audio/mpeg",
          size: 400_000,
        },
        {
          // Incognito threads carry the bytes in the message.
          id: "att-inline-3",
          url: "",
          filename: "c.mp4",
          mimeType: "video/mp4",
          size: 9_000_000,
          data: "AAAA",
        },
      ],
    },
  };
  const messages = await toAiSdkMessages(
    [userMsg],
    logger,
    "UTC",
    DefaultFolderId.PRIVATE,
    undefined,
    undefined,
    rootlessToolExecutionContext(),
    defaultLocale,
    "estimate",
  );
  expect(readSpy).not.toHaveBeenCalled();
  expect(encodeSpy).not.toHaveBeenCalled();
  encodeSpy.mockRestore();
  readSpy.mockRestore();
  const user = messages.find((message) => message.role === "user");
  const partTypes = Array.isArray(user?.content)
    ? user.content.map((part) => part.type)
    : [];
  expect(partTypes).toContain("image");
  expect(partTypes).toContain("file");
  expect(estimateModelMessageTokens(messages)).toBeGreaterThanOrEqual(700);
});

describe("large videos of one message (prod 2026-12-26 twyVzrdw4PRSv6QQ)", () => {
  const video = (id: string, fill: string): string =>
    Buffer.alloc(1_500_000, `${id}${fill}`).toString("base64");
  const withVideos = (): ChatMessage => ({
    ...chatMessage(ChatMessageRole.USER, "compare these"),
    metadata: {
      attachments: ["one", "two"].map((id) => ({
        id,
        url: "",
        filename: `${id}.mp4`,
        mimeType: "video/mp4",
        size: 1_500_000,
        data: video(id, "x"),
      })),
    },
  });
  const modelWith = (takesVideo: boolean): ChatModelOption | undefined =>
    chatModelOptionsPool.find(
      (option) => option.inputs?.includes("video") === takesVideo,
    );

  it("encodes them side by side, keeps their order and stops with the turn", async () => {
    const compactVideo = await import("../../../media/describe-video/compact-video");
    const bothStarted = Promise.withResolvers<void>();
    const signals: Array<AbortSignal | undefined> = [];
    const encodeSpy = spyOn(
      compactVideo,
      "compactVideoForVision",
    ).mockImplementation(async (bytes, _mimeType, _logger, signal) => {
      signals.push(signal);
      if (signals.length === 2) {
        bothStarted.resolve();
      }
      // One after the other would wait here for ever.
      await bothStarted.promise;
      return {
        bytes: bytes.subarray(0, 3),
        mimeType: "video/mp4",
        compacted: true,
        transcodeMs: 40,
        workspaceWaitMs: 10,
      };
    });
    const context = rootlessToolExecutionContext();
    const prepared: MediaPreparation[] = [];
    const messages = await toAiSdkMessages(
      [withVideos()],
      createEndpointLogger(false, defaultLocale),
      "UTC",
      DefaultFolderId.PRIVATE,
      modelWith(true),
      undefined,
      context,
      defaultLocale,
      "inline",
      (preparation) => prepared.push(preparation),
    );
    encodeSpy.mockRestore();
    const user = messages.find((message) => message.role === "user");
    const files = Array.isArray(user?.content)
      ? user.content.flatMap((part) =>
          part.type === "file" ? [part.data] : [],
        )
      : [];
    expect(files).toEqual([
      Buffer.from("one").toString("base64"),
      Buffer.from("two").toString("base64"),
    ]);
    expect(signals).toEqual([context.abortSignal, context.abortSignal]);
    expect(prepared).toEqual(
      ["one", "two"].map(() => ({
        kind: "video",
        inputBytes: 1_500_000,
        outputBytes: 3,
        encodeMs: 40,
        encoderWaitMs: 10,
      })),
    );
  });

  it("six videos and a second user's one stay within the server's encoder limit", async () => {
    const ffmpeg = await import("../../../media/shared/ffmpeg");
    const logger = createEndpointLogger(false, defaultLocale);
    const clip = await ffmpeg.withFfmpegWorkspace(logger, async (workspace) => {
      const target = workspace.file("clip.mp4");
      const run = await workspace.ffmpeg([
        "-f",
        "lavfi",
        "-i",
        "testsrc=size=64x64:rate=5",
        "-t",
        "1",
        target,
      ]);
      expect(run.ok).toBe(true);
      return workspace.readOutput("clip.mp4");
    });
    const firstSignal = new AbortController().signal;
    const secondSignal = new AbortController().signal;
    const turn = (
      videos: number,
      owner: string,
      signal: AbortSignal,
    ): ReturnType<typeof toAiSdkMessages> =>
      toAiSdkMessages(
        [
          {
            ...chatMessage(ChatMessageRole.USER, "watch"),
            metadata: {
              attachments: Array.from({ length: videos }, (_, i) => ({
                id: `${owner}${String(i)}`,
                url: "",
                filename: `${owner}${String(i)}.mov`,
                // Not a web format: always encoded.
                mimeType: "video/quicktime",
                size: clip.byteLength,
                // Trailing bytes make each file its own content.
                data: Buffer.concat([
                  clip,
                  Buffer.from(`${owner}${String(i)}`),
                ]).toString("base64"),
              })),
            },
          },
        ],
        logger,
        "UTC",
        DefaultFolderId.PRIVATE,
        // No model: a route's own video cap would bridge most of the six.
        undefined,
        undefined,
        {
          ...rootlessToolExecutionContext(),
          abortSignal: signal,
        },
      );

    let running = 0;
    let peak = 0;
    const started: Array<AbortSignal | undefined> = [];
    const firstTurnQueued = Promise.withResolvers<void>();
    const secondTurnQueued = Promise.withResolvers<void>();
    const nextSlotTaken = Promise.withResolvers<void>();
    const original = ffmpeg.withFfmpegWorkspace;
    let firstTurnRequests = 0;
    const gateSpy = spyOn(ffmpeg, "withFfmpegWorkspace").mockImplementation(
      function <T>(
        jobLogger: Parameters<typeof original>[0],
        job: (workspace: FfmpegWorkspace) => Promise<T>,
        cancellation?: { signal: AbortSignal | undefined; cancelled: () => T },
      ): Promise<T> {
        const encoded = original(
          jobLogger,
          async (workspace) => {
            running++;
            peak = Math.max(peak, running);
            const admission = started.push(cancellation?.signal);
            if (admission === ffmpeg.FFMPEG_MAX_PARALLEL + 1) {
              nextSlotTaken.resolve();
            }
            try {
              await secondTurnQueued.promise;
              const result = await job(workspace);
              // Keep one initial slot occupied until the first handoff is observable.
              if (admission === ffmpeg.FFMPEG_MAX_PARALLEL) {
                await nextSlotTaken.promise;
              }
              return result;
            } finally {
              running--;
            }
          },
          cancellation,
        );
        // Any probe can complete next, so identify the second turn by its signal.
        if (cancellation?.signal === secondSignal) {
          secondTurnQueued.resolve();
        } else if (cancellation?.signal === firstSignal) {
          firstTurnRequests++;
          if (firstTurnRequests === ffmpeg.FFMPEG_MAX_PARALLEL + 1) {
            firstTurnQueued.resolve();
          }
        }
        return encoded;
      },
    );
    try {
      const first = turn(6, "a", firstSignal);
      await firstTurnQueued.promise;
      const second = turn(1, "b", secondSignal);
      await Promise.all([first, second]);
    } finally {
      gateSpy.mockRestore();
    }
    expect(peak).toBe(ffmpeg.FFMPEG_MAX_PARALLEL);
    expect(started).toHaveLength(7);
    expect(started.filter((signal) => signal === firstSignal)).toHaveLength(6);
    expect(started.indexOf(secondSignal)).toBe(ffmpeg.FFMPEG_MAX_PARALLEL);
  });

  it("leaves a video the model cannot watch to the bridge", async () => {
    const compactVideo = await import("../../../media/describe-video/compact-video");
    const encodeSpy = spyOn(compactVideo, "compactVideoForVision");
    const messages = await toAiSdkMessages(
      [withVideos()],
      createEndpointLogger(false, defaultLocale),
      "UTC",
      DefaultFolderId.PRIVATE,
      modelWith(false),
      undefined,
      rootlessToolExecutionContext(),
    );
    expect(encodeSpy).not.toHaveBeenCalled();
    encodeSpy.mockRestore();
    const user = messages.find((message) => message.role === "user");
    const files = Array.isArray(user?.content)
      ? user.content.flatMap((part) =>
          part.type === "file" ? [part.data] : [],
        )
      : [];
    expect(files).toEqual([video("one", "x"), video("two", "x")]);
  });
});

describe("toAiSdkMessages Gemini thought signatures", () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const signed = {
    ...call("sig-call", { toolName: "a" }),
    thoughtSignature: "stored-signature",
  };
  const replayed = async (
    providerModel: string,
  ): Promise<string | undefined> => {
    const model = chatModelOptionsPool.find(
      (option) => option.providerModel === providerModel,
    );
    expect(model).toBeDefined();
    const messages = await toAiSdkMessages(
      [toolMessage(signed)],
      logger,
      "UTC",
      DefaultFolderId.PRIVATE,
      model,
      false,
      rootlessToolExecutionContext(),
    );
    for (const message of messages) {
      if (message.role === "assistant" && Array.isArray(message.content)) {
        for (const part of message.content) {
          if (part.type === "tool-call") {
            const value =
              part.providerOptions?.["google"]?.["thoughtSignature"];
            return typeof value === "string" ? value : undefined;
          }
        }
      }
    }
    return undefined;
  };

  it("replays the stored signature to a Gemini route (prod 12-19 BBdVoQ)", async () => {
    expect(await replayed("google/gemini-4-neon")).toBe("stored-signature");
  });

  it("never sends Google's field to other models", async () => {
    const other = chatModelOptionsPool.find(
      (option) =>
        !option.providerModel.includes("gemini") && option.supportsTools,
    );
    expect(other).toBeDefined();
    expect(await replayed(other?.providerModel ?? "")).toBeUndefined();
  });
});

describe("thinking of earlier turns", () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const said = (role: ChatMessage["role"], content: string): ChatMessage => ({
    ...toolMessage(call("unused", {})),
    role,
    content,
    metadata: null,
  });
  const thinking = async (modelId: ChatModelId): Promise<string[]> => {
    const messages = await toAiSdkMessages(
      [
        said(ChatMessageRole.USER, "First question"),
        said(
          ChatMessageRole.ASSISTANT,
          "<think>old thought</think>First answer",
        ),
        said(ChatMessageRole.USER, "Second question"),
        said(ChatMessageRole.ASSISTANT, "<think>new thought</think>Looking"),
        toolMessage(call("lookup", { toolName: "a" })),
      ],
      logger,
      "UTC",
      DefaultFolderId.PRIVATE,
      chatModelOptionsPool.find((option) => option.id === modelId),
      false,
      rootlessToolExecutionContext(),
    );
    expect(JSON.stringify(messages)).toContain("First answer");
    return messages.flatMap((message) =>
      message.role === "assistant" && typeof message.content !== "string"
        ? message.content.flatMap((part) =>
            part.type === "reasoning" ? [part.text] : [],
          )
        : [],
    );
  };

  it("leaves it out for GLM 5.3, whose card asks chat for clear_thinking", async () => {
    expect(await thinking(ChatModelId.GLM_5_3_UNCENSORED)).toEqual([
      "new thought",
    ]);
  });

  it("keeps it for Kimi K3, whose card requires the full history", async () => {
    expect(await thinking(ChatModelId.KIMI_K3)).toEqual([
      "old thought",
      "new thought",
    ]);
  });
});
