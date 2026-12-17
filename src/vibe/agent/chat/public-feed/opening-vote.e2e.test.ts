import { eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe, expect } from "vitest";

import {
  PUBLIC_RULES_VERSION,
  UNCENSORED_CONSENT_VERSION,
} from "../../models/uncensored-consent/constants";
import {
  createE2EUser,
  deleteE2EUser,
  seedMessage,
  seedThread,
  signInAs,
  suppressOnboarding,
} from "../testing/e2e-seed";
import voteEndpoints from "../threads/[threadId]/messages/[messageId]/vote/definition";
import { scopedTranslation as messagesTranslation } from "../threads/[threadId]/messages/i18n";
import { scopedTranslation } from "./i18n";

describe("E2E: public thread opening vote", () => {
  const e2e = useE2E("agent/chat/public-feed/opening-vote");
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const { t: tMessage } = messagesTranslation.scopedT(defaultLocale);

  e2e.it("two accounts vote from the card and keep their own state after reload", async (fixtures) => {
    const { capture, cleanup, context, page, uniqueEmail } = fixtures;
    const accounts = [];
    for (const name of ["first", "second"]) {
      const account = await createE2EUser(uniqueEmail(name));
      cleanup(() => deleteE2EUser(account));
      await db.update(users).set({
        uncensoredConsentAt: new Date(),
        uncensoredConsentVersion: UNCENSORED_CONSENT_VERSION,
        publicRulesAcceptedAt: new Date(),
        publicRulesVersion: PUBLIC_RULES_VERSION,
      }).where(eq(users.id, account.user.id));
      accounts.push(account);
    }
    const [first, second] = accounts;
    const rootFolderId = DefaultFolderId.PUBLIC;
    const title = `Opening vote ${crypto.randomUUID()}`;
    const opener = `First message of ${title}`;
    const threadId = await seedThread(first, { rootFolderId, title, published: true });
    await seedMessage(first, threadId, opener);
    await suppressOnboarding(context);

    const card = page.getByTestId("public-feed-thread").filter({ hasText: title });
    const up = card.getByRole("button", { name: tMessage("widget.flatView.actions.upvote") });
    const down = card.getByRole("button", { name: tMessage("widget.flatView.actions.downvote") });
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
    const firstVote = await capture(voteEndpoints.POST, () => up.press("Enter"));
    expect(firstVote.response).toMatchObject({
      success: true,
      data: { upvotes: 1, downvotes: 0, userVote: "up" },
    });
    expect(page.url()).toBe(feedUrl);
    await card.getByRole("status").filter({ hasText: /^1$/ }).waitFor();
    await card.getByRole("button", { name: tMessage("widget.flatView.actions.upvote"), pressed: true }).waitFor();

    await page.reload();
    await findCard();
    expect(await up.getAttribute("aria-pressed")).toBe("true");
    expect(await card.getByRole("status").textContent()).toBe("1");
    await page.screenshot({ path: ".tmp/public-opening-vote-card.png" });

    await card.getByRole("button", { name: title, exact: true }).click();
    await page.getByText(opener, { exact: true }).waitFor();
    await page.getByRole("button", { name: tMessage("widget.flatView.actions.upvote"), pressed: true }).first().waitFor();

    await signInAs(fixtures, second);
    await fixtures.goto(feedPath);
    await findCard();
    expect(await up.getAttribute("aria-pressed")).toBe("false");
    expect(await card.getByRole("status").textContent()).toBe("1");
    const secondVote = await capture(voteEndpoints.POST, () => down.click());
    expect(secondVote.response).toMatchObject({
      success: true,
      data: { upvotes: 1, downvotes: 1, userVote: "down" },
    });
    expect(page.url()).toBe(feedUrl);
    await page.reload();
    await findCard();
    expect(await down.getAttribute("aria-pressed")).toBe("true");
    expect(await card.getByRole("status").textContent()).toBe("0");
    await card.getByRole("button", { name: title, exact: true }).click();
    await page.getByText(opener, { exact: true }).waitFor();
    await page.getByRole("button", { name: tMessage("widget.flatView.actions.downvote"), pressed: true }).first().waitFor();
  });
});
