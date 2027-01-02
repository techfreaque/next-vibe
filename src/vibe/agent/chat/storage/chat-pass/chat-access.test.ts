/**
 * Whoever may open a chat opens everything in it, whoever may not opens
 * neither. One case per situation: guest, sign-up, sign-in, sign-out, lost
 * cookie, account on another device, stranger. Runs against the Atlas dev DB
 * and storage.
 */

import { afterAll, beforeAll, describe, expect, it, spyOn } from "bun:test";
import { eq, inArray } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { getLanguageAndCountryFromLocale } from "next-vibe/core/i18n/core/language-utils";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { leads, userLeadLinks } from "next-vibe/identity/lead/db";
import { LeadSource, LeadStatus } from "next-vibe/identity/lead/enum";
import { visitorAfterSignOut } from "next-vibe/identity/lead/sign-out";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { createEndpointLogger } from "next-vibe/logger/server";
import { NextRequest } from "next-vibe/ui/lib/request";

import { PREVIOUS_LEAD_ID_COOKIE_NAME } from "@/env/constants";

import { storedAttachmentRefusal } from "../../../ai-stream/repository/intake/stored-attachments";
import { readOwnStorageFile } from "../../../tools/fetch-url-content/own-storage-file";
import { chatThreads } from "../../db";
import {
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
  type SeededFile,
  seedPublicChatConsent,
  seedThread,
  seedThreadFile,
  TINY_PNG,
} from "../../testing/e2e-seed";
import { canReadThread } from "../../threads/[threadId]/read-access";
import { ChatFileRepository } from "../../threads/files/[threadId]/[filename]/repository";
import { SignedChatFileUrlsRepository } from "../../threads/files/signed-urls/repository";
import { getStorageAdapter } from "../index";
import { checkStorageFileAccess, isStorageFileOwner } from "../url-utils";
import { incognitoChatViewers } from "./db";
import { chatPass, openIncognitoChat } from "./index";

const logger = createEndpointLogger(false, defaultLocale);
const guestLeads: string[] = [];
const cleanups: Array<() => Promise<void>> = [];

async function newGuest(): Promise<JwtPayloadType> {
  const id = crypto.randomUUID();
  const { language, country } = getLanguageAndCountryFromLocale(defaultLocale);
  await db.insert(leads).values({
    id,
    email: null,
    businessName: "",
    country,
    language,
    source: LeadSource.WEBSITE,
    status: LeadStatus.NEW,
  });
  guestLeads.push(id);
  return { isPublic: true, leadId: id, roles: [UserPermissionRole.PUBLIC] };
}

interface GuestFile {
  threadId: string;
  url: string;
  fileId: string;
  filename: string;
}

/** A file an incognito chat stored under `guest`'s id. */
async function storeGuestFile(
  guest: JwtPayloadType,
  threadId: string = crypto.randomUUID(),
): Promise<GuestFile> {
  const storage = getStorageAdapter();
  const stored = await storage.uploadFile(TINY_PNG, {
    filename: "generated.png",
    mimeType: "image/png",
    threadId,
    leadId: guest.leadId,
  });
  cleanups.push(async () => {
    await storage.deleteFile(stored.fileId, threadId);
  });
  return {
    threadId,
    url: stored.url,
    fileId: stored.fileId,
    filename: stored.metadata.filename,
  };
}

/** The answer of every path that opens a stored file; they must agree. */
async function opens(file: GuestFile, user: JwtPayloadType): Promise<boolean> {
  const ref = { threadId: file.threadId, filename: file.filename };
  const metadata = await getStorageAdapter().getFileMetadata(
    file.fileId,
    file.threadId,
  );
  expect(metadata).not.toBeNull();
  if (!metadata) {
    return false;
  }
  const route = await ChatFileRepository.getFileSource(
    ref,
    user,
    logger,
    defaultLocale,
  );
  const signed = await SignedChatFileUrlsRepository.sign(
    { paths: [file.url] },
    user,
    logger,
    defaultLocale,
    undefined,
  );
  const answers = {
    route: route !== null,
    signed: signed.success && signed.data.urls.length === 1,
    history: (await checkStorageFileAccess(file, user)) === "allowed",
    fetchUrl:
      (await readOwnStorageFile({
        url: file.url,
        user,
        locale: defaultLocale,
        logger,
      })) !== null,
    attachment:
      (await storedAttachmentRefusal({
        ref,
        threadId: file.threadId,
        metadata,
        user,
      })) !== "not-owner",
  };
  expect(new Set(Object.values(answers)).size, JSON.stringify(answers)).toBe(1);
  return answers.route;
}

