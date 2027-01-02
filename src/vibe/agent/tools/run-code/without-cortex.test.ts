/**
 * A chat without Cortex (public folder, memory off) gives run_code and
 * fetch-url none of the person's files, and what they make there is a file of
 * the chat: its link opens for everybody who can read that chat.
 */
import { eq } from "drizzle-orm";
import {
  DefaultFolderId,
  makeHeadlessContext,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  createE2ECreditUser,
  createE2EFreeGuest,
  type E2ECreditUser,
  type E2EFundedGuest,
} from "../../ai-stream/testing/e2e-credit-user";
import { chatThreads } from "../../chat/db";
import { getStorageAdapter } from "../../chat/storage/index";
import { parseStorageFileRef } from "../../chat/storage/storage-url";
import {
  seedGuestPublicChatConsent,
  seedPublicChatConsent,
  seedThread,
} from "../../chat/testing/e2e-seed";
import { ChatFileRepository } from "../../chat/threads/files/[threadId]/[filename]/repository";
import { wasStartedInPublic } from "../../chat/threads/started-in-public";
import { cortexNodes } from "../../cortex/db";
import cortexWriteDefinition from "../../cortex/write/definition";
import { scopedTranslation as fetchTranslation } from "../fetch-url-content/i18n";
import { FetchUrlSaveRepository } from "../fetch-url-content/save-file";
import runCodeDefinition from "./definition";
import { shutdownSandboxPool } from "./sandbox/pool";

const logger = createEndpointLogger(false, defaultLocale);
const SECRET = "/memories/life/marker.md";

const contextIn = (
  rootFolderId: DefaultFolderId,
  threadId: string,
  extra: Partial<ToolExecutionContext> = {},
): ToolExecutionContext => ({
  ...makeHeadlessContext(undefined, threadId, "UTC"),
  rootFolderId,
  ...extra,
});

