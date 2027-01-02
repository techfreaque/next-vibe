import { eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import { describe, expect } from "vitest";

import { chatMessages } from "../../chat/db";
import { ChatMessageRole } from "../../chat/enum";
import {
  createE2EUser,
  deleteE2EUser,
  promotePublicChatTestAdmin,
  rootFolderTab,
  seedMessage,
  seedPublicChatConsent,
  seedThread,
  signInAs,
  suppressOnboarding,
} from "../../chat/testing/e2e-seed";
import messagesEndpoints from "../../chat/threads/[threadId]/messages/definition";
import messageSearchEndpoints from "../../chat/threads/[threadId]/messages/search/definition";
import { scopedTranslation } from "./i18n";

describe("Public folder consent and credit privacy", () => {
  const e2e = useE2E("agent/chat/public-folder-gate");
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const publicRoot = DefaultFolderId.PUBLIC;

  e2e.it("reopens the rules dialog on a resumed admin tab and loads the thread in place", async (fixtures) => {
    const { page, context, cleanup, uniqueEmail } = fixtures;
    const account = await createE2EUser(uniqueEmail("public-resume"));
    cleanup(() => deleteE2EUser(account));
    const admin = await promotePublicChatTestAdmin(account);
    const threadId = await seedThread(account, {
      rootFolderId: publicRoot,
      title: "Public consent resume fixture",
      published: true,
    });
    const text = "Public transcript for tab resume";
    await seedMessage(account, threadId, text);
    await signInAs(fixtures, { ...account, user: admin });
    await suppressOnboarding(context);

    await fixtures.gotoReady(`/threads/${publicRoot}/${threadId}`, () =>
      page.getByText(text, { exact: true }).waitFor(),
    );
    // The server draws the text, so it is there before the page is alive.
    await page.locator("[data-hydrated]").first().waitFor({ state: "attached" });
    const location = page.url();
    let documentNavigations = 0;
    page.on("framenavigated", (frame) => {
      if (frame === page.mainFrame()) {
        documentNavigations++;
      }
    });
    await page.clock.install();
    await db.update(users).set({ publicRulesAcceptedAt: null, publicRulesVersion: null })
      .where(eq(users.id, account.user.id));
    await page.clock.fastForward(21 * 60 * 1000);

    const refusal = await sendTestRequest({
      endpoint: messagesEndpoints.GET,
      data: { rootFolderId: publicRoot },
      urlPathParams: { threadId },
      user: admin,
      toolExecutionContext: undefined,
    });
    expect(refusal).toMatchObject({
      success: false,
      errorType: { errorKey: ErrorResponseTypes.PUBLIC_RULES_CONSENT_REQUIRED.errorKey },
    });

    await page.evaluate(() => {
      // eslint-disable-next-line restricted/no-browser-globals -- simulate tab focus in Chromium's headless shell
      window.dispatchEvent(new FocusEvent("focus"));
    });
    const dialog = page.getByRole("dialog", { name: t("publicRules.heading") });
    await dialog.waitFor();
    expect(await rootFolderTab(page, publicRoot).isVisible()).toBe(true);
    expect(await page.getByText(text, { exact: true }).count()).toBe(0);
    const checks = dialog.getByRole("checkbox");
    expect(await checks.count()).toBe(4);
    for (const check of await checks.all()) {
      await check.check();
    }
    await dialog.getByRole("button", { name: t("publicRules.enter") }).click();
    await dialog.waitFor({ state: "hidden" });
    await page.getByText(text, { exact: true }).waitFor();
    expect(page.url()).toBe(location);
    expect(documentNavigations).toBe(0);
  });

  e2e.it("returns a stored credit refusal only to the sender in a public transcript", async (fixtures) => {
    const { page, cleanup, uniqueEmail, context } = fixtures;
    const sender = await createE2EUser(uniqueEmail("credit-sender"));
    cleanup(() => deleteE2EUser(sender));
    const viewer = await createE2EUser(uniqueEmail("credit-viewer"));
    cleanup(() => deleteE2EUser(viewer));
    await seedPublicChatConsent(sender);
    await seedPublicChatConsent(viewer);
    const threadId = await seedThread(viewer, {
      rootFolderId: publicRoot,
      title: "Public credit refusal fixture",
      published: true,
    });
    const text = "A public message before a credit refusal";
    const parentId = await seedMessage(sender, threadId, text);
    const paymentRequired = ErrorResponseTypes.PAYMENT_REQUIRED;
    const privateBalance = "Private balance fixture value";
    const errorId = crypto.randomUUID();
    await db.insert(chatMessages).values({
      id: errorId,
      threadId,
      role: ChatMessageRole.ERROR,
      authorId: sender.user.id,
      parentId,
      content: JSON.stringify({ message: privateBalance, errorType: paymentRequired }),
    });
    await suppressOnboarding(context);

    const listAs = async (user: typeof sender.user): ReturnType<
      typeof sendTestRequest<typeof messagesEndpoints.GET>
    > => sendTestRequest({
          endpoint: messagesEndpoints.GET,
          data: { rootFolderId: publicRoot },
          urlPathParams: { threadId },
          user,
          toolExecutionContext: undefined,
        });
      const senderResponse = await listAs(sender.user);
      expect(senderResponse.success).toBe(true);
      expect(JSON.stringify(senderResponse)).toContain(privateBalance);

      const viewerResponse = await listAs(viewer.user);
      expect(viewerResponse.success).toBe(true);
      expect(JSON.stringify(viewerResponse)).not.toContain(privateBalance);
      const search = await sendTestRequest({
        endpoint: messageSearchEndpoints.GET,
        data: { query: privateBalance, pagination: { page: 1, limit: 20 } },
        urlPathParams: { threadId },
        user: viewer.user,
        toolExecutionContext: undefined,
      });
      expect(search).toMatchObject({ success: true, data: { results: [] } });
    const threadPath = `/threads/${publicRoot}/${threadId}`;
    // The one among the messages; the composer may show a card of its own
    const transcriptCard = page
      .locator("#chat-messages-container")
      .getByTestId("out-of-credits-card");
    await signInAs(fixtures, sender);
    await fixtures.gotoReady(threadPath, () => transcriptCard.waitFor());

    await signInAs(fixtures, viewer);
    await fixtures.gotoReady(threadPath, () =>
      page.getByText(text, { exact: true }).waitFor(),
    );
    expect(await transcriptCard.count()).toBe(0);
  });
});