/** What the browser keeps with the chat after opening it. */
async function issuedPasses(
  file: GuestFile,
  user: JwtPayloadType,
  passes: string[] = [],
): Promise<string[]> {
  const opened = await SignedChatFileUrlsRepository.sign(
    { paths: [], openIncognitoChat: { threadId: file.threadId, passes } },
    user,
    logger,
    defaultLocale,
    undefined,
  );
  return opened.success ? (opened.data.chatPasses ?? []) : [];
}

function ownPass(file: GuestFile, user: JwtPayloadType): string {
  return chatPass(file.threadId, user.leadId ?? "");
}

let account: E2EAccount;
let stranger: E2EAccount;

beforeAll(async () => {
  const run = crypto.randomUUID().slice(0, 8);
  account = await createE2EUser(`e2e-chat-access-${run}@example.invalid`);
  stranger = await createE2EUser(`e2e-chat-access-b-${run}@example.invalid`);
  await seedPublicChatConsent(account);
  await seedPublicChatConsent(stranger);
});

afterAll(async () => {
  for (const cleanup of cleanups) {
    await cleanup();
  }
  if (guestLeads.length > 0) {
    await db.delete(leads).where(inArray(leads.id, guestLeads));
  }
  await deleteE2EUser(account);
  await deleteE2EUser(stranger);
});

