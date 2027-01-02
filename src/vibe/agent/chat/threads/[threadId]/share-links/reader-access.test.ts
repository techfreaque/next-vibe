/**
 * A share link opens exactly one chat, read only, while the link works. Every
 * road a reader gets is asked here together with its closed neighbour.
 *
 * Real DB; every account created here is removed with its chats.
 */
import { randomUUID } from "node:crypto";

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { eq, inArray } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  refusalGuardPageIp,
  refusalGuardRetryAfter,
} from "next-vibe/core/route/refusal-guard";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type {
  JwtPayloadType,
  JWTPublicPayloadType,
} from "next-vibe/identity/auth/types";
import { leads } from "next-vibe/identity/lead/db";
import { LeadSource, LeadStatus } from "next-vibe/identity/lead/enum";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import {
  HTTP_CALLER_ADDRESS_HEADER,
} from "next-vibe/logger/http-client-address";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  clearLocalBroadcast,
  getLocalBroadcast,
  registerLocalBroadcast,
} from "next-vibe/realtime/core/local-broadcast";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import {
  chatMessages,
  chatThreads,
  threadShareLinkReaders,
  threadShareLinks,
} from "../../../db";
import { ThreadModerationStatus, ThreadReportReason } from "../../../enum";
import { READER_CHANNEL_CLOSED_EVENT } from "../../../moderation/public-ban/revocation";
import { canPostInThread } from "../../../permissions/permissions";
import {
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
  seedFolder,
  seedMessage,
  seedThread,
  seedThreadFile,
} from "../../../testing/e2e-seed";
import listDefinitions from "../../definition";
import { ChatFileRepository } from "../../files/[threadId]/[filename]/repository";
import signedDefinitions from "../../files/signed-urls/definition";
import mediaDefinitions from "../../media/definition";
import threadDefinitions from "../definition";
import exportDefinitions from "../export/definition";
import messageDefinitions from "../messages/[messageId]/definition";
import messagesDefinitions from "../messages/definition";
import pathDefinitions from "../messages/path/definition";
import { resolveSubscriptionChannel } from "../messages/repository/subscription-channel";
import { guestViewOfSharedAddress, onlyReadsByShareLink } from "../read-access";
import reportDefinitions from "../report/definition";
import voteDefinitions from "../vote/definition";
import shareDefinitions from "./definition";
import { scopedTranslation } from "./i18n";
import { ShareLinksRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const rootFolderId = DefaultFolderId.SHARED;
const context = { toolExecutionContext: undefined };

const roads = [
  "thread",
  "messages",
  "path",
  "export",
  "media",
  "file",
  "live",
] as const;
type Road = (typeof roads)[number];

describe("share link readers", () => {
  const stamp = randomUUID().slice(0, 8);
  let owner: E2EAccount;
  let stranger: E2EAccount;
  let guest: JWTPublicPayloadType;
  let otherGuest: JWTPublicPayloadType;
  let chat: string;
  let sibling: string;
  const files = new Map<string, string>();
  const stored: { remove: () => Promise<unknown> }[] = [];

  const newGuest = async (): Promise<JWTPublicPayloadType> => {
    const leadId = randomUUID();
    await db.insert(leads).values({
      id: leadId,
      email: null,
      businessName: "share link guest",
      country: "GLOBAL",
      language: "en",
      source: LeadSource.WEBSITE,
      status: LeadStatus.WEBSITE_USER,
    });
    return { isPublic: true, leadId, roles: [UserPermissionRole.PUBLIC] };
  };

  const newChat = async (
    root: DefaultFolderId,
    folderId?: string,
  ): Promise<string> => {
    const id = await seedThread(owner, {
      rootFolderId: root,
      title: `share ${stamp}`,
      folderId,
    });
    const file = await seedThreadFile(owner, id, {
      name: "note.png",
      mimeType: "image/png",
      bytes: Buffer.from("picture"),
    });
    stored.push(file);
    files.set(id, file.filename);
    await seedMessage(owner, id, `hello ${stamp}`, { attachment: file });
    return id;
  };

  const newLink = async (
    threadId: string,
    requireAuth = false,
  ): Promise<{ id: string; token: string }> => {
    const link = await sendTestRequest({
      ...context,
      endpoint: shareDefinitions.POST,
      urlPathParams: { threadId },
      data: { allowPosting: false, requireAuth },
      user: owner.user,
    });
    if (!link.success) {
      return expect.unreachable(link.message);
    }
    return link.data;
  };

  const open = (
    token: string,
    user: JwtPayloadType,
    headers = new Headers(),
  ): ReturnType<typeof ShareLinksRepository.open> =>
    ShareLinksRepository.open(token, user, headers, t, logger);

  /** The roads on which this person gets the chat. */
  const openRoads = async (
    threadId: string,
    user: JwtPayloadType,
  ): Promise<Road[]> => {
    const urlPathParams = { threadId };
    const [thread, messages, path, exported, media, file, live] =
      await Promise.all([
        sendTestRequest({
          ...context,
          endpoint: threadDefinitions.GET,
          urlPathParams,
          data: { rootFolderId },
          user,
        }),
        sendTestRequest({
          ...context,
          endpoint: messagesDefinitions.GET,
          urlPathParams,
          data: { rootFolderId },
          user,
        }),
        sendTestRequest({
          ...context,
          endpoint: pathDefinitions.GET,
          urlPathParams,
          data: { rootFolderId },
          user,
        }),
        sendTestRequest({
          ...context,
          endpoint: exportDefinitions.GET,
          urlPathParams,
          data: {},
          user,
        }),
        sendTestRequest({
          ...context,
          endpoint: mediaDefinitions.GET,
          data: { threadId },
          user,
        }),
        ChatFileRepository.getFileSource(
          { threadId, filename: files.get(threadId) ?? "" },
          user,
          logger,
          defaultLocale,
        ),
        resolveSubscriptionChannel({
          user,
          urlPathParams,
          logger,
          locale: defaultLocale,
        }),
      ]);
    const answered: Record<Road, boolean> = {
      thread: thread.success,
      messages: messages.success,
      path: path.success,
      export: exported.success,
      media: media.success,
      file: file !== null,
      live: live.kind === "resource",
    };
    return roads.filter((road) => answered[road]);
  };

  beforeAll(async () => {
    owner = await createE2EUser(`e2e-share-owner-${stamp}@example.invalid`);
    stranger = await createE2EUser(`e2e-share-other-${stamp}@example.invalid`);
    guest = await newGuest();
    otherGuest = await newGuest();
    const folderId = await seedFolder(owner, rootFolderId, "Family");
    chat = await newChat(rootFolderId, folderId);
    sibling = await newChat(rootFolderId, folderId);
    await db
      .update(chatThreads)
      .set({ systemPrompt: "owner only", tags: ["owner-tag"] })
      .where(eq(chatThreads.id, chat));
  });

  afterAll(async () => {
    await Promise.all(stored.map((file) => file.remove()));
    await deleteE2EUser(stranger);
    await deleteE2EUser(owner);
    await db
      .delete(leads)
      .where(inArray(leads.id, [guest.leadId, otherGuest.leadId]));
  });

  it("opens one chat for the people who opened its link, and only that", async () => {
    await newLink(sibling);
    const link = await newLink(chat);
    for (const user of [guest, stranger.user]) {
      // An existing link alone opens nothing: the address is not the secret.
      expect(await openRoads(chat, user)).toEqual([]);
      expect((await open(link.token, user)).success).toBe(true);
      expect((await open(link.token, user)).success).toBe(true);
      expect(await openRoads(chat, user)).toEqual([...roads]);
      expect(await openRoads(sibling, user)).toEqual([]);
    }
    expect(await openRoads(chat, otherGuest)).toEqual([]);
    const readers = await db
      .select()
      .from(threadShareLinkReaders)
      .where(eq(threadShareLinkReaders.shareLinkId, link.id));
    expect(readers).toHaveLength(2);
    // Who and when, nothing else about the visitor.
    expect(Object.keys(readers[0] ?? {}).toSorted()).toEqual([
      "id",
      "leadId",
      "openedAt",
      "shareLinkId",
      "userId",
    ]);

    // After the sign-in in the same browser it stays open.
    expect(
      await openRoads(chat, { ...stranger.user, leadId: guest.leadId }),
    ).toEqual([...roads]);
  });

  it("tells the page who only reads: the signed-in reader, not the owner", async () => {
    const onlyReads = (user: JwtPayloadType): Promise<boolean> =>
      onlyReadsByShareLink(chat, user, logger, defaultLocale);
    expect(await onlyReads(stranger.user)).toBe(true);
    expect(await onlyReads(owner.user)).toBe(false);
  });

  it("lets a reader read, and nothing around it", async () => {
    for (const user of [guest, stranger.user]) {
      const thread = await sendTestRequest({
        ...context,
        endpoint: threadDefinitions.GET,
        urlPathParams: { threadId: chat },
        data: { rootFolderId },
        user,
      });
      expect(thread.success && thread.data).toMatchObject({
        systemPrompt: null,
        tags: [],
        folderId: null,
        leadId: null,
        canPost: false,
      });
      const [row] = await db
        .select()
        .from(chatThreads)
        .where(eq(chatThreads.id, chat));
      if (!row) {
        return expect.unreachable("chat is missing");
      }
      expect(
        await canPostInThread(user, row, null, logger, defaultLocale),
      ).toBe(false);

      const support = await sendTestRequest({
        ...context,
        endpoint: threadDefinitions.PATCH,
        urlPathParams: { threadId: chat },
        data: { title: "mine now", rootFolderId },
        user,
      });
      expect(support.success).toBe(false);
      const removed = await sendTestRequest({
        ...context,
        endpoint: threadDefinitions.DELETE,
        urlPathParams: { threadId: chat },
        data: { rootFolderId },
        user,
      });
      expect(removed.success).toBe(false);
      const list = await sendTestRequest({
        ...context,
        endpoint: listDefinitions.GET,
        data: { rootFolderId, page: 1, limit: 50 },
        user,
      });
      expect(
        list.success ? list.data.threads.map(({ id }) => id) : [],
      ).not.toContain(chat);
    }
    const vote = await sendTestRequest({
      ...context,
      endpoint: voteDefinitions.POST,
      urlPathParams: { threadId: chat },
      data: { vote: "up" },
      user: stranger.user,
    });
    expect(vote.success).toBe(false);
    const links = await sendTestRequest({
      ...context,
      endpoint: shareDefinitions.GET,
      urlPathParams: { threadId: chat },
      user: stranger.user,
    });
    expect(links.success).toBe(false);
    const [message] = await db
      .select({ id: chatMessages.id })
      .from(chatMessages)
      .where(eq(chatMessages.threadId, chat));
    const edited = await sendTestRequest({
      ...context,
      endpoint: messageDefinitions.PATCH,
      urlPathParams: { threadId: chat, messageId: message?.id ?? "" },
      data: { content: "changed", rootFolderId },
      user: stranger.user,
    });
    expect(edited.success).toBe(false);
  });

  it("gives a reader no file link that outlives the share link", async () => {
    const path = `/api/${defaultLocale}/vibe/agent/chat/threads/files/${chat}/${files.get(chat)}`;
    const signedFor = async (
      user: JwtPayloadType,
    ): Promise<{ signed: number; refused: number }> => {
      const answer = await sendTestRequest({
        ...context,
        endpoint: signedDefinitions.POST,
        data: { paths: [path] },
        user,
      });
      return answer.success
        ? {
            signed: answer.data.urls.length,
            refused: answer.data.refusedPaths?.length ?? 0,
          }
        : expect.unreachable(answer.message);
    };
    expect(await signedFor(guest)).toEqual({ signed: 0, refused: 0 });
    expect(await signedFor(otherGuest)).toEqual({ signed: 0, refused: 1 });
    expect(await signedFor(owner.user)).toEqual({ signed: 1, refused: 0 });
  });

  it("opens of a helper's chat only the files the shared chat shows", async () => {
    const helper = await newChat(DefaultFolderId.BACKGROUND);
    await db
      .update(chatThreads)
      .set({ parentThreadId: chat })
      .where(eq(chatThreads.id, helper));
    const read = (): Promise<boolean> =>
      ChatFileRepository.getFileSource(
        { threadId: helper, filename: files.get(helper) ?? "" },
        guest,
        logger,
        defaultLocale,
      ).then((source) => source !== null);
    expect(await openRoads(helper, guest)).toEqual([]);
    expect(await read()).toBe(false);
    await seedMessage(
      owner,
      chat,
      `![](/api/${defaultLocale}/vibe/agent/chat/threads/files/${helper}/${files.get(helper)})`,
    );
    expect(await read()).toBe(true);
    expect(await openRoads(helper, guest)).toEqual(["file"]);
  });

  it("ends at once when the link is switched off, and tells open pages", async () => {
    const link = await newLink(chat);
    await open(link.token, otherGuest);
    expect(await openRoads(chat, otherGuest)).toEqual([...roads]);

    const events: { event: string; text: string }[] = [];
    const previous = getLocalBroadcast();
    registerLocalBroadcast({
      broadcastToAll: (_channel, event, data) => {
        events.push({ event, text: JSON.stringify(data) });
      },
      broadcastBatch: () => undefined,
      closeConnectorSocket: () => undefined,
      isChannelLive: () => true,
    });
    try {
      const revoked = await sendTestRequest({
        ...context,
        endpoint: shareDefinitions.DELETE,
        urlPathParams: { threadId: chat },
        data: { linkId: link.id },
        user: owner.user,
      });
      expect(revoked.success).toBe(true);
    } finally {
      if (previous) {
        registerLocalBroadcast(previous);
      } else {
        clearLocalBroadcast();
      }
    }
    expect(
      events.some(
        ({ event, text }) =>
          event === READER_CHANNEL_CLOSED_EVENT && text.includes(chat),
      ),
    ).toBe(true);
    expect(await openRoads(chat, otherGuest)).toEqual([]);
    // The readers of the other link stay.
    expect(await openRoads(chat, guest)).toEqual([...roads]);
  });

  it("asks a guest to sign in when the link says so", async () => {
    const id = await newChat(rootFolderId);
    const link = await newLink(id, true);
    const asGuest = await open(link.token, guest);
    expect(asGuest.success && asGuest.data.needsSignIn).toBe(true);
    expect(await openRoads(id, guest)).toEqual([]);
    const signedIn = await open(link.token, stranger.user);
    expect(signedIn.success && signedIn.data.needsSignIn).toBe(false);
    expect(await openRoads(id, stranger.user)).toEqual([...roads]);
  });

  it("closes with the move out of the folder and by moderation, and a new share gets a new address", async () => {
    const id = await newChat(rootFolderId);
    const { token } = await newLink(id);
    await open(token, guest);
    await db
      .update(chatThreads)
      .set({ moderationStatus: ThreadModerationStatus.REMOVED })
      .where(eq(chatThreads.id, id));
    expect(await openRoads(id, guest)).toEqual([]);
    const hidden = await open(token, otherGuest);
    await db
      .update(chatThreads)
      .set({ moderationStatus: ThreadModerationStatus.VISIBLE })
      .where(eq(chatThreads.id, id));
    expect(await openRoads(id, guest)).toEqual([...roads]);

    const move = async (to: DefaultFolderId): Promise<void> => {
      const moved = await sendTestRequest({
        ...context,
        endpoint: threadDefinitions.PATCH,
        urlPathParams: { threadId: id },
        data: { rootFolderId: to, folderId: null },
        user: owner.user,
      });
      expect(moved.success, JSON.stringify(moved)).toBe(true);
    };
    await move(DefaultFolderId.PRIVATE);
    expect(await openRoads(id, guest)).toEqual([]);
    const refused = await sendTestRequest({
      ...context,
      endpoint: shareDefinitions.POST,
      urlPathParams: { threadId: id },
      data: { allowPosting: false, requireAuth: false },
      user: owner.user,
    });
    // Says why: a bare "forbidden" got the same call asked again.
    expect(!refused.success && refused.message).toBe(
      t("post.errors.forbidden.sharedFolderOnly"),
    );
    const asPrivate = await open(token, otherGuest);
    await move(rootFolderId);
    expect(await openRoads(id, guest)).toEqual([]);

    // Hidden, private, revoked and never issued: one answer.
    const answers = [
      hidden,
      asPrivate,
      await open(token, otherGuest),
      await open(randomUUID(), otherGuest),
    ];
    for (const answer of answers) {
      expect(JSON.stringify(answer)).toBe(JSON.stringify(answers[0]));
      expect(!answer.success && answer.errorType).toBe(
        ErrorResponseTypes.NOT_FOUND,
      );
    }
  });

  it("answers the plain address of a shared chat like one that never existed", async () => {
    const id = await newChat(rootFolderId);
    const read = async (
      threadId: string,
    ): Promise<{ message?: string; errorType?: string }> => {
      const answer = await sendTestRequest({
        ...context,
        endpoint: messagesDefinitions.GET,
        urlPathParams: { threadId },
        data: { rootFolderId },
        user: stranger.user,
      });
      return answer.success
        ? {}
        : { message: answer.message, errorType: answer.errorType.errorKey };
    };
    const foreign = await read(id);
    expect(foreign.errorType).toBe(ErrorResponseTypes.NOT_FOUND.errorKey);
    expect(await read(randomUUID())).toEqual(foreign);
    expect(await guestViewOfSharedAddress(id, guest)).toBe("missing");
    expect(await guestViewOfSharedAddress(randomUUID(), guest)).toBe("missing");
    expect(await guestViewOfSharedAddress(chat, guest)).toBe("open");
  });

  it("lets a reader report the chat, nobody else", async () => {
    const report = async (user: JwtPayloadType): Promise<boolean> => {
      const answer = await sendTestRequest({
        ...context,
        endpoint: reportDefinitions.POST,
        urlPathParams: { threadId: chat },
        data: { reason: ThreadReportReason.SPAM },
        user,
      });
      return answer.success;
    };
    expect(await report(otherGuest)).toBe(false);
    expect(await report(guest)).toBe(true);
  });

  it("refuses a link that lets people write", async () => {
    const before = await db.$count(
      threadShareLinks,
      eq(threadShareLinks.threadId, chat),
    );
    const refused = await sendTestRequest({
      ...context,
      endpoint: shareDefinitions.POST,
      urlPathParams: { threadId: chat },
      data: { allowPosting: true, requireAuth: false },
      user: owner.user,
    });
    expect(!refused.success && refused.message).toBe(
      t("post.errors.forbidden.readOnly"),
    );
    expect(
      await db.$count(threadShareLinks, eq(threadShareLinks.threadId, chat)),
    ).toBe(before);
  });

  it("slows one address that guesses tokens", async () => {
    const { token } = await newLink(chat);
    const address = (ip: string): Headers =>
      new Headers({ [HTTP_CALLER_ADDRESS_HEADER]: `ha-edge:${ip}` });
    const guessing = address("203.0.113.77");
    expect(refusalGuardPageIp(guessing)).toBe("203.0.113.77");
    for (let guess = 0; guess < 16; guess++) {
      await open(randomUUID(), otherGuest, guessing);
    }
    expect(refusalGuardRetryAfter("203.0.113.77")).toBeGreaterThan(0);
    // Even the right token gets the answer of a wrong one now.
    expect((await open(token, otherGuest, guessing)).success).toBe(false);
    expect(
      (await open(token, otherGuest, address("203.0.113.78"))).success,
    ).toBe(true);
  });
});
