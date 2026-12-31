/**
 * E2E: a note points at a file by its id. The link opens the right file after
 * that file was moved, from the note and from a chat answer, a linked picture
 * is shown, and before a linked file is deleted the page says where it is used.
 * A download link saves the file itself, under its name and byte for byte.
 */

import { readFile } from "node:fs/promises";

import { describe, expect } from "bun:test";
import { and, eq } from "drizzle-orm";
import {
  DefaultFolderId,
  makeHeadlessContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { until } from "../../ai-stream/testing/e2e-chat";
import { createE2ECreditUser } from "../../ai-stream/testing/e2e-credit-user";
import { chatMessages, chatThreads } from "../../chat/db";
import { ChatMessageRole } from "../../chat/enum";
import {
  createE2EUser,
  deleteE2EUser,
  seedMessage,
  seedThread,
  signInAs,
  suppressOnboarding,
} from "../../chat/testing/e2e-seed";
import { NO_SKILL_ID } from "../../skills/constants";
import { cortexNodes } from "../db";
import moveEndpoints from "../move/definition";
import { scopedTranslation } from "../read/i18n";
import writeEndpoints from "../write/definition";
import { cortexDownloadUrl } from "./document-download";
import { fileLink } from "./file-link";
import { saveWorkspaceFile } from "./workspace-files";

const { t } = scopedTranslation.scopedT("en-US");
const PLAN = "/documents/trip/plan.md";
const PICTURE = "/documents/trip/coat.png";
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mP8z8BQz0AEYBxVSF+FABJADveWkH6oAAAAAElFTkSuQmCC",
  "base64",
);

