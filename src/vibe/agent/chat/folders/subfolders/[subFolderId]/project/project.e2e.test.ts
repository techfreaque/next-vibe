/**
 * E2E: folder Project settings - real browser against the running server.
 * Open the folder menu, add instructions, attach a knowledge file.
 */

import { DefaultFolderId } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe, expect } from "vitest";

import debugEndpoints from "../../../../../ai-stream/system-prompt/debug/definition";
import { cortexNodes } from "../../../../../cortex/db";
import { CortexNodeType } from "../../../../../cortex/enum";
import { chatMessages } from "../../../../db";
import { ChatMessageRole } from "../../../../enum";
import {
  createE2EUser,
  deleteE2EUser,
  seedFolder,
  seedThread,
  signInAs,
  suppressOnboarding,
} from "../../../../testing/e2e-seed";
import foldersEndpoints from "../../../[rootFolderId]/definition";
import { knowledgePath } from "./repository";

describe("E2E: folder project settings", () => {
  const e2e = useE2E("agent/chat/folders/project");

  e2e.it(
    "sets instructions and attaches a knowledge file from the folder menu",
    async (fixtures) => {
      const { open, page, context, uniqueEmail, cleanup } = fixtures;
      const account = await createE2EUser(uniqueEmail("project"));
      cleanup(() => deleteE2EUser(account));
      const folderName = `E2E Project ${Date.now()}`;
      await seedFolder(account, DefaultFolderId.PRIVATE, folderName);
      await signInAs(fixtures, account);
      await suppressOnboarding(context);

      await open(foldersEndpoints.GET, { path: "/threads/private" });
      const row = page.getByText(folderName, { exact: true }).first();
      await row.waitFor();
      await row.hover();
      const trigger = page
        .locator('[data-hydrated] button[aria-label="Folder actions"]')
        .first();
      await trigger.waitFor();
      await trigger.click();
      await page.getByRole("menuitem", { name: "Project settings" }).click();

      const dialog = page.getByRole("dialog");
      await dialog.getByText("No instructions yet").waitFor();
      await dialog.getByRole("button", { name: "Add instructions" }).click();
      await dialog.locator("textarea").fill("Always answer in haiku.");
      await dialog.getByRole("button", { name: "Save instructions" }).click();
      await dialog.getByText("Always answer in haiku.").waitFor();

      await dialog.getByRole("button", { name: "Add file" }).click();
      await dialog.getByPlaceholder("launch-brief").fill("brief");
      await dialog.locator("textarea").fill("Launch date is March 3rd.");
      await dialog.getByRole("button", { name: "Add file" }).click();
      await dialog.getByText("brief.md").waitFor();
      expect(await dialog.getByText("brief.md").count()).toBeGreaterThan(0);
      await page.screenshot({ path: ".tmp/project-dialog.png" });
    },
  );

  e2e.it(
    "shows a ranked project excerpt and its source in the prompt preview",
    async (fixtures) => {
      const { open, page, uniqueEmail, cleanup } = fixtures;
      const account = await createE2EUser(uniqueEmail("recall"));
      cleanup(() => deleteE2EUser(account));
      const rootFolderId = DefaultFolderId.PRIVATE;
      const folderId = await seedFolder(
        account,
        rootFolderId,
        "Project recall",
      );
      const threadId = await seedThread(account, {
        rootFolderId,
        folderId,
        title: "Recall",
      });
      const path = `${knowledgePath(folderId)}/canon.md`;
      await db.insert(cortexNodes).values({
        userId: account.user.id,
        nodeType: CortexNodeType.FILE,
        path,
        content:
          "# Opening\nThe deserted port.\n## Black Sable\nLeda wrote to her half-brother after the duel.",
      });
      await db.insert(chatMessages).values({
        threadId,
        role: ChatMessageRole.USER,
        content: "What did Black Sable do after the duel?",
      });
      await signInAs(fixtures, account);

      const form = await open(debugEndpoints.GET, {
        query: { rootFolderId, subFolderId: folderId, threadId },
      });
      const result = await form.submit();
      expect(result.sent).toBe(true);
      if (!result.sent) {
        return;
      }
      expect(result.response.success).toBe(true);
      const prompt = page
        .locator("pre")
        .filter({ hasText: `${path} · Opening › Black Sable · line 4` });
      await prompt.first().waitFor({ state: "visible" });
      expect(await prompt.first().textContent()).toContain(
        "Leda wrote to her half-brother",
      );
      expect(await prompt.first().textContent()).not.toContain(
        "The deserted port.",
      );
    },
  );
});
