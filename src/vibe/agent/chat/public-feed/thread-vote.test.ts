import { expect, it } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { ChatMessageRole } from "../enum";
import {
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
  seedMessage,
  seedPublicChatConsent,
  seedThread,
} from "../testing/e2e-seed";
import messagesVotes from "../threads/[threadId]/messages/[messageId]/vote/definition";
import threadVotes, { type ThreadVoteDirection } from "../threads/[threadId]/vote/definition";
import feedEndpoints, { FeedSortMode, type PublicFeedGetRequestOutput } from "./definition";

it("keeps thread votes independent and ranks public threads by all votes", async () => {
  const stamp = `thread-vote-${crypto.randomUUID()}`;
  const accounts: E2EAccount[] = [];
  const rootFolderId = DefaultFolderId.PUBLIC;

  try {
    for (const name of ["first", "second"]) {
      accounts.push(await createE2EUser(`${stamp}-${name}@example.invalid`));
    }
    const [first, second] = accounts;
    await seedPublicChatConsent(first);
    const firstThread = await seedThread(first, { rootFolderId, title: `${stamp} first`, published: true });
    const opener = await seedMessage(first, firstThread, "A user message");
    const assistant = await seedMessage(first, firstThread, "An AI reply", { parentId: opener, role: ChatMessageRole.ASSISTANT });
    const secondThread = await seedThread(second, { rootFolderId, title: `${stamp} second`, published: true });

    const vote = (account: E2EAccount, direction: ThreadVoteDirection, threadId = firstThread) =>
      sendTestRequest({
        endpoint: threadVotes.POST,
        toolExecutionContext: undefined,
        user: account.user,
        urlPathParams: { threadId },
        data: { vote: direction },
      });
    const readFeed = (account: E2EAccount, sortMode: PublicFeedGetRequestOutput["sortMode"] = FeedSortMode.TOP) =>
      sendTestRequest({
        endpoint: feedEndpoints.GET,
        toolExecutionContext: undefined,
        user: account.user,
        data: { sortMode, search: stamp, page: 1, limit: 1, needsReply: undefined },
      });

    expect(await vote(second, "up")).toMatchObject({
      success: false,
      errorType: { errorKey: ErrorResponseTypes.PUBLIC_RULES_CONSENT_REQUIRED.errorKey },
    });
    await seedPublicChatConsent(second);

    const concurrentVotes = await Promise.all([vote(first, "up"), vote(second, "up")]);
    for (const result of concurrentVotes) {
      expect(result.success, JSON.stringify(result)).toBe(true);
    }
    expect(await vote(first, "up")).toMatchObject({
      success: true, data: { upvotes: 2, downvotes: 0, userVote: "up" },
    });
    expect(await vote(second, "down")).toMatchObject({
      success: true, data: { upvotes: 1, downvotes: 1, userVote: "down" },
    });
    expect(await vote(second, "up", secondThread)).toMatchObject({
      success: true, data: { upvotes: 1, downvotes: 0, userVote: "up" },
    });
    expect(await readFeed(first)).toMatchObject({
      success: true, data: { items: [{ id: secondThread, score: 1, userVote: null }] },
    });

    for (const messageId of [opener, assistant]) {
      expect(await sendTestRequest({
        endpoint: messagesVotes.POST,
        toolExecutionContext: undefined,
        user: second.user,
        urlPathParams: { threadId: firstThread, messageId },
        data: { vote: "up", rootFolderId },
      })).toMatchObject({
        success: true, data: { upvotes: 1, downvotes: 0, userVote: "up" },
      });
    }

    for (const sortMode of [FeedSortMode.TOP, FeedSortMode.HOT, FeedSortMode.RISING]) {
      expect(await readFeed(second, sortMode)).toMatchObject({
        success: true, data: { items: [{ id: firstThread, upvotes: 3, downvotes: 1, score: 2, userVote: "down" }] },
      });
    }
    expect(await sendTestRequest({
      endpoint: threadVotes.GET,
      toolExecutionContext: undefined,
      user: first.user,
      urlPathParams: { threadId: firstThread },
    })).toMatchObject({
      success: true, data: { upvotes: 1, downvotes: 1, userVote: "up" },
    });
    expect(await vote(second, "remove")).toMatchObject({
      success: true, data: { upvotes: 1, downvotes: 0, userVote: "none" },
    });
    expect(await readFeed(second)).toMatchObject({
      success: true, data: { items: [{ id: firstThread, score: 3, userVote: null }] },
    });

    const privateThread = await seedThread(first, {
      rootFolderId: DefaultFolderId.PRIVATE, title: stamp,
    });
    expect(await vote(second, "up", privateThread)).toMatchObject({
      success: false, errorType: ErrorResponseTypes.NOT_FOUND,
    });
    expect(await vote(first, "up", privateThread)).toMatchObject({
      success: true, data: { upvotes: 1, downvotes: 0, userVote: "up" },
    });
  } finally {
    for (const account of accounts) {
      await deleteE2EUser(account);
    }
  }
}, 60_000);