describe("E2E: links between Cortex files", () => {
  const e2e = useE2E("cortex/file-links");

  e2e.it(
    "opens and shows what a link names, wherever that file is now",
    async ({ page, context, gotoReady, loginAs, cleanup }) => {
      const owner = await createE2ECreditUser("file-links", 0);
      cleanup(owner.remove);
      await loginAs(owner.user);
      await suppressOnboarding(context);
      const save = async (path: string, content: string): Promise<void> => {
        const saved = await sendTestRequest({
          endpoint: writeEndpoints.POST,
          data: { path, content, createParents: true },
          user: owner.user,
          toolExecutionContext: undefined,
        });
        expect(saved.success, saved.message).toBe(true);
      };
      const idOf = async (path: string): Promise<string> => {
        const [node] = await db
          .select({ id: cortexNodes.id })
          .from(cortexNodes)
          .where(
            and(
              eq(cortexNodes.userId, owner.user.id),
              eq(cortexNodes.path, path),
            ),
          );
        return node?.id ?? "";
      };
      await save("/documents/trip/costs.md", "Hotel up to 100 euros.");
      const picture = await saveWorkspaceFile({
        user: owner.user,
        locale: defaultLocale,
        path: PICTURE,
        bytes: PNG,
        savedFrom: "fixture",
        platform: Platform.NEXT_API,
        toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
        logger: createEndpointLogger(false, defaultLocale),
      });
      expect(picture.success, picture.message).toBe(true);
      const costs = fileLink(
        await idOf("/documents/trip/costs.md"),
        "Costs",
        false,
      );
      const coat = fileLink(await idOf(PICTURE), "Red coat", true);
      await save(PLAN, `See ${costs}.\n\n${coat}\n`);
      const moved = await sendTestRequest({
        endpoint: moveEndpoints.POST,
        data: {
          from: "/documents/trip/costs.md",
          to: "/documents/money/budget.md",
        },
        user: owner.user,
        toolExecutionContext: undefined,
      });
      expect(moved.success, moved.message).toBe(true);

      // From the note, on the Cortex page.
      await gotoReady(`/cortex?path=${encodeURIComponent(PLAN)}`, async () => {
        await page.getByText(t("get.response.links.content")).waitFor();
      });
      await page
        .getByRole("button", { name: "Budget", exact: true })
        .first()
        .click();
      await page.getByRole("heading", { name: "Budget" }).waitFor();
      await page.getByText("100 euros").first().waitFor();
      // Before it goes, the page says which note still needs it.
      await page
        .getByRole("button", { name: "More for Budget" })
        .last()
        .click();
      await page.getByRole("menuitem", { name: "Delete" }).click();
      const dialog = page.getByRole("alertdialog");
      await dialog.getByText("Plan").first().waitFor();
      await dialog.getByRole("button", { name: "Cancel" }).click();

      // From an answer in a chat.
      const [threadId, question] = [crypto.randomUUID(), crypto.randomUUID()];
      await db.insert(chatThreads).values({
        id: threadId,
        userId: owner.user.id,
        leadId: owner.user.leadId,
        title: "Trip",
        titleSetByUser: true,
        rootFolderId: DefaultFolderId.PRIVATE,
        defaultSkill: NO_SKILL_ID,
        syncEligible: false,
      });
      await db.insert(chatMessages).values([
        {
          id: question,
          threadId,
          role: ChatMessageRole.USER,
          content: "What does it cost?",
          createdAt: new Date(Date.now() - 9000),
        },
        {
          threadId,
          parentId: question,
          sequenceId: crypto.randomUUID(),
          role: ChatMessageRole.ASSISTANT,
          isAI: true,
          content: `It is in ${costs}.\n\n${coat}`,
          createdAt: new Date(Date.now() - 8000),
        },
      ]);
      await gotoReady(`/threads/private/${threadId}`, async () => {
        await page.getByRole("link", { name: "Costs" }).waitFor();
      });
      const shown = page.getByRole("img", { name: "Red coat" });
      await until("the picture is shown", () =>
        shown
          .first()
          .evaluate(
            (image) =>
              image instanceof HTMLImageElement && image.naturalWidth > 0,
          ),
      );
      const [opened] = await Promise.all([
        page.waitForEvent("popup"),
        page.getByRole("link", { name: "Costs" }).click(),
      ]);
      await opened.getByText("100 euros").first().waitFor();
      // The link names the old place, the page is at the new one.
      expect(new URL(opened.url()).searchParams.get("path")).toBe(
        "/documents/money/budget.md",
      );
    },
  );

  for (const [size, viewport] of Object.entries({
    desktop: { width: 1280, height: 800 },
    phone: { width: 390, height: 844 },
  })) {
    e2e.it(
      `saves a file under its name, from a chat and from its page (${size})`,
      async (fixtures) => {
        const { page, context, gotoReady, cleanup, uniqueEmail } = fixtures;
        const owner = await createE2EUser(uniqueEmail("file-save"));
        cleanup(() => deleteE2EUser(owner));
        await page.setViewportSize(viewport);
        await suppressOnboarding(context);
        await signInAs(fixtures, owner);

        const path = "/documents/board/ducky-0.1.5.ino";
        const bytes = Buffer.from(
          `// \u00fc\r\nvoid setup() {}\n${"loop();\n".repeat(500)}`,
        );
        const saved = await saveWorkspaceFile({
          user: owner.user,
          locale: defaultLocale,
          path,
          bytes,
          mimeType: "application/octet-stream",
          savedFrom: "fixture",
          platform: Platform.NEXT_API,
          toolExecutionContext: makeHeadlessContext(
            undefined,
            undefined,
            "UTC",
          ),
          logger: createEndpointLogger(false, defaultLocale),
        });
        expect(saved.success, saved.message).toBe(true);

        const expectSaved = async (
          click: () => Promise<void>,
        ): Promise<void> => {
          const [download] = await Promise.all([
            // A link in a new tab reports its download there.
            Promise.any([
              page.waitForEvent("download"),
              context
                .waitForEvent("page")
                .then((tab) => tab.waitForEvent("download")),
            ]),
            click(),
          ]);
          expect(download.suggestedFilename()).toBe("ducky-0.1.5.ino");
          expect(bytes.equals(await readFile(await download.path()))).toBe(
            true,
          );
        };

        const threadId = await seedThread(owner, {
          rootFolderId: DefaultFolderId.PRIVATE,
          title: "Board",
        });
        const question = await seedMessage(owner, threadId, "The sketch?");
        await seedMessage(
          owner,
          threadId,
          `[Get the sketch](${cortexDownloadUrl("", defaultLocale, path)})`,
          { parentId: question, role: ChatMessageRole.ASSISTANT },
        );
        const link = page.getByRole("link", { name: "Get the sketch" });
        await gotoReady(`/threads/private/${threadId}`, () => link.waitFor());
        await expectSaved(() => link.click());

        // A small source file opens as text, its download is in the menu.
        await gotoReady(`/cortex?path=${encodeURIComponent(path)}`, () =>
          page.getByText("void setup() {}").first().waitFor(),
        );
        await page
          .getByRole("button", { name: /^More for .*ducky/iu })
          .last()
          .click();
        const download = page.getByRole("menuitem", { name: "Download" });
        await expectSaved(() => download.click());
      },
    );
  }
});
