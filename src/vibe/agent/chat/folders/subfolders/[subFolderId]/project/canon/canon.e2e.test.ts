import { DefaultFolderId } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe, expect } from "vitest";

import { chatMessages } from "../../../../../db";
import { ChatMessageRole } from "../../../../../enum";
import {
  createE2EUser,
  deleteE2EUser,
  seedFolder,
  seedThread,
  signInAs,
  suppressOnboarding,
} from "../../../../../testing/e2e-seed";
import foldersEndpoints from "../../../../[rootFolderId]/definition";
import canonEndpoints from "./definition";

describe("E2E: Project story canon", () => {
  const e2e = useE2E("agent/chat/folders/story-canon");

  e2e.it(
    "closes out a story, reviews a change and restores canon from history",
    async (fixtures) => {
      const { open, page, context, uniqueEmail, cleanup, capture } = fixtures;
      const account = await createE2EUser(uniqueEmail("story-canon"));
      cleanup(() => deleteE2EUser(account));
      const rootFolderId = DefaultFolderId.PRIVATE;
      const folderName = `Lighthouse project ${Date.now()}`;
      const folderId = await seedFolder(account, rootFolderId, folderName);
      const title = "The lantern at low tide";
      const threadId = await seedThread(account, {
        rootFolderId,
        folderId,
        title,
      });
      const text = "Iona took the lantern to the lighthouse.";
      await db
        .insert(chatMessages)
        .values({ threadId, role: ChatMessageRole.ASSISTANT, content: text });
      await signInAs(fixtures, account);
      await suppressOnboarding(context);

      await open(foldersEndpoints.GET, { path: "/threads/private" });
      await page.getByText(folderName, { exact: true }).first().hover();
      await page
        .locator('[data-hydrated] button[aria-label="Folder actions"]')
        .first()
        .click();
      await page.getByRole("menuitem", { name: "Project settings" }).click();

      const dialog = page.getByRole("dialog");
      await dialog.getByRole("button", { name: "Story canon" }).click();
      await dialog.getByRole("combobox", { name: "Source story" }).click();
      await page.getByRole("option", { name: title }).click();
      await dialog.getByRole("button", { name: "Close out a story" }).click();
      await dialog.locator("textarea").fill(text);
      await dialog
        .getByRole("button", { name: "Add change", exact: true })
        .click();
      await dialog.getByLabel("Canon entry", { exact: true }).fill("Iona");
      await dialog
        .getByLabel("New canon text")
        .fill("Iona keeps the lighthouse.");
      const proposed = await capture(canonEndpoints.POST, () =>
        dialog.getByRole("button", { name: "Save proposal" }).click(),
      );
      expect(proposed.response.success).toBe(true);
      await dialog.getByText("Pending review").waitFor();
      expect(
        await dialog
          .getByRole("link", { name: "Open source story" })
          .getAttribute("href"),
      ).toContain(threadId);
      await dialog.getByRole("checkbox").check();
      await dialog
        .getByRole("button", { name: "Apply selected changes" })
        .click();
      const reviewed = await capture(canonEndpoints.PATCH, () =>
        dialog.getByRole("button", { name: "Finish review" }).click(),
      );
      expect(reviewed.response.success).toBe(true);
      await dialog.getByRole("button", { name: "Undo this batch" }).click();
      const undone = await capture(canonEndpoints.PATCH, () =>
        dialog.getByRole("button", { name: "Confirm undo" }).click(),
      );
      expect(undone.response.success).toBe(true);
      await dialog.getByText("No canon entries yet.").waitFor();
      await dialog.getByText("Reversal", { exact: false }).waitFor();
    },
  );
});