describe("run_code and fetch-url in a chat without Cortex", () => {
  let owner: E2ECreditUser;
  let reader: E2ECreditUser;
  let guest: E2EFundedGuest;
  let guestUser: JwtPayloadType;
  let publicThread = "";
  const stored: { fileId: string; threadId: string }[] = [];

  const seedIn = (
    rootFolderId: DefaultFolderId,
    title: string,
  ): Promise<string> =>
    seedThread({ ...owner, publicName: "Owner" }, { rootFolderId, title });

  const cortexPaths = async (): Promise<string[]> =>
    (
      await db
        .select({ path: cortexNodes.path })
        .from(cortexNodes)
        .where(eq(cortexNodes.userId, owner.user.id))
    ).map(({ path }) => path);

  /** Who may open the file behind a link: owner, another account, a guest. */
  const opensFor = async (url: string): Promise<boolean[]> => {
    const ref = parseStorageFileRef(url);
    expect(ref, url).not.toBeNull();
    if (!ref) {
      return [];
    }
    stored.push({
      fileId: ref.filename.split(".")[0] ?? "",
      threadId: ref.threadId,
    });
    return Promise.all(
      [owner.user, reader.user, guestUser].map(async (user) => {
        const file = await ChatFileRepository.getFile(
          ref,
          user,
          logger,
          defaultLocale,
          "test",
        );
        return file.buffer.length > 0;
      }),
    );
  };

  const run = async (
    context: ToolExecutionContext,
  ): Promise<{ stdout: string; paths: string[]; url: string }> => {
    const res = await sendTestRequest({
      endpoint: runCodeDefinition.POST,
      data: {
        code: `
import os
print(os.path.exists("${SECRET}"), os.path.exists("/documents"))
open("/outputs/list.html", "w").write("<ul><li>Socks</li></ul>")
`,
      },
      user: owner.user,
      toolExecutionContext: context,
    });
    expect(res.success, res.success ? "" : res.message).toBe(true);
    if (!res.success) {
      return { stdout: "", paths: [], url: "" };
    }
    expect(res.data.error).toBeNull();
    return {
      stdout: res.data.stdout,
      paths: res.data.outputFiles.map(({ path }) => path),
      url: res.data.outputFiles[0]?.downloadUrl ?? "",
    };
  };

  beforeAll(async () => {
    owner = await createE2ECreditUser("without-cortex-owner", 100);
    reader = await createE2ECreditUser("without-cortex-reader", 0);
    guest = await createE2EFreeGuest("without-cortex");
    guestUser = {
      isPublic: true,
      leadId: guest.leadId,
      roles: [UserPermissionRole.PUBLIC],
    };
    for (const account of [owner, reader]) {
      await seedPublicChatConsent({ ...account, publicName: "Reader" });
    }
    await seedGuestPublicChatConsent(guest.leadId);
    publicThread = await seedIn(DefaultFolderId.PUBLIC, "Packing list");
    const written = await sendTestRequest({
      endpoint: cortexWriteDefinition.POST,
      data: { path: SECRET, content: "Marker word: heliotrope", createParents: true },
      user: owner.user,
      toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
    });
    expect(written.success, written.success ? "" : written.message).toBe(true);
  }, 120_000);

  afterAll(async () => {
    for (const { fileId, threadId } of stored) {
      await getStorageAdapter()
        .deleteFile(fileId, threadId)
        .catch(() => undefined);
    }
    await db.delete(chatThreads).where(eq(chatThreads.userId, owner.user.id));
    await guest.remove();
    await reader.remove();
    await owner.remove();
    shutdownSandboxPool();
  }, 60_000);

  it("keeps the writer's Cortex out of a public chat and gives a link every reader can open", async () => {
    const before = await cortexPaths();
    const made = await run(contextIn(DefaultFolderId.PUBLIC, publicThread));
    expect(made.stdout).toBe("False False");
    expect(made.paths).toEqual(["/outputs/list.html"]);
    expect(await opensFor(made.url)).toEqual([true, true, true]);
    expect(await cortexPaths()).toEqual(before);
  }, 120_000);

  it("keeps the Cortex out when memory is off, and the file with its owner", async () => {
    const before = await cortexPaths();
    const thread = await seedIn(DefaultFolderId.PRIVATE, "Memory off");
    const made = await run(
      contextIn(DefaultFolderId.PRIVATE, thread, { memoryDisabled: true }),
    );
    expect(made.stdout).toBe("False False");
    expect(await opensFor(made.url)).toEqual([true, false, false]);
    expect(await cortexPaths()).toEqual(before);
  }, 120_000);

  it("opens the file a helper made for the readers of the chat that started it", async () => {
    const helper = await seedIn(DefaultFolderId.BACKGROUND, "Helper");
    await db
      .update(chatThreads)
      .set({ parentThreadId: publicThread })
      .where(eq(chatThreads.id, helper));
    const made = await run(
      contextIn(DefaultFolderId.BACKGROUND, helper, { memoryDisabled: true }),
    );
    expect(await opensFor(made.url)).toEqual([true, true, true]);

    const alone = await seedIn(DefaultFolderId.BACKGROUND, "Own run");
    const own = await run(
      contextIn(DefaultFolderId.BACKGROUND, alone, { memoryDisabled: true }),
    );
    expect(await opensFor(own.url)).toEqual([true, false, false]);

    // A helper's helper counts too: its answer ends up in the public chat.
    const inner = await seedIn(DefaultFolderId.BACKGROUND, "Helper of helper");
    await db
      .update(chatThreads)
      .set({ parentThreadId: helper })
      .where(eq(chatThreads.id, inner));
    expect(await wasStartedInPublic([undefined, inner])).toBe(true);
    expect(await wasStartedInPublic([null, alone])).toBe(false);
  }, 120_000);

  it("stores a download of a public chat as a file of that chat", async () => {
    const before = await cortexPaths();
    const saved = await FetchUrlSaveRepository.saveToFile({
      url: "https://example.com/shops.csv",
      saveTo: "/documents/data/",
      user: owner.user,
      locale: defaultLocale,
      logger,
      t: fetchTranslation.scopedT(defaultLocale).t,
      platform: Platform.AI,
      toolExecutionContext: contextIn(DefaultFolderId.PUBLIC, publicThread),
      ownFile: {
        bytes: Buffer.from("shop,state\nAde Mart,Lagos\n"),
        mimeType: "text/csv",
        filename: "shops.csv",
      },
    });
    expect(saved.success, saved.success ? "" : saved.message).toBe(true);
    if (saved.success) {
      expect(saved.data.savedPath).toBeUndefined();
      expect(await opensFor(saved.data.downloadUrl ?? "")).toEqual([
        true,
        true,
        true,
      ]);
    }
    expect(await cortexPaths()).toEqual(before);
  }, 60_000);
});
