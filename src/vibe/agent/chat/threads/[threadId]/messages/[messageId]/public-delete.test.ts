/**
 * Deleting a Public message keeps the rest of the conversation reachable:
 * removing the opener promotes its replies to roots, and a delete never races
 * a reply that is still being written.
 *
 * Real DB; every row created here is removed afterwards.
 */
import { expect, it } from "bun:test";
import { eq, inArray } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { chatMessages, chatThreads } from "../../../../db";
import { ChatMessageRole } from "../../../../enum";
import {
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
  promotePublicChatTestAdmin,
  seedFolder,
  seedMessage,
  seedPublicChatConsent,
  seedThread,
} from "../../../../testing/e2e-seed";
import messagesDefinitions from "../definition";
import definitions from "./definition";

const rootFolderId = DefaultFolderId.PUBLIC;

it("promotes the opener's replies to roots and refuses deletes during a running reply", async () => {
  const stamp = `public-delete-${crypto.randomUUID()}`;
  const accounts: E2EAccount[] = [];
  try {
    for (const name of ["owner", "replier", "admin"]) {
      const account = await createE2EUser(`${stamp}-${name}@example.invalid`);
      accounts.push(account);
      await seedPublicChatConsent(account);
    }
    const [owner, replier, adminAccount] = accounts;
    if (!owner || !replier || !adminAccount) {
      return;
    }
    const admin = await promotePublicChatTestAdmin(adminAccount);
    const folderId = await seedFolder(owner, rootFolderId, `${stamp} category`);
    const threadId = await seedThread(owner, { rootFolderId, folderId, title: stamp, published: true });
    const opener = await seedMessage(owner, threadId, "Opening question");
    const answer = await seedMessage(owner, threadId, "AI answer", { parentId: opener, role: ChatMessageRole.ASSISTANT });
    const reply = await seedMessage(replier, threadId, "A direct reply to the opener", { parentId: opener });
    const followUp = await seedMessage(replier, threadId, "Follow-up", { parentId: answer });

    const remove = (messageId: string): ReturnType<typeof sendTestRequest<typeof definitions.DELETE>> =>
      sendTestRequest({
        endpoint: definitions.DELETE,
        toolExecutionContext: undefined,
        user: admin,
        urlPathParams: { threadId, messageId },
        data: { rootFolderId },
      });

    // A reply is being written in this thread: a delete now would race its insert.
    const runId = crypto.randomUUID();
    await db.update(chatThreads).set({ streamingRunId: runId }).where(eq(chatThreads.id, threadId));
    expect(await remove(reply)).toMatchObject({ success: false, errorType: ErrorResponseTypes.CONFLICT });
    expect(await db.select({ id: chatMessages.id }).from(chatMessages).where(eq(chatMessages.id, reply)))
      .toHaveLength(1);

    // A queued message never reached the model, so it can go while the run streams.
    const queued = await seedMessage(replier, threadId, "Queued while streaming", { parentId: followUp });
    await db.update(chatMessages).set({ metadata: { isQueued: true } }).where(eq(chatMessages.id, queued));
    const queuedDelete = await remove(queued);
    expect(queuedDelete.success, JSON.stringify(queuedDelete)).toBe(true);
    await db.update(chatThreads).set({ streamingRunId: null }).where(eq(chatThreads.id, threadId));

    const deleted = await remove(opener);
    expect(deleted.success, JSON.stringify(deleted)).toBe(true);
    const rows = await db
      .select({ id: chatMessages.id, parentId: chatMessages.parentId })
      .from(chatMessages)
      .where(inArray(chatMessages.id, [opener, answer, reply, followUp]));
    expect(new Map(rows.map(({ id, parentId }) => [id, parentId]))).toEqual(new Map([
      [answer, null],
      [reply, null],
      [followUp, answer],
    ]));

    // Every remaining branch is still served to readers of the thread.
    const read = await sendTestRequest({
      endpoint: messagesDefinitions.GET,
      toolExecutionContext: undefined,
      user: replier.user,
      urlPathParams: { threadId },
      data: { rootFolderId },
    });
    expect(read.success, JSON.stringify(read)).toBe(true);
    if (read.success) {
      expect(read.data.messages.map(({ id }) => id).toSorted()).toEqual([answer, reply, followUp].toSorted());
    }
  } finally {
    for (const account of accounts) {
      await deleteE2EUser(account);
    }
  }
}, 60_000);
