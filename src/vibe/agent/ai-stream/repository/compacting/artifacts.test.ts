import type { ModelMessage } from "ai";
import { expect, it, spyOn } from "bun:test";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ChatMessageRole } from "../../../chat/enum";
import { getStorageAdapter } from "../../../chat/storage";
import { buildStorageFilePath } from "../../../chat/storage/storage-url";
import { ChatModelId } from "../../models";
import type { CompactingDoneParams } from "../messages/db-writer/compacting";
import {
  boundCompactingCode,
  compactedCodeBlocks,
  compactedPrompt,
  compactedStoredCodeBlocks,
  publishCompactedCode,
} from "./artifacts";
import { MID_STREAM_SUMMARY_PREFIX } from "./mid-stream-partition";

const exact = "  ````ts\r\n\tconst x = '<think>literal</think>';  \r\n```\r\n  ````";
const huge = `~~~py\n${"print('中')\n".repeat(4_000)}~~~`;
const logger = createEndpointLogger(false, "en-US");
const user = {
  isPublic: true,
  leadId: "00000000-0000-4000-8000-000000000001",
  roles: [UserPermissionRole.PUBLIC],
} satisfies CompactingDoneParams["user"];

function summary(): CompactingDoneParams {
  return {
    messageId: crypto.randomUUID(),
    threadId: crypto.randomUUID(),
    content: "The user is working on an example.",
    inputTokens: 0,
    outputTokens: 0,
    totalTokens: 0,
    uncachedInputTokens: 0,
    model: ChatModelId.META_MUSE_EMBER_1_1,
    messagesToCompact: [],
    user,
    creditCost: 0,
  };
}

it("preserves complete source slices while bounding the summarizer's code input", () => {
  const prior: ModelMessage = { role: "system", content: `${MID_STREAM_SUMMARY_PREFIX}${exact}` };
  const history: ModelMessage[] = [
    prior,
    {
      role: "assistant",
      content: [
        { type: "reasoning", text: "~~~\nprivate reasoning\n~~~" },
        { type: "text", text: `Before\n${huge}\nAfter` },
      ],
    },
    { role: "user", content: "Summarize this history." },
  ];
  const blocks = compactedCodeBlocks(history);
  expect(blocks).toEqual([exact, huge]);
  const bounded = JSON.stringify(boundCompactingCode(history, blocks));
  expect(bounded).toContain("Before");
  expect(bounded).toContain("Source code block");
  expect(bounded).toContain("After");
  expect(bounded).not.toContain("print");
  expect(Buffer.byteLength(bounded)).toBeLessThan(1_000);
});

it("keeps literal tags in stored code and skips code from reasoning", () => {
  expect(compactedStoredCodeBlocks([{
    role: ChatMessageRole.ASSISTANT,
    content: `<think>\n~~~\nprivate reasoning\n~~~\n</think>\n\n${exact}`,
  }])).toEqual([exact]);
});

it("stores exact bytes under the summary's scoped file path and keeps the original upload", async () => {
  const done = summary();
  const uploadPath = buildStorageFilePath(done.threadId, `${crypto.randomUUID()}.pdf`);
  done.compactedAttachments = [{
    id: crypto.randomUUID(),
    url: uploadPath,
    filename: "plan.pdf",
    size: 12,
    mimeType: "application/pdf",
  }];
  const upload = spyOn(getStorageAdapter(), "uploadFile").mockImplementation(async (file, metadata) => {
    expect(Buffer.isBuffer(file) && file.equals(Buffer.from(`${exact}\n\n${huge}`))).toBe(true);
    expect(metadata.leadId).toBe(user.leadId);
    expect(metadata.messageId).toBe(done.messageId);
    const filename = `${done.messageId}.md`;
    const url = buildStorageFilePath(done.threadId, filename);
    return {
      fileId: done.messageId,
      url,
      metadata: {
        id: done.messageId,
        filename,
        originalFilename: metadata.filename,
        threadId: done.threadId,
        size: Buffer.byteLength(`${exact}\n\n${huge}`),
        mimeType: metadata.mimeType,
        uploadedAt: new Date(),
      },
    };
  });
  try {
    const published = await publishCompactedCode(done, [exact, huge], false, user, logger);
    expect(upload).toHaveBeenCalledTimes(1);
    expect(published.content).toBe(done.content);
    const prompt = compactedPrompt(published);
    expect(prompt).toContain(uploadPath);
    expect(prompt).toContain(buildStorageFilePath(done.threadId, `${done.messageId}.md`));
    expect(prompt).not.toContain("print");
  } finally {
    upload.mockRestore();
  }
});

it("keeps complete small blocks in incognito without uploading its code", async () => {
  const upload = spyOn(getStorageAdapter(), "uploadFile");
  try {
    const published = await publishCompactedCode(summary(), [exact, huge], true, user, logger);
    expect(upload).not.toHaveBeenCalled();
    expect(published.content).toContain(exact);
    expect(compactedPrompt(published, [exact, huge])).toContain("original conversation");
    expect(published.content).not.toContain("print");
  } finally {
    upload.mockRestore();
  }
});