describe("chat kept in the browser", () => {
  it("opens for the guest who made it and issues the chat's pass", async () => {
    const guest = await newGuest();
    const file = await storeGuestFile(guest);
    expect(await opens(file, guest)).toBe(true);
    expect(await issuedPasses(file, guest)).toEqual([ownPass(file, guest)]);
  });

  it("stays open through sign-up, sign-in and sign-out in the same browser", async () => {
    const guest = await newGuest();
    const file = await storeGuestFile(guest);
    await db.insert(userLeadLinks).values({
      userId: account.user.id,
      leadId: guest.leadId ?? "",
      linkReason: "signup",
    });
    expect(await opens(file, { ...account.user, leadId: guest.leadId })).toBe(
      true,
    );
    // Signed in with another primary guest id, as on a second device.
    expect(await opens(file, account.user)).toBe(true);
    // The chat then keeps the pass of both guest ids.
    expect(await issuedPasses(file, account.user)).toEqual([
      ownPass(file, guest),
      ownPass(file, account.user),
    ]);
    // The session ran out: the browser keeps its guest cookie.
    expect(await opens(file, guest)).toBe(true);
    // Signed out: a new visitor, whose browser names the one it was before.
    const after = await newGuest();
    expect(await opens(file, after)).toBe(false);
    const opened = await SignedChatFileUrlsRepository.sign(
      {
        paths: [file.url],
        openIncognitoChat: { threadId: file.threadId, passes: [] },
      },
      after,
      logger,
      defaultLocale,
      new NextRequest("https://example.test/api/files", {
        headers: {
          cookie: `${PREVIOUS_LEAD_ID_COOKIE_NAME}=${guest.leadId ?? ""}`,
        },
      }),
    );
    expect(opened.success && opened.data.urls.length).toBe(1);
    expect(await opens(file, after)).toBe(true);
  });

  it("counts a file refused right after signing out, and reports a stranger's", async () => {
    const file = await storeGuestFile(account.user);
    const next = await visitorAfterSignOut(
      {
        userId: account.user.id,
        heldLeadIds: [],
        client: { userAgent: "chat-access-test" },
        locale: defaultLocale,
      },
      logger,
    );
    expect(next).not.toBeNull();
    if (!next) {
      return;
    }
    guestLeads.push(next.leadId);
    const signedOut: JwtPayloadType = {
      isPublic: true,
      leadId: next.leadId,
      roles: [UserPermissionRole.PUBLIC],
    };
    const error = spyOn(logger, "error");
    const info = spyOn(logger, "info");
    const read = (user: JwtPayloadType): Promise<object | null> =>
      ChatFileRepository.getFileSource(
        { threadId: file.threadId, filename: file.filename },
        user,
        logger,
        defaultLocale,
      );
    try {
      expect(await read(signedOut)).toBeNull();
      expect(error).not.toHaveBeenCalled();
      expect(info).toHaveBeenCalledWith(
        OperationalOutcome.SIGNED_OUT_ACCOUNT_FILE_REFUSED,
        expect.anything(),
      );
      expect(await read(await newGuest())).toBeNull();
      expect(error).toHaveBeenCalledWith(
        "Chat file owner mismatch without a server thread",
        expect.anything(),
      );
    } finally {
      error.mockRestore();
      info.mockRestore();
    }
  });

  it("counts an account's picture refused while its browser signs out", async () => {
    const threadId = crypto.randomUUID();
    const storage = getStorageAdapter();
    // A Studio picture is stored under the account, with no guest id.
    const stored = await storage.uploadFile(TINY_PNG, {
      filename: "generated.png",
      mimeType: "image/png",
      threadId,
      userId: account.user.id,
    });
    cleanups.push(async () => {
      await storage.deleteFile(stored.fileId, threadId);
    });
    // The session is gone, the browser still holds the account's visitor.
    const ownVisitor: JwtPayloadType = {
      isPublic: true,
      leadId: account.user.leadId,
      roles: [UserPermissionRole.PUBLIC],
    };
    const next = await visitorAfterSignOut(
      {
        userId: account.user.id,
        heldLeadIds: [],
        client: { userAgent: "chat-access-test" },
        locale: defaultLocale,
      },
      logger,
    );
    expect(next).not.toBeNull();
    if (!next) {
      return;
    }
    guestLeads.push(next.leadId);
    const error = spyOn(logger, "error");
    const warn = spyOn(logger, "warn");
    try {
      for (const leadId of [ownVisitor.leadId, next.leadId]) {
        const signed = await SignedChatFileUrlsRepository.sign(
          { paths: [stored.url] },
          { ...ownVisitor, leadId },
          logger,
          defaultLocale,
          new NextRequest("https://example.test/api/files", {
            headers: {
              referer: "https://example.test/en-GLOBAL/media-studio/image",
              "sec-fetch-site": "same-origin",
            },
          }),
        );
        expect(signed.success && signed.data.refusedPaths).toEqual([
          stored.url,
        ]);
      }
      expect(error).not.toHaveBeenCalled();
      expect(warn).not.toHaveBeenCalled();
    } finally {
      error.mockRestore();
      warn.mockRestore();
    }
  });

  it("counts another visitor's file address opened by hand", async () => {
    const file = await storeGuestFile(await newGuest());
    const guest = await newGuest();
    const error = spyOn(logger, "error");
    try {
      expect(
        await ChatFileRepository.getFileSource(
          { threadId: file.threadId, filename: file.filename },
          guest,
          logger,
          defaultLocale,
          new NextRequest(`https://example.test${file.url}`, {
            headers: {
              "sec-fetch-site": "none",
              "sec-fetch-mode": "navigate",
              "sec-fetch-dest": "document",
              "sec-fetch-user": "?1",
            },
          }),
        ),
      ).toBeNull();
      expect(error).not.toHaveBeenCalled();
    } finally {
      error.mockRestore();
    }
  });

  it("counts a Studio link to an account's picture a guest opened, and reports it elsewhere", async () => {
    const threadId = crypto.randomUUID();
    const storage = getStorageAdapter();
    const stored = await storage.uploadFile(TINY_PNG, {
      filename: "generated.png",
      mimeType: "image/png",
      threadId,
      userId: account.user.id,
    });
    cleanups.push(async () => {
      await storage.deleteFile(stored.fileId, threadId);
    });
    const guest = await newGuest();
    const signFrom = async (page: string): Promise<number | undefined> => {
      const signed = await SignedChatFileUrlsRepository.sign(
        { paths: [stored.url] },
        guest,
        logger,
        defaultLocale,
        new NextRequest("https://example.test/api/files", {
          headers: {
            referer: `https://example.test/en-GLOBAL/${page}`,
            "sec-fetch-site": "same-origin",
          },
        }),
      );
      return signed.success ? signed.data.refusedPaths?.length : undefined;
    };
    const error = spyOn(logger, "error");
    const warn = spyOn(logger, "warn");
    try {
      expect(await signFrom("media-studio/image")).toBe(1);
      expect(error).not.toHaveBeenCalled();
      expect(warn).not.toHaveBeenCalled();
      expect(await signFrom("threads/incognito/new")).toBe(1);
      expect(error).toHaveBeenCalledTimes(1);
      expect(warn).toHaveBeenCalledTimes(1);
    } finally {
      error.mockRestore();
      warn.mockRestore();
    }
  });

  it("opens under a new guest id only after the chat's pass was presented", async () => {
    const before = await newGuest();
    const file = await storeGuestFile(before);
    const passes = await issuedPasses(file, before);
    const after = await newGuest();
    expect(await opens(file, after)).toBe(false);

    const kept = [ownPass(file, before), ownPass(file, after)];
    expect(await issuedPasses(file, after, passes)).toEqual(kept);
    expect(await opens(file, after)).toBe(true);
    // Opening it again changes nothing.
    expect(await issuedPasses(file, after, passes)).toEqual(kept);

    // Opening is not owning: only the uploader deletes.
    const metadata = await getStorageAdapter().getFileMetadata(
      file.fileId,
      file.threadId,
    );
    expect(metadata && isStorageFileOwner(metadata, after)).toBe(false);

    // Signing in afterwards keeps the chat whole, in this browser and account.
    await db.insert(userLeadLinks).values({
      userId: stranger.user.id,
      leadId: after.leadId ?? "",
      linkReason: "login",
    });
    expect(await opens(file, stranger.user)).toBe(true);
  });

  it("opens many chats at once, each only with its own pass", async () => {
    const before = await newGuest();
    const other = await newGuest();
    const own = await Promise.all([1, 2, 3].map(() => storeGuestFile(before)));
    const foreign = await storeGuestFile(other);
    const empty = crypto.randomUUID();
    const collect = async (
      user: JwtPayloadType,
      kept: ReadonlyMap<string, string[]>,
    ): Promise<Map<string, string[]>> => {
      const result = await SignedChatFileUrlsRepository.sign(
        {
          paths: [],
          openIncognitoChats: [
            ...own.map((file) => file.threadId),
            foreign.threadId,
            empty,
          ].map((threadId) => ({ threadId, passes: kept.get(threadId) ?? [] })),
        },
        user,
        logger,
        defaultLocale,
        undefined,
      );
      return new Map(
        (result.success ? (result.data.openedIncognitoChats ?? []) : []).map(
          ({ threadId, passes }) => [threadId, passes],
        ),
      );
    };
    const kept = await collect(before, new Map());
    expect([...kept.values()].map((passes) => passes.length)).toEqual([
      1, 1, 1, 1, 1,
    ]);
    // A pass of the wrong chat opens nothing.
    const [first, second] = own;
    if (!first || !second) {
      return;
    }
    const mixed = new Map(kept);
    mixed.set(second.threadId, kept.get(first.threadId) ?? []);
    const after = await newGuest();
    await collect(after, mixed);
    expect(await opens(first, after)).toBe(true);
    expect(await opens(second, after)).toBe(false);

    await collect(after, kept);
    for (const file of own) {
      expect(await opens(file, after)).toBe(true);
    }
    expect(await opens(foreign, after)).toBe(false);
  });

  it("takes an unproven earlier guest id only as the named chat's pass", async () => {
    const before = await newGuest();
    const file = await storeGuestFile(before);
    const unrelated = await storeGuestFile(await newGuest());
    const after = await newGuest();
    const previousLeadId = before.leadId;
    // Naming a chat without files under that id opens nothing.
    for (const threadId of [unrelated.threadId, crypto.randomUUID()]) {
      expect(
        await openIncognitoChat(threadId, [], after, { previousLeadId }),
      ).toEqual([chatPass(threadId, after.leadId ?? "")]);
    }
    expect(await opens(unrelated, after)).toBe(false);
    expect(await opens(file, after)).toBe(false);

    expect(
      await openIncognitoChat(file.threadId, [], after, { previousLeadId }),
    ).toEqual([ownPass(file, before), ownPass(file, after)]);
    expect(await opens(file, after)).toBe(true);
    const metadata = await getStorageAdapter().getFileMetadata(
      file.fileId,
      file.threadId,
    );
    expect(metadata && isStorageFileOwner(metadata, after)).toBe(false);
  });

  it("records no person, and nothing once the chat has no stored file", async () => {
    const before = await newGuest();
    const file = await storeGuestFile(before);
    const second = await storeGuestFile(before, file.threadId);
    const after = await newGuest();
    await issuedPasses(file, after, await issuedPasses(file, before));

    const rows = (): Promise<Array<typeof incognitoChatViewers.$inferSelect>> =>
      db
        .select()
        .from(incognitoChatViewers)
        .where(eq(incognitoChatViewers.threadId, file.threadId));
    const [row, ...others] = await rows();
    expect(others).toEqual([]);
    expect(Object.keys(row ?? {}).toSorted()).toEqual(["threadId", "viewerKey"]);
    expect(row?.viewerKey).toMatch(/^[0-9a-f]{64}$/);

    const storage = getStorageAdapter();
    await storage.deleteFile(file.fileId, file.threadId);
    expect(await rows()).toHaveLength(1);
    expect(await opens(second, after)).toBe(true);
    await storage.deleteFile(second.fileId, file.threadId);
    expect(await rows()).toEqual([]);
  });

  it("recovers a finished video under the new guest id", async () => {
    const before = await newGuest();
    const after = await newGuest();
    const threadId = crypto.randomUUID();
    const messageId = crypto.randomUUID();
    const storage = getStorageAdapter();
    const stored = await storage.uploadFile(TINY_PNG, {
      filename: "video.mp4",
      mimeType: "video/mp4",
      threadId,
      messageId,
      leadId: before.leadId,
      fileIdPrefix: messageId.slice(0, 14),
    });
    cleanups.push(async () => {
      await storage.deleteFile(stored.fileId, threadId);
    });
    const recover = async (): Promise<number> => {
      const result = await SignedChatFileUrlsRepository.sign(
        {
          paths: [],
          incognitoVideoResults: { threadId, messageIds: [messageId] },
        },
        after,
        logger,
        defaultLocale,
        undefined,
      );
      return result.success ? (result.data.recoveredVideos?.length ?? 0) : -1;
    };
    expect(await recover()).toBe(0);
    await openIncognitoChat(
      threadId,
      [chatPass(threadId, before.leadId ?? "")],
      after,
    );
    expect(await recover()).toBe(1);
  });

  it("stays closed for a visitor who has the links but not the chat", async () => {
    const guest = await newGuest();
    const file = await storeGuestFile(guest);
    const otherChat = await storeGuestFile(guest);
    const visitor = await newGuest();
    for (const passes of [
      ["0".repeat(64)],
      [chatPass(otherChat.threadId, guest.leadId ?? "")],
      [chatPass(file.threadId, visitor.leadId ?? "")],
      [guest.leadId ?? ""],
    ]) {
      expect(await openIncognitoChat(file.threadId, passes, visitor)).toEqual([
        ownPass(file, visitor),
      ]);
    }
    expect(await opens(file, visitor)).toBe(false);
    expect(await opens(file, stranger.user)).toBe(false);
  });

  it("opens only the files of the guest id the pass names", async () => {
    const first = await newGuest();
    const second = await newGuest();
    const file = await storeGuestFile(first);
    const planted = await storeGuestFile(second, file.threadId);
    const viewer = await newGuest();
    await openIncognitoChat(
      file.threadId,
      [chatPass(file.threadId, first.leadId ?? "")],
      viewer,
    );
    expect(await opens(file, viewer)).toBe(true);
    expect(await opens(planted, viewer)).toBe(false);
  });
});

