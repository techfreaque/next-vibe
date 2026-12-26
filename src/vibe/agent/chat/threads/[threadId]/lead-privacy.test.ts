import { expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { chatThreads } from "../../db";
import {
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
  seedPublicChatConsent,
  seedThread,
} from "../../testing/e2e-seed";
import threads from "./definition";

it("shows a public thread's lead id only to its owner", async () => {
  const stamp = `lead-privacy-${crypto.randomUUID()}`;
  const accounts: E2EAccount[] = [];
  try {
    for (const name of ["owner", "reader"]) {
      const account = await createE2EUser(`${stamp}-${name}@example.invalid`);
      accounts.push(account);
      await seedPublicChatConsent(account);
    }
    const [owner, reader] = accounts;
    const rootFolderId = DefaultFolderId.PUBLIC;
    const threadId = await seedThread(owner, {
      rootFolderId,
      title: stamp,
      published: true,
    });
    await db
      .update(chatThreads)
      .set({ leadId: owner.user.leadId })
      .where(eq(chatThreads.id, threadId));

    const read = (
      account: E2EAccount,
    ): ReturnType<typeof sendTestRequest<typeof threads.GET>> =>
      sendTestRequest({
        endpoint: threads.GET,
        user: account.user,
        urlPathParams: { threadId },
        data: { rootFolderId },
        toolExecutionContext: undefined,
      });
    expect(await read(owner)).toMatchObject({
      success: true,
      data: { leadId: owner.user.leadId },
    });
    const foreign = await read(reader);
    expect(foreign).toMatchObject({ success: true, data: { leadId: null } });
    expect(JSON.stringify(foreign)).not.toContain(owner.user.leadId);
  } finally {
    for (const account of accounts) {
      await deleteE2EUser(account);
    }
  }
}, 60_000);
