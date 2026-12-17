import { expect, it } from "bun:test";
import { eq, inArray } from "drizzle-orm";
import {
  DefaultFolderId,
  makeHeadlessContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  buildUserWsChannel,
  buildWsChannel,
} from "next-vibe/realtime/core/channel";
import { authorizeWsChannel } from "next-vibe/realtime/server/ws-channel-auth";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { ChatModelId } from "../../../ai-stream/models";
import { scopedTranslation as streamTranslation } from "../../../ai-stream/stream/i18n";
import { ChatStreamRepository } from "../../../ai-stream/stream/repository";
import consent from "../../../models/uncensored-consent/definition";
import { ChatMessageRole } from "../../enum";
import feed, { FeedSortMode } from "../../public-feed/definition";
import {
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
  promotePublicChatTestAdmin,
  seedPublicChatConsent,
  seedThread,
} from "../../testing/e2e-seed";
import messages from "../../threads/[threadId]/messages/definition";
import votes from "../../threads/[threadId]/vote/definition";
import { chatPublicBans } from "./db";
import moderation from "./definition";
import { PublicBanActor, PublicBanReason } from "./enum";

it("applies and audits a public-only ban, rejects writes with attachments, and restores access after lift", async () => {
  const stamp = crypto.randomUUID();
  const accounts: E2EAccount[] = [];
  const createAccount = async (
    label: string,
    address = `public-ban-${stamp}-${label}@example.invalid`,
  ): Promise<E2EAccount> => {
    const account = await createE2EUser(address);
    accounts.push(account);
    await seedPublicChatConsent(account);
    return account;
  };
  try {
    const moderator = await createAccount("moderator");
    const author = await createAccount("author");
    const banned = await createAccount(
      "target",
      `test.public.ban.${stamp}@gmail.com`,
    );
    const linked = await createAccount(
      "linked",
      `testpublicban${stamp}+alias@googlemail.com`,
    );
    const admin = await promotePublicChatTestAdmin(moderator);

    const rootFolderId = DefaultFolderId.PUBLIC;
    const user = banned.user;
    const publicThread = await seedThread(author, {
      rootFolderId,
      title: stamp,
      published: true,
    });
    const privateThread = await seedThread(banned, {
      rootFolderId: DefaultFolderId.PRIVATE,
      title: stamp,
    });
    const sharedThread = await seedThread(author, {
      rootFolderId: DefaultFolderId.SHARED,
      title: stamp,
    });
    const ownSharedThread = await seedThread(banned, {
      rootFolderId: DefaultFolderId.SHARED,
      title: stamp,
    });
    const common = { user, toolExecutionContext: undefined };
    const logger = createEndpointLogger(false, defaultLocale);
    const subscribe = (
      threadId: string,
      ownerChannel = false,
    ): ReturnType<typeof authorizeWsChannel> => {
      const endpoint = messages.GET;
      const urlPathParams = { threadId };
      const requestData = { rootFolderId: DefaultFolderId.PRIVATE };
      const channel = ownerChannel
        ? buildUserWsChannel(
            endpoint,
            user.id,
            urlPathParams,
            requestData,
            logger,
          )
        : buildWsChannel(endpoint, urlPathParams, requestData, logger);
      return authorizeWsChannel(
        user,
        channel,
        {
          endpointPath: endpoint.path,
          method: endpoint.method,
          urlPathParams,
          requestData,
        },
        logger,
        defaultLocale,
      );
    };
    const moderationRequest = {
      accountId: user.id,
      reason: PublicBanReason.SPAM,
      note: "Disposable moderation test",
      includeLinkedAccounts: true,
    };
    const read = (
      threadId: string,
    ): ReturnType<typeof sendTestRequest<typeof messages.GET>> =>
      sendTestRequest({
        ...common,
        endpoint: messages.GET,
        urlPathParams: { threadId },
        data: { rootFolderId: DefaultFolderId.PRIVATE },
      });
    const post = (
      threadId: string,
    ): ReturnType<typeof sendTestRequest<typeof messages.POST>> =>
      sendTestRequest({
        ...common,
        endpoint: messages.POST,
        urlPathParams: { threadId },
        data: {
          rootFolderId: DefaultFolderId.PRIVATE,
          role: ChatMessageRole.USER,
          content: stamp,
        },
      });
    const vote = (): ReturnType<typeof sendTestRequest<typeof votes.POST>> =>
      sendTestRequest({
        ...common,
        endpoint: votes.POST,
        urlPathParams: { threadId: publicThread },
        data: { vote: "up" },
      });
    const readFeed = (): ReturnType<typeof sendTestRequest<typeof feed.GET>> =>
      sendTestRequest({
        ...common,
        endpoint: feed.GET,
        data: {
          sortMode: FeedSortMode.HOT,
          search: stamp,
          page: 1,
          limit: 10,
          needsReply: undefined,
        },
      });

    expect(
      await sendTestRequest({
        ...common,
        endpoint: moderation.POST,
        data: moderationRequest,
      }),
    ).toMatchObject({ success: false });
    expect((await read(publicThread)).success).toBe(true);
    expect((await vote()).success).toBe(true);
    expect(await subscribe(publicThread)).toMatchObject({
      allowed: true,
      publicFolderRestricted: true,
    });

    const applied = await sendTestRequest({
      ...common,
      user: admin,
      endpoint: moderation.POST,
      data: moderationRequest,
    });
    expect(applied.success, JSON.stringify(applied)).toBe(true);
    if (!applied.success) {
      return;
    }
    const banId = applied.data.id;
    const history = (): ReturnType<
      typeof sendTestRequest<typeof moderation.GET>
    > =>
      sendTestRequest({
        ...common,
        user: admin,
        endpoint: moderation.GET,
        data: { accountId: user.id },
      });
    expect(await history()).toMatchObject({
      success: true,
      data: {
        bans: [
          {
            id: banId,
            accountIds: [user.id, linked.user.id].toSorted(),
            reason: PublicBanReason.SPAM,
            bannedByRole: PublicBanActor.ADMIN,
            liftedAt: null,
          },
        ],
      },
    });
    expect(
      await sendTestRequest({ ...common, endpoint: consent.GET }),
    ).toMatchObject({
      success: true,
      data: { consented: true, publicBanReason: PublicBanReason.SPAM },
    });
    const denial = { success: false, errorType: ErrorResponseTypes.FORBIDDEN };
    const upload = await ChatStreamRepository.start({
      user,
      locale: defaultLocale,
      logger,
      t: streamTranslation.scopedT(defaultLocale).t,
      toolExecutionContext: makeHeadlessContext(undefined, publicThread, "UTC"),

      data: {
        operation: "send",
        rootFolderId: DefaultFolderId.PRIVATE,
        subFolderId: null,
        threadId: publicThread,
        userMessageId: crypto.randomUUID(),
        parentMessageId: null,
        content: stamp,
        role: ChatMessageRole.USER,
        model: ChatModelId.GPT_6_LUNA,
        skill: "default",
        favoriteConfig: null,
        toolConfirmations: null,
        messageHistory: [],
        attachments: [new File(["test"], "test.txt", { type: "text/plain" })],
        resumeToken: null,
        voiceMode: { enabled: false },
        audioInput: { file: null },
        timezone: "UTC",
        executionContext: { mode: "local" },
      },
    });
    for (const result of [
      await readFeed(),
      await read(publicThread),
      await post(publicThread),
      await read(sharedThread),
      await vote(),
      upload,
    ]) {
      expect(result).toMatchObject(denial);
    }
    expect(await subscribe(publicThread)).toMatchObject({
      allowed: false,
      reason: "resource-denied",
    });
    expect(await subscribe(sharedThread)).toMatchObject({
      allowed: false,
      reason: "resource-denied",
    });
    expect(await subscribe(privateThread, true)).toMatchObject({
      allowed: true,
    });
    for (const threadId of [privateThread, ownSharedThread]) {
      expect((await post(threadId)).success).toBe(true);
      expect((await read(threadId)).success).toBe(true);
    }
    expect(
      await sendTestRequest({
        ...common,
        user: linked.user,
        endpoint: consent.GET,
      }),
    ).toMatchObject({
      success: true,
      data: { publicBanReason: PublicBanReason.SPAM },
    });

    expect(
      await sendTestRequest({
        ...common,
        endpoint: moderation.PATCH,
        data: { banId },
      }),
    ).toMatchObject({ success: false });
    expect(
      await sendTestRequest({
        ...common,
        user: admin,
        endpoint: moderation.PATCH,
        data: { banId },
      }),
    ).toMatchObject({ success: true });
    expect(await history()).toMatchObject({
      success: true,
      data: {
        bans: [
          {
            id: banId,
            liftedById: admin.id,
            liftedByRole: PublicBanActor.ADMIN,
          },
        ],
      },
    });
    for (const result of [
      await readFeed(),
      await read(publicThread),
      await post(publicThread),
      await vote(),
    ]) {
      expect(result.success, JSON.stringify(result)).toBe(true);
    }
    const expiring = await sendTestRequest({
      ...common,
      user: admin,
      endpoint: moderation.POST,
      data: { ...moderationRequest, until: new Date(Date.now() + 60_000) },
    });
    expect(expiring.success, JSON.stringify(expiring)).toBe(true);
    if (expiring.success) {
      expect(await read(publicThread)).toMatchObject(denial);
      await db
        .update(chatPublicBans)
        .set({ until: new Date(0) })
        .where(eq(chatPublicBans.id, expiring.data.id));
      expect((await read(publicThread)).success).toBe(true);
    }
  } finally {
    if (accounts.length) {
      await db.delete(chatPublicBans).where(
        inArray(
          chatPublicBans.subjectId,
          accounts.map(({ user }) => user.id),
        ),
      );
    }
    for (const account of accounts.toReversed()) {
      await deleteE2EUser(account);
    }
  }
}, 60_000);