describe("chat kept on the server", () => {
  for (const root of [
    DefaultFolderId.PRIVATE,
    DefaultFolderId.BACKGROUND,
    DefaultFolderId.SHARED,
    DefaultFolderId.PUBLIC,
  ]) {
    it(`gives text and media the same answer in ${root}`, async () => {
      const threadId = await seedThread(account, {
        rootFolderId: root,
        title: `chat access ${root}`,
      });
      const file: SeededFile = await seedThreadFile(account, threadId, {
        name: "image.png",
        mimeType: "image/png",
        bytes: TINY_PNG,
      });
      cleanups.push(file.remove);
      const [thread] = await db
        .select()
        .from(chatThreads)
        .where(eq(chatThreads.id, threadId));
      expect(thread).toBeDefined();
      if (!thread) {
        return;
      }
      const otherDevice = await newGuest();
      const signedOut: JwtPayloadType = {
        isPublic: true,
        leadId: account.user.leadId,
        roles: [UserPermissionRole.PUBLIC],
      };
      const viewers: Array<[string, JwtPayloadType, boolean | null]> = [
        ["owner", account.user, true],
        [
          "owner on another device",
          { ...account.user, leadId: otherDevice.leadId },
          true,
        ],
        [
          "owner's browser after signing out",
          signedOut,
          root === DefaultFolderId.PRIVATE ||
          root === DefaultFolderId.BACKGROUND
            ? false
            : null,
        ],
        [
          "another account",
          stranger.user,
          root === DefaultFolderId.PRIVATE ||
          root === DefaultFolderId.BACKGROUND
            ? false
            : null,
        ],
        ["a visitor", otherDevice, null],
      ];
      for (const [name, viewer, expected] of viewers) {
        const text = await canReadThread(thread, viewer, logger, defaultLocale);
        const media = await ChatFileRepository.getFileSource(
          { threadId, filename: file.filename },
          viewer,
          logger,
          defaultLocale,
        );
        expect({ name, media: media !== null }).toEqual({ name, media: text });
        if (expected !== null) {
          expect({ name, text }).toEqual({ name, text: expected });
        }
      }
    });
  }
});
