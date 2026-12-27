import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { createEndpointLogger } from "next-vibe/logger/server";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { buildKey } from "next-vibe/unified-ui/hooks/query-key-builder";
import { describe, expect } from "vitest";

import { ChatMessageRole } from "../../../enum";
import {
  chatReady,
  createE2EUser,
  deleteE2EUser,
  seedMessage,
  seedThread,
  signInAs,
  suppressOnboarding,
} from "../../../testing/e2e-seed";
import voteEndpoints from "./[messageId]/vote/definition";
import messagesEndpoints from "./definition";
import { scopedTranslation } from "./i18n";

describe("E2E: message vote after cache eviction", () => {
  const e2e = useE2E("agent/chat/message-vote-cache");

  e2e.it("votes on the displayed message after its cache entry is evicted", async (fixtures) => {
    const { capture, cleanup, context, gotoReady, page, uniqueEmail } = fixtures;
    const customer = await createE2EUser(uniqueEmail("message-vote"));
    cleanup(() => deleteE2EUser(customer));
    const rootFolderId = DefaultFolderId.PRIVATE;
    const threadId = await seedThread(customer, { rootFolderId, title: "Message vote" });
    const parentId = await seedMessage(customer, threadId, "A voting fixture");
    const answer = "An answer with a vote button";
    await seedMessage(customer, threadId, answer, {
      parentId,
      role: ChatMessageRole.ASSISTANT,
    });
    await signInAs(fixtures, customer);
    await suppressOnboarding(context);
    await gotoReady(`/threads/${rootFolderId}/${threadId}`, chatReady(page));
    await page.getByText(answer, { exact: true }).waitFor();

    const key = buildKey(
      "query",
      messagesEndpoints.GET,
      { threadId },
      createEndpointLogger(false, defaultLocale),
      { rootFolderId },
    );
    const { t } = scopedTranslation.scopedT(defaultLocale);
    const up = page.getByTitle(t("widget.common.assistantMessageActions.upvote"));
    const result = await capture(voteEndpoints.POST, async () => {
      const evicted = await up.evaluate((button, queryKey) => {
        const client = globalThis.__vibeQueryClient;
        if (!(button instanceof HTMLButtonElement) || !client?.getQueryData([queryKey])) {
          return false;
        }
        client.removeQueries({ queryKey: [queryKey], exact: true });
        button.click();
        return true;
      }, key);
      expect(evicted).toBe(true);
    });
    expect(result.response).toMatchObject({
      success: true,
      data: { upvotes: 1, downvotes: 0, userVote: "up" },
    });
  });
});
