import { expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import {
  PUBLIC_RULES_VERSION,
  UNCENSORED_CONSENT_VERSION,
} from "../../models/uncensored-consent/constants";
import { chatMessages } from "../db";
import { ChatMessageRole } from "../enum";
import {
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
  seedMessage,
  seedThread,
} from "../testing/e2e-seed";
import voteEndpoints from "../threads/[threadId]/messages/[messageId]/vote/definition";
import messagesEndpoints from "../threads/[threadId]/messages/definition";
import feedEndpoints, { FeedSortMode } from "./definition";

it("ranks public threads by their first user message and returns each viewer's own vote", async () => {
  const stamp = `opening-vote-${crypto.randomUUID()}`;
  const accounts: E2EAccount[] = [];
  const rootFolderId = DefaultFolderId.PUBLIC;

  try {
    for (const name of ["first", "second"]) {
      accounts.push(await createE2EUser(`${stamp}-${name}@example.invalid`));
    }
    const [first, second] = accounts;
    for (const account of accounts) {
      await db.update(users).set({
        uncensoredConsentAt: new Date(),
        uncensoredConsentVersion: UNCENSORED_CONSENT_VERSION,
        publicRulesAcceptedAt: new Date(),
        publicRulesVersion: PUBLIC_RULES_VERSION,
      }).where(eq(users.id, account.user.id));
    }
    const firstThread = await seedThread(first, { rootFolderId, title: `${stamp} first`, published: true });
    const earlierAssistant = await seedMessage(first, firstThread, "An earlier AI post", { role: ChatMessageRole.ASSISTANT });
    const opener = await seedMessage(first, firstThread, "Opening user message", { parentId: earlierAssistant });
    const secondThread = await seedThread(second, { rootFolderId, title: `${stamp} second`, published: true });
    const secondOpener = await seedMessage(second, secondThread, "Opening user message");
    const popularReply = await seedMessage(second, secondThread, "Popular follow-up", { parentId: secondOpener });
    await db.update(chatMessages).set({ upvotes: 100 }).where(eq(chatMessages.id, popularReply));

    const vote = (account: E2EAccount, direction: "up" | "down" | "remove") =>
      sendTestRequest({
        endpoint: voteEndpoints.POST,
        toolExecutionContext: undefined,
        user: account.user,
        urlPathParams: { threadId: firstThread, messageId: opener },
        data: { rootFolderId, vote: direction },
      });
    const readFeed = (account: E2EAccount) =>
      sendTestRequest({
        endpoint: feedEndpoints.GET,
        toolExecutionContext: undefined,
        user: account.user,
        data: { sortMode: FeedSortMode.TOP, search: stamp, page: 1, limit: 1, needsReply: undefined },
      });

    const votes = await Promise.all([vote(first, "up"), vote(second, "up")]);
    for (const result of votes) {
      expect(result.success, JSON.stringify(result)).toBe(true);
    }

    for (const account of accounts) {
      const feed = await readFeed(account);
      expect(feed).toMatchObject({
        success: true,
        data: { items: [{ id: firstThread, openingMessageId: opener, upvotes: 2, downvotes: 0, score: 2, userVote: "up" }] },
      });
    }

    expect(await vote(second, "down")).toMatchObject({
      success: true,
      data: { upvotes: 1, downvotes: 1, userVote: "down" },
    });
    const messages = await sendTestRequest({
      endpoint: messagesEndpoints.GET,
      toolExecutionContext: undefined,
      user: second.user,
      urlPathParams: { threadId: firstThread },
      data: { rootFolderId },
    });
    expect(messages.success, JSON.stringify(messages)).toBe(true);
    if (messages.success) {
      expect(messages.data.messages.find(({ id }) => id === opener)).toMatchObject({
        upvotes: 1,
        downvotes: 1,
      });
    }

    expect(await vote(second, "remove")).toMatchObject({
      success: true,
      data: { upvotes: 1, downvotes: 0, userVote: "none" },
    });
    expect(await readFeed(second)).toMatchObject({
      success: true,
      data: { items: [{ id: firstThread, score: 1, userVote: null }] },
    });
    expect(await readFeed(first)).toMatchObject({
      success: true,
      data: { items: [{ id: firstThread, score: 1, userVote: "up" }] },
    });

    await db.update(users).set({ publicRulesAcceptedAt: null }).where(eq(users.id, second.user.id));
    expect(await vote(second, "up")).toMatchObject({
      success: false,
      errorType: { errorKey: ErrorResponseTypes.PUBLIC_RULES_CONSENT_REQUIRED.errorKey },
    });
  } finally {
    for (const account of accounts) {
      await deleteE2EUser(account);
    }
  }
}, 60_000);
