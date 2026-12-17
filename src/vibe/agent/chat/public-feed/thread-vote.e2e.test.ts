import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe, expect } from "vitest";

import {
  createE2EUser,
  deleteE2EUser,
  seedMessage,
  seedPublicChatConsent,
  seedThread,
  signInAs,
  suppressOnboarding,
} from "../testing/e2e-seed";
import messageVotes from "../threads/[threadId]/messages/[messageId]/vote/definition";
import { scopedTranslation as messagesTranslation } from "../threads/[threadId]/messages/i18n";
import threadVotes from "../threads/[threadId]/vote/definition";
import { scopedTranslation as voteTranslation } from "../threads/[threadId]/vote/i18n";
import { scopedTranslation } from "./i18n";

describe("E2E: public thread votes", () => {
  const e2e = useE2E("agent/chat/public-feed/thread-vote");
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const { t: tMessage } = messagesTranslation.scopedT(defaultLocale);
  const { t: tVote } = voteTranslation.scopedT(defaultLocale);

  e2e.it("shares thread votes between the card and header while public messages retain their own votes", async (fixtures) => {
    const { capture, cleanup, context, page, uniqueEmail } = fixtures;
    const accounts = [];
    for (const name of ["first", "second"]) {
      const account = await createE2EUser(uniqueEmail(name));
      cleanup(() => deleteE2EUser(account));
      await seedPublicChatConsent(account);
      accounts.push(account);
    }
    const [first, second] = accounts;
    const rootFolderId = DefaultFolderId.PUBLIC;
    const title = `Thread vote ${crypto.randomUUID()}`;
    const opener = `First message of ${title}`;
    const threadId = await seedThread(first, { rootFolderId, title, published: true });
    await seedMessage(first, threadId, opener);
    await suppressOnboarding(context);

    const card = page.getByTestId("public-feed-thread").filter({ hasText: title });
    const up = card.getByRole("button", { name: tVote("threadVote.up") });
    const down = card.getByRole("button", { name: tVote("threadVote.down") });
    const feedPath = `/threads/${rootFolderId}`;

    async function findCard(): Promise<void> {
      await page.getByPlaceholder(t("get.search.description")).fill(title);
      await card.waitFor();
    }

    await signInAs(fixtures, first);
    await fixtures.goto(feedPath);
    await findCard();
    const feedUrl = page.url();
    await up.focus();
    expect((await capture(threadVotes.POST, () => up.press("Enter"))).response).toMatchObject({
      success: true, data: { upvotes: 1, downvotes: 0, userVote: "up" },
    });
    expect(page.url()).toBe(feedUrl);

    await card.getByRole("button", { name: title, exact: true }).click();
    await page.getByText(opener, { exact: true }).waitFor();
    await page.getByRole("button", { name: tVote("threadVote.up"), pressed: true }).waitFor();
    const userMessageUp = page.getByRole("button", { name: tMessage("widget.flatView.actions.upvote"), pressed: false }).first();
    expect((await capture(messageVotes.POST, () => userMessageUp.click())).response).toMatchObject({
      success: true, data: { upvotes: 1, downvotes: 0, userVote: "up" },
    });

    await fixtures.goto(feedPath);
    await findCard();
    expect(await up.getAttribute("aria-pressed")).toBe("true");
    const score = card.getByRole("status");
    expect(await score.textContent()).toBe("2");
    expect(await score.getAttribute("title")).toBe(tVote("threadVote.combinedScore"));
    await page.screenshot({ path: ".tmp/public-thread-vote-card.png" });

    await page.goto(new URL("/robots.txt", feedUrl).href);
    await context.clearCookies();
    await signInAs(fixtures, second);
    await fixtures.goto(feedPath);
    await findCard();
    expect(await up.getAttribute("aria-pressed")).toBe("false");
    expect((await capture(threadVotes.POST, () => down.click())).response).toMatchObject({
      success: true, data: { upvotes: 1, downvotes: 1, userVote: "down" },
    });
    expect(page.url()).toBe(feedUrl);
    await page.reload();
    await findCard();
    expect(await down.getAttribute("aria-pressed")).toBe("true");
    expect(await score.textContent()).toBe("1");

    await card.getByRole("button", { name: title, exact: true }).click();
    await page.getByRole("button", { name: tVote("threadVote.down"), pressed: true }).waitFor();
    expect((await capture(threadVotes.POST, () =>
      page.getByRole("button", { name: tVote("threadVote.down"), pressed: true }).click(),
    )).response).toMatchObject({
      success: true, data: { upvotes: 1, downvotes: 0, userVote: "none" },
    });
    await page.screenshot({ path: ".tmp/public-thread-vote-header.png" });
    await fixtures.goto(feedPath);
    await findCard();
    expect(await down.getAttribute("aria-pressed")).toBe("false");
    expect(await score.textContent()).toBe("2");
  });
});
