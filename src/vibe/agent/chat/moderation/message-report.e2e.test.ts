import { DefaultFolderId } from "next-vibe/core/execution-context";
import { EndpointForm } from "next-vibe/tooling/testing/e2e/endpoint-form";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe, expect } from "vitest";

import { ChatMessageRole } from "../enum";
import {
  createE2EUser,
  deleteE2EUser,
  seedMessage,
  seedPublicChatConsent,
  seedThread,
  signInAs,
  suppressOnboarding,
} from "../testing/e2e-seed";
import reports from "../threads/[threadId]/report/definition";
import { scopedTranslation } from "../threads/[threadId]/report/i18n";
import { PublicBanReason } from "./public-ban/enum";

describe("E2E: message report menus", () => {
  const e2e = useE2E("agent/chat/message-report");

  e2e.it(
    "opens the report picker for both messages in a public thread",
    async (fixtures) => {
      const { cleanup, page, context, uniqueEmail } = fixtures;
      const author = await createE2EUser(uniqueEmail("message-report-author"));
      cleanup(() => deleteE2EUser(author));
      const viewer = await createE2EUser(uniqueEmail("message-report-viewer"));
      cleanup(() => deleteE2EUser(viewer));
      await seedPublicChatConsent(viewer);
      await seedPublicChatConsent(author);
      const publicRoot = DefaultFolderId.PUBLIC;
      const threadId = await seedThread(author, {
        rootFolderId: publicRoot,
        title: "Message reporting fixture",
        published: true,
      });
      const opener = await seedMessage(
        author,
        threadId,
        "A public user message that can be reported.",
      );
      const assistant = await seedMessage(
        author,
        threadId,
        "A public assistant message that can be reported.",
        {
          parentId: opener,
          role: ChatMessageRole.ASSISTANT,
        },
      );
      await signInAs(fixtures, viewer);
      await suppressOnboarding(context);

      const { t } = scopedTranslation.scopedT("en-US");
      const menus = page.getByRole("button", {
        name: t("message.actions"),
        exact: true,
      });
      await fixtures.gotoReady(
        `/threads/${publicRoot}/${threadId}?message=${assistant}`,
        () => menus.nth(1).waitFor(),
        "en-US",
      );

      for (const [index, messageId] of [opener, assistant].entries()) {
        await menus.nth(index).click();
        await page
          .getByRole("menuitem", { name: t("message.report"), exact: true })
          .click();
        const form = new EndpointForm(page, reports.POST);
        await form.attach();
        // oxlint-disable-next-line unicorn/no-array-fill-with-reference-type -- endpoint form driver
        await form.fill({ reason: PublicBanReason.SPAM });
        const recorded = await form.submit();
        expect(recorded.sent && recorded.response.success).toBe(true);
        if (recorded.sent) {
          expect(recorded.requestBody).toMatchObject({ messageId });
        }
        await page.getByTestId("thread-report-success").waitFor();
        await page.keyboard.press("Escape");
        await page
          .getByTestId("thread-report-success")
          .waitFor({ state: "hidden" });
      }
    },
  );
});
