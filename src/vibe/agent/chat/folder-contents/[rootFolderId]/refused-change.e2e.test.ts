/**
 * E2E: a rename, move or delete in the sidebar that the server refuses goes
 * back to what the server has, and the person is told.
 * Requires a server (Atlas dev by default): `vibe dev`.
 */

import { DefaultFolderId } from "next-vibe/core/execution-context";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { E2E_LOCALE } from "next-vibe/tooling/testing/e2e/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import type { Page } from "playwright";
import { describe, expect } from "vitest";

import { scopedTranslation as foldersTranslation } from "../../folders/[rootFolderId]/i18n";
import {
  chatReady,
  createE2EUser,
  deleteE2EUser,
  seedFolder,
  seedThread,
  signInAs,
  suppressOnboarding,
} from "../../testing/e2e-seed";
import { scopedTranslation as threadsTranslation } from "../../threads/i18n";

const { t } = threadsTranslation.scopedT(E2E_LOCALE);
const { t: tFolders } = foldersTranslation.scopedT(E2E_LOCALE);
const rootFolderId = DefaultFolderId.PRIVATE;
const REFUSAL = "E2E refused this change";

/** Every change to a chat or folder is refused; returns the refused calls. */
async function refuseChanges(page: Page): Promise<string[]> {
  const refused: string[] = [];
  await page.route(
    (url) =>
      /\/agent\/chat\/(threads|folders\/subfolders)\//.test(url.pathname),
    async (route) => {
      const method = route.request().method();
      if (method !== "PATCH" && method !== "DELETE") {
        await route.fallback();
        return;
      }
      refused.push(method);
      await route.fulfill({
        status: 500,
        json: {
          success: false,
          message: REFUSAL,
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        },
      });
    },
  );
  return refused;
}

async function openMenu(
  page: Page,
  name: string,
  label: string,
): Promise<void> {
  const row = page
    .locator("div.cursor-pointer", {
      has: page.getByText(name, { exact: true }),
    })
    .last();
  await row.hover();
  await row.locator(`button[aria-label="${label}"]`).click();
}

/** The refusal shows once, then leaves: the next step must raise its own. */
async function refusalShown(page: Page): Promise<void> {
  const notice = page.getByText(REFUSAL, { exact: true }).first();
  await notice.waitFor({ state: "visible" });
  await notice.waitFor({ state: "hidden" });
}

describe("E2E: a refused change in the sidebar", () => {
  const e2e = useE2E("agent/chat/folder-contents-refused");

  e2e.it("puts the chat and the folder back and says so", async (fixtures) => {
    const { page, context, uniqueEmail, cleanup } = fixtures;
    const account = await createE2EUser(uniqueEmail("refused-change"));
    cleanup(() => deleteE2EUser(account));
    const stamp = Date.now();
    const chat = `E2E Chat ${stamp}`;
    const folder = `E2E Folder ${stamp}`;
    const target = `E2E Target ${stamp}`;
    await seedThread(account, { rootFolderId, title: chat });
    await seedFolder(account, rootFolderId, folder);
    await seedFolder(account, rootFolderId, target);
    await signInAs(fixtures, account);
    await suppressOnboarding(context);
    await fixtures.gotoReady("/threads/private", chatReady(page));
    const inSidebar = (name: string): Promise<void> =>
      page.getByText(name, { exact: true }).first().waitFor();
    await inSidebar(chat);
    await inSidebar(folder);
    const refused = await refuseChanges(page);

    const chatMenu = t("widget.actions.menu");
    const folderMenu = tFolders("widget.folderList.menu");

    // Rename the chat
    await openMenu(page, chat, chatMenu);
    await page
      .getByRole("menuitem", { name: tFolders("widget.actions.rename") })
      .click();
    const title = page.getByRole("textbox", {
      name: t("widget.actions.rename"),
      exact: true,
    });
    await title.fill(`${chat} renamed`);
    await title.press("Enter");
    await refusalShown(page);
    await inSidebar(chat);
    expect(await page.getByText(`${chat} renamed`).count()).toBe(0);

    // Move the chat into a folder
    await openMenu(page, chat, chatMenu);
    await page
      .getByRole("menuitem", { name: t("widget.actions.moveToFolder") })
      .press("ArrowRight");
    await page.getByRole("menuitem", { name: target, exact: true }).click();
    await refusalShown(page);
    await inSidebar(chat);

    // Delete the chat
    await openMenu(page, chat, chatMenu);
    await page
      .getByRole("menuitem", { name: tFolders("widget.common.delete") })
      .click();
    await page
      .getByRole("alertdialog")
      .getByRole("button", { name: tFolders("widget.common.delete") })
      .click();
    await refusalShown(page);
    await inSidebar(chat);

    // Pin the folder
    await openMenu(page, folder, folderMenu);
    await page
      .getByRole("menuitem", {
        name: tFolders("widget.folderList.pin"),
        exact: true,
      })
      .click();
    await refusalShown(page);
    await openMenu(page, folder, folderMenu);
    await page
      .getByRole("menuitem", {
        name: tFolders("widget.folderList.pin"),
        exact: true,
      })
      .waitFor();

    // Move the folder into another one
    await page
      .getByRole("menuitem", {
        name: tFolders("widget.folderList.moveToFolder"),
      })
      .press("ArrowRight");
    await page.getByRole("menuitem", { name: target, exact: true }).click();
    await refusalShown(page);
    await inSidebar(folder);

    // Delete the folder
    await openMenu(page, folder, folderMenu);
    await page
      .getByRole("menuitem", { name: tFolders("widget.common.delete") })
      .click();
    await page
      .getByRole("alertdialog")
      .getByRole("button", { name: tFolders("widget.common.delete") })
      .click();
    await refusalShown(page);
    await inSidebar(folder);

    expect(refused).toEqual([
      "PATCH",
      "PATCH",
      "DELETE",
      "PATCH",
      "PATCH",
      "DELETE",
    ]);
  });
});
