/**
 * A title the user chose stays: UI renames and model renames the user asked
 * for (userRequested) mark it, the per-turn rename prompt disappears, the
 * model's own retitles are refused with a CONFLICT, and relayed copies keep
 * the flag (prod 2026-12-18: a user-named thread was renamed 13 times).
 *
 * Real DB; every row created here is removed afterwards.
 */
import { expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { chatThreads } from "../../db";
import {
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
  seedThread,
} from "../../testing/e2e-seed";
import threadByIdDefinitions from "../[threadId]/definition";
import { ThreadByIdRepository } from "../[threadId]/repository";
import definitions from "./definition";
import { threadRenameFragment } from "./system-prompt";

const logger = createEndpointLogger(false, defaultLocale);
const rootFolderId = DefaultFolderId.PRIVATE;

async function stored(
  threadId: string,
): Promise<{ title: string; titleSetByUser: boolean } | undefined> {
  const [row] = await db
    .select({
      title: chatThreads.title,
      titleSetByUser: chatThreads.titleSetByUser,
    })
    .from(chatThreads)
    .where(eq(chatThreads.id, threadId));
  return row;
}

it("keeps a user-chosen title against model renames, on every path", async () => {
  const stamp = `title-set-by-user-${crypto.randomUUID()}`;
  let account: E2EAccount | undefined;
  try {
    account = await createE2EUser(`${stamp}@example.invalid`);
    const owner = account;
    const threadId = await seedThread(owner, {
      rootFolderId,
      title: "Bin to Arduino source conversion",
    });
    await db
      .update(chatThreads)
      .set({ description: "Converting a firmware dump to source." })
      .where(eq(chatThreads.id, threadId));
    const toolExecutionContext = {
      ...rootlessToolExecutionContext(),
      threadId,
      rootFolderId,
    };
    const prompt = (): ReturnType<typeof threadRenameFragment.build> =>
      threadRenameFragment.build({
        user: owner.user,
        toolExecutionContext,
        logger,
        locale: defaultLocale,
        rootFolderId,
        subFolderId: null,
        threadId,
        isIncognito: false,
        isExposedFolder: false,
        callMode: false,
        skillId: null,
        subAgentDepth: 0,
      });
    const modelRename = (
      data: typeof definitions.PATCH.types.RequestOutput,
    ): ReturnType<typeof sendTestRequest<typeof definitions.PATCH>> =>
      sendTestRequest({
        endpoint: definitions.PATCH,
        toolExecutionContext,
        user: owner.user,
        data,
        platform: Platform.AI,
      });

    // The model's own title: allowed, not marked, the prompt stays.
    expect((await modelRename({ title: "HHv2DIV V20 build" })).success).toBe(
      true,
    );
    expect(await stored(threadId)).toEqual({
      title: "HHv2DIV V20 build",
      titleSetByUser: false,
    });
    expect(await prompt()).toStartWith("[RENAME IF STALE]");

    // The user asked for this title: marked, no rename prompt any more.
    const asked = await modelRename({
      title: "HHv2DIV build log",
      userRequested: true,
    });
    expect(asked.success, JSON.stringify(asked)).toBe(true);
    expect(await stored(threadId)).toEqual({
      title: "HHv2DIV build log",
      titleSetByUser: true,
    });
    expect(await prompt()).toBeNull();

    // An update with nothing to change is a no-op that names the kept title.
    const noop = await modelRename({});
    expect(noop.success, JSON.stringify(noop)).toBe(true);
    if (noop.success) {
      expect(noop.data.updatedTitle).toBe("HHv2DIV build log");
      expect(noop.data.note).toContain("Nothing changed");
    }
    expect(await stored(threadId)).toEqual({
      title: "HHv2DIV build log",
      titleSetByUser: true,
    });

    // The model's next retitle is refused; a summary-only update still works.
    const refused = await modelRename({ title: "HHv2DIV V21: WDT fix" });
    expect(refused.success).toBe(false);
    if (!refused.success) {
      expect(refused.errorType.errorKey).toBe(
        ErrorResponseTypes.CONFLICT.errorKey,
      );
    }
    expect(
      (await modelRename({ description: "Now on V21 of the firmware." }))
        .success,
    ).toBe(true);
    expect(await stored(threadId)).toEqual({
      title: "HHv2DIV build log",
      titleSetByUser: true,
    });

    // The by-id PATCH: the model cannot bypass the guard there either.
    const bypass = await sendTestRequest({
      endpoint: threadByIdDefinitions.PATCH,
      toolExecutionContext,
      user: owner.user,
      urlPathParams: { threadId },
      data: { rootFolderId, title: "HHv2DIV V22" },
      platform: Platform.AI,
    });
    expect(bypass.success).toBe(false);

    // A relayed copy of our own thread may not clear the flag.
    const relayBase = {
      urlPathParams: { threadId },
      payload: undefined,
      responseData: { updatedAt: new Date() },
      instanceId: "peer",
      originInstanceId: "peer",
      user: owner.user,
      locale: defaultLocale,
      logger,
      isServer: true as const,
    };
    await ThreadByIdRepository.applyRemoteThreadUpdate({
      ...relayBase,
      requestData: {
        title: "HHv2DIV build log",
        rootFolderId,
        titleSetByUser: false,
      },
    });
    expect((await stored(threadId))?.titleSetByUser).toBe(true);

    // A UI rename (NEXT_API) clears nothing and marks the new title.
    await db
      .update(chatThreads)
      .set({ titleSetByUser: false })
      .where(eq(chatThreads.id, threadId));
    const uiRename = await sendTestRequest({
      endpoint: threadByIdDefinitions.PATCH,
      toolExecutionContext,
      user: owner.user,
      urlPathParams: { threadId },
      data: { rootFolderId, title: "My firmware thread" },
    });
    expect(uiRename.success, JSON.stringify(uiRename)).toBe(true);
    expect(await stored(threadId)).toEqual({
      title: "My firmware thread",
      titleSetByUser: true,
    });

    // A foreign mirror materialized from the owner's relay carries the flag.
    const mirrorId = crypto.randomUUID();
    await ThreadByIdRepository.applyRemoteThreadUpdate({
      ...relayBase,
      urlPathParams: { threadId: mirrorId },
      requestData: {
        title: "Owner's chosen title",
        rootFolderId,
        titleSetByUser: true,
      },
    });
    expect(await stored(mirrorId)).toEqual({
      title: "Owner's chosen title",
      titleSetByUser: true,
    });
  } finally {
    if (account) {
      await deleteE2EUser(account);
    }
  }
}, 60_000);
