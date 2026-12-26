import { expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { cancelRepository } from "../../ai-stream/cancel/repository";
import { scopedTranslation as cancelTranslation } from "../../ai-stream/cancel/i18n";
import { chatThreads } from "../db";
import {
  createE2EUser,
  deleteE2EUser,
  seedThread,
} from "../testing/e2e-seed";
import threads from "./definition";

it("a lead id without the session lists and cancels no account thread", async () => {
  const stamp = `owner-filter-${crypto.randomUUID()}`;
  const account = await createE2EUser(`${stamp}@example.invalid`);
  try {
    const rootFolderId = DefaultFolderId.PRIVATE;
    const threadId = await seedThread(account, { rootFolderId, title: stamp });
    await db
      .update(chatThreads)
      .set({ leadId: account.user.leadId })
      .where(eq(chatThreads.id, threadId));
    const guest: JWTPublicPayloadType = {
      isPublic: true,
      leadId: account.user.leadId,
      roles: [UserPermissionRole.PUBLIC],
    };
    const list = async (
      user: JWTPublicPayloadType | typeof account.user,
    ): Promise<string> =>
      JSON.stringify(
        await sendTestRequest({
          endpoint: threads.GET,
          user,
          data: { rootFolderId, page: 1, limit: 50 },
          toolExecutionContext: undefined,
        }),
      );
    expect(await list(account.user)).toContain(stamp);
    expect(await list(guest)).not.toContain(stamp);

    const { t } = cancelTranslation.scopedT(defaultLocale);
    const cancelled = await cancelRepository.cancelStream(
      { threadId },
      guest,
      t,
      createEndpointLogger(false, defaultLocale),
      defaultLocale,
    );
    expect(cancelled.success).toBe(false);
  } finally {
    await deleteE2EUser(account);
  }
}, 60_000);
