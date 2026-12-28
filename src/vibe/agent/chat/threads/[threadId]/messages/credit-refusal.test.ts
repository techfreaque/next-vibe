/**
 * A credit refusal names the sender's wallet state. In Public and Shared
 * threads only the sender may see that card: the stored row, every read path
 * and the AI history other participants' replies are built from.
 *
 * Real DB; every row created here is removed afterwards.
 */
import { expect, it } from "bun:test";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { toAiSdkMessages } from "../../../../ai-stream/repository/context/convert";
import type { ChatMessage } from "../../../db";
import { ChatMessageRole } from "../../../enum";
import {
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
  seedFolder,
  seedMessage,
  seedPublicChatConsent,
  seedThread,
} from "../../../testing/e2e-seed";
import {
  canSeeCreditRefusal,
  creditRefusalAuthor,
  endsWithCreditCard,
  isCreditRefusalMessage,
  redactCreditRefusal,
} from "./credit-refusal";
import definitions from "./definition";
import { MessagesRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const paymentRequired = String(ErrorResponseTypes.PAYMENT_REQUIRED.errorCode);
const refusalText = "Insufficient credits: 0.42 left, this reply needs 3.10";

function errorRow(overrides: Partial<ChatMessage>): ChatMessage {
  const now = new Date();
  return {
    id: crypto.randomUUID(),
    threadId: crypto.randomUUID(),
    role: ChatMessageRole.ERROR,
    content: refusalText,
    parentId: null,
    sequenceId: null,
    authorId: null,
    authorName: null,
    isAI: false,
    model: null,
    skill: null,
    errorType: null,
    errorMessage: null,
    errorCode: null,
    metadata: {},
    upvotes: 0,
    downvotes: 0,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

it("recognizes every stored shape of a credit refusal and nothing else", () => {
  expect(isCreditRefusalMessage(errorRow({ errorType: paymentRequired }))).toBe(true);
  expect(isCreditRefusalMessage(errorRow({
    content: JSON.stringify({
      message: "errorTypes.payment_required",
      errorType: { errorKey: ErrorResponseTypes.PAYMENT_REQUIRED.errorKey, errorCode: 402 },
    }),
  }))).toBe(true);
  // A reply the balance cut mid-stream: plain text, the 402 lives in metadata.
  expect(isCreditRefusalMessage(errorRow({
    metadata: { streamError: { status: 402, key: ErrorResponseTypes.PAYMENT_REQUIRED.errorKey } },
  }))).toBe(true);
  expect(isCreditRefusalMessage(errorRow({ errorCode: paymentRequired }))).toBe(true);

  expect(isCreditRefusalMessage(errorRow({ errorType: "500" }))).toBe(false);
  expect(isCreditRefusalMessage(errorRow({ content: "{not json" }))).toBe(false);
  expect(isCreditRefusalMessage(errorRow({
    content: JSON.stringify({ errorType: { errorCode: 500 } }),
  }))).toBe(false);
  expect(isCreditRefusalMessage(errorRow({
    role: ChatMessageRole.ASSISTANT,
    errorType: paymentRequired,
  }))).toBe(false);
});

it("tells the composer when the shown chat already ends with the credit card", () => {
  const user: JwtPayloadType = { isPublic: false, id: crypto.randomUUID(), leadId: crypto.randomUUID(), roles: [] };
  const refusal = errorRow({ errorType: paymentRequired, authorId: user.id, createdAt: new Date(2) });
  const answer = errorRow({ role: ChatMessageRole.ASSISTANT, createdAt: new Date(1) });
  const later = errorRow({ role: ChatMessageRole.ASSISTANT, createdAt: new Date(3) });
  const ends = (messages: ChatMessage[], leaf: string | null = null, root = DefaultFolderId.PRIVATE): boolean =>
    endsWithCreditCard(messages, leaf, root, user);

  expect(ends([answer, refusal])).toBe(true);
  // The chat went on after a refill, or another branch is shown.
  expect(ends([answer, refusal, later])).toBe(false);
  expect(ends([answer, refusal], answer.id)).toBe(false);
  expect(ends([refusal, later], refusal.id)).toBe(true);
  expect(ends([])).toBe(false);
  // Someone else's refusal is hidden in Public, so the composer keeps its card.
  expect(ends([{ ...refusal, authorId: crypto.randomUUID() }], null, DefaultFolderId.PUBLIC)).toBe(false);
});

it("lets only the sender see a refusal in Public and Shared, guests by lead", () => {
  const sender: JwtPayloadType = { isPublic: false, id: crypto.randomUUID(), leadId: crypto.randomUUID(), roles: [] };
  const reader: JwtPayloadType = { ...sender, id: crypto.randomUUID(), leadId: crypto.randomUUID() };
  const guest: JwtPayloadType = { isPublic: true, leadId: crypto.randomUUID(), roles: [] };

  expect(creditRefusalAuthor(sender)).toBe(sender.id);
  expect(creditRefusalAuthor(guest)).toBe(guest.leadId);

  for (const root of [DefaultFolderId.PUBLIC, DefaultFolderId.SHARED]) {
    expect(canSeeCreditRefusal(root, sender, sender.id)).toBe(true);
    expect(canSeeCreditRefusal(root, reader, sender.id)).toBe(false);
    expect(canSeeCreditRefusal(root, guest, guest.leadId)).toBe(true);
    // A guest whose lead matches no author never sees a signed-in sender's card.
    expect(canSeeCreditRefusal(root, guest, sender.id)).toBe(false);
    // A refusal stored without an author has no sender who could see it.
    expect(canSeeCreditRefusal(root, sender, null)).toBe(false);
  }
  expect(canSeeCreditRefusal(DefaultFolderId.PRIVATE, reader, sender.id)).toBe(true);

  const stored = errorRow({
    authorId: sender.id,
    authorName: "Sender",
    errorType: paymentRequired,
    errorMessage: refusalText,
    parentId: crypto.randomUUID(),
    metadata: { streamError: { key: "credits.insufficient", status: 402 } },
  });
  expect(redactCreditRefusal(stored, DefaultFolderId.PUBLIC, sender)).toBe(stored);
  expect(redactCreditRefusal(stored, DefaultFolderId.PRIVATE, reader)).toBe(stored);
  const redacted = redactCreditRefusal(stored, DefaultFolderId.PUBLIC, reader);
  expect(redacted).toMatchObject({
    id: stored.id,
    parentId: stored.parentId,
    role: ChatMessageRole.ERROR,
    authorId: null,
    authorName: null,
    content: null,
    errorType: null,
    errorMessage: null,
    metadata: null,
  });
  // The redacted row keeps the branch link and still reads as a refusal, so the
  // reader's client hides it instead of rendering a blank red error bubble.
  expect(isCreditRefusalMessage(redacted)).toBe(true);
  expect(canSeeCreditRefusal(DefaultFolderId.PUBLIC, reader, redacted.authorId)).toBe(false);

  const otherError = errorRow({ authorId: sender.id, errorType: "500", content: "Provider failed" });
  expect(redactCreditRefusal(otherError, DefaultFolderId.PUBLIC, reader)).toBe(otherError);
});

it("serves a stored Public refusal to its sender only and keeps it out of AI history", async () => {
  const stamp = `credit-refusal-${crypto.randomUUID()}`;
  const accounts: E2EAccount[] = [];
  try {
    for (const name of ["sender", "reader"]) {
      const account = await createE2EUser(`${stamp}-${name}@example.invalid`);
      accounts.push(account);
      await seedPublicChatConsent(account);
    }
    const [sender, reader] = accounts;
    if (!sender || !reader) {
      return;
    }
    const rootFolderId = DefaultFolderId.PUBLIC;
    const folderId = await seedFolder(sender, rootFolderId, `${stamp} category`);
    const threadId = await seedThread(sender, { rootFolderId, folderId, title: stamp, published: true });
    const opener = await seedMessage(sender, threadId, "A public question");
    const refusalId = crypto.randomUUID();
    await MessagesRepository.createErrorMessage({
      messageId: refusalId,
      threadId,
      content: refusalText,
      parentId: opener,
      user: sender.user,
      errorType: paymentRequired,
      logger,
    });
    const providerErrorId = crypto.randomUUID();
    await MessagesRepository.createErrorMessage({
      messageId: providerErrorId,
      threadId,
      content: "The provider did not answer",
      parentId: opener,
      user: sender.user,
      errorType: "500",
      logger,
    });

    const read = async (account: E2EAccount): Promise<ChatMessage[]> => {
      const result = await sendTestRequest({
        endpoint: definitions.GET,
        toolExecutionContext: undefined,
        user: account.user,
        urlPathParams: { threadId },
        data: { rootFolderId },
      });
      expect(result.success, JSON.stringify(result)).toBe(true);
      return result.success ? result.data.messages : [];
    };

    const senderView = await read(sender);
    expect(senderView.find(({ id }) => id === refusalId)).toMatchObject({
      authorId: sender.user.id,
      content: refusalText,
      errorType: paymentRequired,
      parentId: opener,
    });

    const readerView = await read(reader);
    const hidden = readerView.find(({ id }) => id === refusalId);
    expect(hidden).toMatchObject({ authorId: null, content: null, errorType: null, parentId: opener });
    expect(JSON.stringify(readerView)).not.toContain(refusalText);
    expect(hidden && isCreditRefusalMessage(hidden)).toBe(true);
    // Other errors stay public: they say nothing about the sender's wallet.
    expect(readerView.find(({ id }) => id === providerErrorId)).toMatchObject({
      content: "The provider did not answer",
      authorId: sender.user.id,
    });

    // The reader's next AI turn is built from the same history: the refusal
    // must not reach the model, or its reply could repeat the sender's balance.
    const history = await MessagesRepository.fetchMessageHistory(threadId, logger, refusalId);
    expect(history.map(({ id }) => id)).toContain(refusalId);
    const modelMessages = await toAiSdkMessages(
      history,
      logger,
      "UTC",
      rootFolderId,
      undefined,
      false,
      rootlessToolExecutionContext(),
    );
    expect(JSON.stringify(modelMessages)).toContain("A public question");
    expect(JSON.stringify(modelMessages)).not.toContain(refusalText);
    // Contrast: a Private thread has a single participant, so the error stays.
    const privateMessages = await toAiSdkMessages(
      history,
      logger,
      "UTC",
      DefaultFolderId.PRIVATE,
      undefined,
      false,
      rootlessToolExecutionContext(),
    );
    expect(JSON.stringify(privateMessages)).toContain(refusalText);
  } finally {
    for (const account of accounts) {
      await deleteE2EUser(account);
    }
  }
}, 60_000);
