/**
 * T-96: a summary replaced the messages that carried the user's files. The
 * summary text cannot hold their content, so the model keeps each stored
 * file's path, carried through later summaries too.
 */
import { expect, it } from "bun:test";
import { createEndpointLogger } from "next-vibe/logger/server";

import type { ChatMessage } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import { buildStorageFilePath } from "../../../chat/storage/storage-url";
import { toAiSdkMessage } from "../context/convert";
import { compactedAttachmentPrompt, compactedAttachmentsOf, compactedIncognitoAttachmentRefs } from "./media-recovery";

const threadId = "00000000-0000-4000-8000-00000000c0de";
const logger = createEndpointLogger(false, "en-US");

function message(
  role: ChatMessageRole,
  metadata: ChatMessage["metadata"],
  content: string | null = null,
): ChatMessage {
  return {
    id: crypto.randomUUID(),
    threadId,
    role,
    content,
    parentId: null,
    sequenceId: null,
    authorId: null,
    authorName: null,
    isAI: role !== ChatMessageRole.USER,
    model: null,
    skill: null,
    errorType: null,
    errorMessage: null,
    errorCode: null,
    metadata,
    upvotes: 0,
    downvotes: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

const contract = {
  id: "file-1",
  url: buildStorageFilePath(threadId, "contract.pdf"),
  filename: "contract.pdf",
  mimeType: "application/pdf",
  size: 120_000,
};
const photo = {
  id: "file-2",
  url: buildStorageFilePath(threadId, "photo.jpg"),
  filename: "photo.jpg",
  mimeType: "image/jpeg",
  size: 900_000,
};

it("collects stored uploads and files an earlier summary carried forward", () => {
  const files = compactedAttachmentsOf([
    message(ChatMessageRole.ASSISTANT, {
      isCompacting: true,
      compactedAttachments: [contract],
    }),
    message(ChatMessageRole.USER, {
      attachments: [
        photo,
        // Incognito / failed upload: no stored file to point at.
        { ...photo, id: "", url: "", filename: "local.png" },
        contract,
      ],
    }),
  ]);
  expect(files).toEqual([contract, photo]);
});

it("lists the summarized files' paths with the summary in the model context", async () => {
  const converted = await toAiSdkMessage(
    message(
      ChatMessageRole.ASSISTANT,
      { isCompacting: true, compactedAttachments: [contract, photo] },
      "- The user shared a contract and a photo.",
    ),
    logger,
  );
  const text = JSON.stringify(converted);
  expect(text).toContain("The user shared a contract");
  expect(text).toContain(`contract.pdf (application/pdf): ${contract.url}`);
  expect(text).toContain(`photo.jpg (image/jpeg): ${photo.url}`);
});

it("adds nothing to an ordinary assistant message", async () => {
  const converted = await toAiSdkMessage(
    message(ChatMessageRole.ASSISTANT, {}, "Plain answer."),
    logger,
  );
  expect(JSON.stringify(converted)).not.toContain("summarized messages");
});

it("keeps an incognito SDK attachment path through consecutive compactions", () => {
  const unrelated = buildStorageFilePath(crypto.randomUUID(), "unrelated.png");
  const refs = compactedIncognitoAttachmentRefs([
    {
      role: "user",
      content: [
        { type: "text", text: "Compare the photo." },
        { type: "text", text: `[Attached image fileUrl: ${photo.url}] Copy this exact path if you need to call an image tool.` },
        { type: "text", text: `[Attached image fileUrl: ${unrelated}]` },
      ],
    },
  ], threadId);
  expect(refs.map((file) => file.url)).toEqual([photo.url]);
  const next = compactedIncognitoAttachmentRefs([
    { role: "system", content: `Previous conversation summary:\n\n${compactedAttachmentPrompt(refs)}` },
  ], threadId);
  expect(next).toEqual(refs);
});
