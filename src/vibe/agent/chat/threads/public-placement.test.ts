/**
 * Public threads always live in a Public category. Every path that creates or
 * moves a thread (threads POST, ensureThread for AI turns, generated media)
 * goes through validatePublicPlacement; a missing category or a category from
 * another root must never land a thread in the bare Public root.
 *
 * Real DB; every row created here is removed afterwards.
 */
import { expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";

import { chatThreads } from "../db";
import { scopedTranslation } from "../i18n";
import {
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
  seedFolder,
  seedPublicChatConsent,
} from "../testing/e2e-seed";
import { hasPublicThreadCategory } from "./public-placement";
import { ThreadsRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const rootFolderId = DefaultFolderId.PUBLIC;

it("requires a category only at the Public root", () => {
  expect(hasPublicThreadCategory(rootFolderId, null)).toBe(false);
  expect(hasPublicThreadCategory(rootFolderId, undefined)).toBe(false);
  expect(hasPublicThreadCategory(rootFolderId, "")).toBe(false);
  expect(hasPublicThreadCategory(rootFolderId, crypto.randomUUID())).toBe(true);
  for (const root of [DefaultFolderId.PRIVATE, DefaultFolderId.SHARED, DefaultFolderId.INCOGNITO]) {
    expect(hasPublicThreadCategory(root, null)).toBe(true);
  }
});

it("keeps new threads out of the bare Public root on every creation path", async () => {
  const stamp = `public-placement-${crypto.randomUUID()}`;
  let account: E2EAccount | undefined;
  try {
    account = await createE2EUser(`${stamp}@example.invalid`);
    await seedPublicChatConsent(account);
    const { user } = account;
    const publicCategory = await seedFolder(account, rootFolderId, `${stamp} public`);
    const privateFolder = await seedFolder(account, DefaultFolderId.PRIVATE, `${stamp} private`);
    const required = {
      success: false,
      errorType: ErrorResponseTypes.BAD_REQUEST,
      message: scopedTranslation.scopedT(defaultLocale).t("common.publicThreadCategoryRequired"),
    };

    const validate = (
      root: DefaultFolderId,
      folderId: string | null,
    ): ReturnType<typeof ThreadsRepository.validatePublicPlacement> =>
      ThreadsRepository.validatePublicPlacement(root, folderId, defaultLocale);
    expect(await validate(rootFolderId, null)).toMatchObject(required);
    // A folder id from another root is not a Public category.
    expect(await validate(rootFolderId, privateFolder)).toMatchObject(required);
    expect(await validate(rootFolderId, crypto.randomUUID())).toMatchObject(required);
    expect(await validate(rootFolderId, publicCategory)).toMatchObject({ success: true });
    expect(await validate(DefaultFolderId.PRIVATE, null)).toMatchObject({ success: true });

    // The gate every AI turn passes before its first message is written.
    const ensure = (
      threadId: string,
      subFolderId: string | null,
    ): ReturnType<typeof ThreadsRepository.ensureThread> =>
      ThreadsRepository.ensureThread({
        threadId,
        rootFolderId,
        subFolderId,
        userId: user.id,
        leadId: user.leadId,
        isIncognito: false,
        logger,
        user,
        locale: defaultLocale,
      });
    for (const subFolderId of [null, privateFolder]) {
      const threadId = crypto.randomUUID();
      expect(await ensure(threadId, subFolderId)).toMatchObject(required);
      expect(await db.select().from(chatThreads).where(eq(chatThreads.id, threadId))).toHaveLength(0);
    }

    const placedId = crypto.randomUUID();
    const placed = await ensure(placedId, publicCategory);
    expect(placed.success, JSON.stringify(placed)).toBe(true);
    const [stored] = await db
      .select({ rootFolderId: chatThreads.rootFolderId, folderId: chatThreads.folderId })
      .from(chatThreads)
      .where(eq(chatThreads.id, placedId));
    expect(stored).toEqual({ rootFolderId, folderId: publicCategory });
  } finally {
    if (account) {
      await deleteE2EUser(account);
    }
  }
}, 60_000);
