/**
 * Public attachment removal beyond what the browser suite drives: AI-generated
 * images, an upload another message reuses, placeholder text for agents and
 * CLI, and the boundaries (Private threads, unknown attachments).
 *
 * Real DB and storage; every row and file created here is removed afterwards.
 */
import { expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { chatMessages, type MessageMetadata } from "../../../../../db";
import { ChatMessageRole } from "../../../../../enum";
import { getStorageAdapter } from "../../../../../storage";
import {
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
  promotePublicChatTestAdmin,
  seedFolder,
  seedMessage,
  seedPublicChatConsent,
  seedThread,
  seedThreadFile,
  TINY_PNG,
} from "../../../../../testing/e2e-seed";
import {
  applyAttachmentRemovals,
  AttachmentRemovalReason,
  GENERATED_IMAGE_ATTACHMENT_ID,
  messageAttachments,
  type RemovedAttachment,
  withAttachmentRemovalText,
} from "../../attachment-moderation";
import { scopedTranslation } from "../../i18n";
import messagesDefinitions from "../../definition";
import definitions from "./definition";

const rootFolderId = DefaultFolderId.PUBLIC;
const { t } = scopedTranslation.scopedT(defaultLocale);

function tombstone(id: string, kind: RemovedAttachment["kind"]): RemovedAttachment {
  return {
    id,
    kind,
    removedAt: new Date().toISOString(),
    removedBy: "admin",
    reason: AttachmentRemovalReason.COPYRIGHT,
  };
}

it("removes every trace of an attachment from message metadata and describes the gap", () => {
  const metadata: MessageMetadata = {
    attachments: [
      { id: "kept", url: "https://example.invalid/kept.pdf", filename: "kept.pdf", mimeType: "application/pdf", size: 1 },
      { id: "photo", url: "https://example.invalid/photo.png", filename: "photo.png", mimeType: "image/png", size: 1 },
    ],
    compactedAttachments: [
      { id: "photo", url: "https://example.invalid/photo.png", filename: "photo.png", mimeType: "image/png", size: 1 },
    ],
    generatedMedia: {
      type: "image",
      url: "https://example.invalid/generated.png",
      prompt: "A mountain",
      modelId: "test-model",
      creditCost: 1,
    },
  };
  expect(messageAttachments(metadata).map(({ id, kind }) => ({ id, kind }))).toEqual([
    { id: "kept", kind: "attachment" },
    { id: "photo", kind: "image" },
    { id: GENERATED_IMAGE_ATTACHMENT_ID, kind: "image" },
  ]);

  const once = applyAttachmentRemovals(metadata, [
    tombstone("photo", "image"),
    tombstone(GENERATED_IMAGE_ATTACHMENT_ID, "image"),
  ]);
  expect(once.attachments?.map(({ id }) => id)).toEqual(["kept"]);
  expect(once.compactedAttachments).toEqual([]);
  expect(once.generatedMedia).toBeUndefined();
  expect(messageAttachments(once).map(({ id }) => id)).toEqual(["kept"]);

  // A retry replaces the tombstone instead of stacking a second placeholder.
  const twice = applyAttachmentRemovals(once, [tombstone("photo", "image")]);
  expect(twice.removedAttachments?.map(({ id }) => id)).toEqual([GENERATED_IMAGE_ATTACHMENT_ID, "photo"]);
  // The input is never mutated: the emitter and the DB write share it.
  expect(metadata.attachments).toHaveLength(2);
  expect(metadata.generatedMedia).toBeDefined();

  const text = withAttachmentRemovalText("Look at this", twice, defaultLocale);
  expect(text).toBe([
    "Look at this",
    `[${t("attachmentModeration.imageRemoved").toLocaleLowerCase()}: ${t(AttachmentRemovalReason.COPYRIGHT)}]`,
    `[${t("attachmentModeration.imageRemoved").toLocaleLowerCase()}: ${t(AttachmentRemovalReason.COPYRIGHT)}]`,
  ].join("\n\n"));
  expect(withAttachmentRemovalText(null, { removedAttachments: [tombstone("doc", "attachment")] }, defaultLocale))
    .toBe(`[${t("attachmentModeration.attachmentRemoved").toLocaleLowerCase()}: ${t(AttachmentRemovalReason.COPYRIGHT)}]`);
  expect(withAttachmentRemovalText("Untouched", {}, defaultLocale)).toBe("Untouched");
});

it("removes generated images and shared uploads everywhere and leaves Private threads alone", async () => {
  const stamp = `remove-attachment-${crypto.randomUUID()}`;
  const accounts: E2EAccount[] = [];
  const cleanups: (() => Promise<void>)[] = [];
  try {
    for (const name of ["owner", "reader", "admin"]) {
      const account = await createE2EUser(`${stamp}-${name}@example.invalid`);
      accounts.push(account);
      await seedPublicChatConsent(account);
    }
    const [owner, reader, adminAccount] = accounts;
    if (!owner || !reader || !adminAccount) {
      return;
    }
    const admin = await promotePublicChatTestAdmin(adminAccount);
    const folderId = await seedFolder(owner, rootFolderId, `${stamp} category`);
    const threadId = await seedThread(owner, { rootFolderId, folderId, title: stamp, published: true });
    const remove = (
      messageId: string,
      data: { attachmentId?: string; reason: typeof AttachmentRemovalReason.PRIVACY },
      user = admin,
      thread = threadId,
    ): ReturnType<typeof sendTestRequest<typeof definitions.POST>> =>
      sendTestRequest({
        endpoint: definitions.POST,
        toolExecutionContext: undefined,
        user,
        urlPathParams: { threadId: thread, messageId },
        data,
      });
    const reason = AttachmentRemovalReason.PRIVACY;

    // An AI-generated image lives on generatedMedia, not in attachments.
    const prompt = await seedMessage(owner, threadId, "Draw a lake");
    const generated = await seedMessage(owner, threadId, "Here is your lake", {
      parentId: prompt,
      role: ChatMessageRole.ASSISTANT,
    });
    await db.update(chatMessages).set({
      metadata: {
        generatedMedia: {
          type: "image",
          url: "https://example.invalid/generated-lake.png",
          prompt: "A lake",
          modelId: "test-model",
          creditCost: 1,
        },
      },
    }).where(eq(chatMessages.id, generated));

    const unknown = await remove(generated, { attachmentId: crypto.randomUUID(), reason });
    expect(unknown).toMatchObject({ success: false, errorType: ErrorResponseTypes.NOT_FOUND });
    const removedGenerated = await remove(generated, { reason });
    expect(removedGenerated.success, JSON.stringify(removedGenerated)).toBe(true);
    if (removedGenerated.success) {
      expect(removedGenerated.data.removedAttachments).toMatchObject([
        { id: GENERATED_IMAGE_ATTACHMENT_ID, kind: "image", reason, removedBy: "admin" },
      ]);
      expect(removedGenerated.data.summary).toContain(t("attachmentModeration.imageRemoved").toLocaleLowerCase());
    }

    // One stored upload reused by a later message: removing it from the
    // original must not leave a working copy on the reply.
    const file = await seedThreadFile(owner, threadId, { name: "shared.png", mimeType: "image/png", bytes: TINY_PNG });
    cleanups.push(file.remove);
    const original = await seedMessage(owner, threadId, "My photo", { parentId: generated, attachment: file });
    const reuse = await seedMessage(reader, threadId, "Quoting that photo", { parentId: original, attachment: file });
    const removedShared = await remove(original, { attachmentId: file.fileId, reason });
    expect(removedShared.success, JSON.stringify(removedShared)).toBe(true);
    expect(await getStorageAdapter().getFileStat(threadId, file.filename)).toBeFalsy();

    const readerView = await sendTestRequest({
      endpoint: messagesDefinitions.GET,
      toolExecutionContext: undefined,
      user: reader.user,
      urlPathParams: { threadId },
      data: { rootFolderId },
    });
    expect(readerView.success, JSON.stringify(readerView)).toBe(true);
    if (readerView.success) {
      const byId = new Map(readerView.data.messages.map((message) => [message.id, message]));
      expect(byId.get(generated)?.metadata?.generatedMedia).toBeUndefined();
      expect(byId.get(generated)?.metadata?.removedAttachments).toMatchObject([
        { id: GENERATED_IMAGE_ATTACHMENT_ID, reason },
      ]);
      for (const id of [original, reuse]) {
        const message = byId.get(id);
        expect(message?.metadata?.attachments ?? []).toEqual([]);
        expect(message?.metadata?.removedAttachments).toMatchObject([{ id: file.fileId, kind: "image", reason }]);
      }
      // The text survives: only the attachment is moderated.
      expect(byId.get(original)?.content).toBe("My photo");
      expect(byId.get(reuse)?.content).toBe("Quoting that photo");
      expect(JSON.stringify(readerView.data)).not.toContain(file.url);
    }

    // Removal is a Public moderation tool: an admin cannot strip a Private thread.
    const privateThread = await seedThread(owner, { rootFolderId: DefaultFolderId.PRIVATE, title: `${stamp} private` });
    const privateFile = await seedThreadFile(owner, privateThread, {
      name: "private.png", mimeType: "image/png", bytes: TINY_PNG,
    });
    cleanups.push(privateFile.remove);
    const privateMessage = await seedMessage(owner, privateThread, "Private photo", { attachment: privateFile });
    expect(await remove(privateMessage, { reason }, admin, privateThread)).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
    expect(await getStorageAdapter().getFileStat(privateThread, privateFile.filename)).toBeTruthy();
    // A regular reader cannot moderate Public messages either.
    expect(await remove(original, { reason }, reader.user)).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
  } finally {
    for (const cleanup of cleanups) {
      await cleanup().catch(() => undefined);
    }
    for (const account of accounts) {
      await deleteE2EUser(account);
    }
  }
}, 60_000);
