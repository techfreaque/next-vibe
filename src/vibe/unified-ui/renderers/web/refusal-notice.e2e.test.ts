/**
 * E2E: forms without a place for an error say why a save was refused, once,
 * and the next save clears it. Requires a server (Atlas dev by default).
 */

import { DefaultFolderId } from "next-vibe/core/execution-context";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { E2E_LOCALE } from "next-vibe/tooling/testing/e2e/config";
import {
  type E2EFixtures,
  useE2E,
} from "next-vibe/tooling/testing/e2e/harness";
import type { Page } from "playwright";
import { describe, expect } from "vitest";

import { scopedTranslation as foldersTranslation } from "../../../agent/chat/folders/[rootFolderId]/i18n";
import {
  chatReady,
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
  seedFolder,
  seedThread,
  signInAs,
  suppressOnboarding,
} from "../../../agent/chat/testing/e2e-seed";
import renameThread from "../../../agent/chat/threads/rename/definition";
import publishSkill from "../../../agent/skills/[id]/publish/definition";
import { SkillStatus } from "../../../agent/skills/enum";

const REFUSAL = "E2E refused this save";
const SAVE = 'button[type="submit"]';
const { t } = foldersTranslation.scopedT(E2E_LOCALE);

async function refuseSaves(page: Page): Promise<void> {
  // After the page opened: the route set last is asked first
  await page.route(/\/api\/.*\/agent\//, async (route) => {
    if (route.request().method() !== "PATCH") {
      await route.fallback();
      return;
    }
    await route.fulfill({
      status: 403,
      json: {
        success: false,
        message: REFUSAL,
        errorType: ErrorResponseTypes.FORBIDDEN,
      },
    });
  });
}

/** Visible exactly once, also after a slower message had time to appear. */
async function toldOnce(page: Page): Promise<void> {
  const told = page.getByText(REFUSAL).filter({ visible: true });
  await told.first().waitFor();
  await page.waitForTimeout(1_000);
  expect(await told.count()).toBe(1);
}

async function customer(fixtures: E2EFixtures): Promise<E2EAccount> {
  const user = await createE2EUser(fixtures.uniqueEmail("refusal"));
  fixtures.cleanup(() => deleteE2EUser(user));
  await signInAs(fixtures, user);
  await suppressOnboarding(fixtures.context);
  return user;
}

describe("E2E: a refused save", () => {
  const e2e = useE2E("unified-ui/refusal-notice");

  e2e.it("is told once in the folder rename dialog", async (fixtures) => {
    const { page } = fixtures;
    const user = await customer(fixtures);
    const folder = `E2E Folder ${Date.now()}`;
    await seedFolder(user, DefaultFolderId.PRIVATE, folder);
    await fixtures.gotoReady("/threads/private", chatReady(page));
    await refuseSaves(page);
    const row = page
      .locator("div.cursor-pointer", {
        has: page.getByText(folder, { exact: true }),
      })
      .last();
    await row.hover();
    await row
      .locator(`button[aria-label="${t("widget.folderList.menu")}"]`)
      .click();
    await page
      .getByRole("menuitem", { name: t("widget.folderList.renameFolder") })
      .click();
    const dialog = page.getByRole("dialog");
    const save = dialog.locator(SAVE);
    await dialog.getByRole("textbox").first().fill(`${folder} renamed`);
    await save.click();
    await toldOnce(page);

    // The next save goes through: the notice does not stay behind
    await page.unrouteAll({ behavior: "wait" });
    await save.click();
    await page.getByText(REFUSAL).first().waitFor({ state: "hidden" });
    await page
      .getByText(`${folder} renamed`, { exact: true })
      .first()
      .waitFor();
  });

  e2e.it("is told once when a chat cannot be renamed", async (fixtures) => {
    const user = await customer(fixtures);
    const threadId = await seedThread(user, {
      rootFolderId: DefaultFolderId.PRIVATE,
      title: "Existing title",
    });
    const form = await fixtures.open(renameThread.PATCH, {
      query: { threadId },
    });
    await form.fill({ title: "Another title" });
    await refuseSaves(fixtures.page);
    await form.root.locator(SAVE).click();
    await toldOnce(fixtures.page);
  });

  e2e.it("is told once when a skill cannot be published", async (fixtures) => {
    await customer(fixtures);
    const form = await fixtures.open(publishSkill.PATCH, {
      query: { "arg.id": crypto.randomUUID(), status: SkillStatus.PUBLISHED },
    });
    await refuseSaves(fixtures.page);
    await form.root.locator(SAVE).click();
    await toldOnce(fixtures.page);
  });
});
