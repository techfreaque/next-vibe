/**
 * E2E: chat sidebar folder list — real browser against the running server.
 * Requires a server (Atlas dev by default): `vibe dev`.
 *
 * The chat page server-renders the folders of the root it opens on; switching
 * to another root tab is client-side and fetches that root's folders.
 */

import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { Locator, Page } from "playwright";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe, expect } from "vitest";

import {
  chatReady,
  createE2EUser,
  deleteE2EUser,
  rootFolderTab,
  seedFolder,
  signInAs,
  suppressOnboarding,
} from "../../testing/e2e-seed";
import { scopedTranslation as consentTranslation } from "../../../models/uncensored-consent/i18n";
import { scopedTranslation as createScopedTranslation } from "./create/i18n";
import foldersEndpoints from "./definition";
import { scopedTranslation } from "./i18n";

const endpoint = foldersEndpoints.GET;
const { t } = scopedTranslation.scopedT(defaultLocale);

/** The sidebar's folder button, by the name it gives screen readers. */
function newFolderButton(page: Page, name: string): Locator {
  return page.getByRole("button", { name, exact: true });
}
const { t: tConsent } = consentTranslation.scopedT(defaultLocale);
const { t: tCreate } = createScopedTranslation.scopedT(defaultLocale);

describe("E2E: chat folder list", () => {
  const e2e = useE2E("agent/chat/folders");

  e2e.it("switching to the Shared tab loads the customer's shared folders into the sidebar", async (fixtures) => {
    const { open, page, context, uniqueEmail, cleanup } = fixtures;
    const account = await createE2EUser(uniqueEmail("folders"));
    cleanup(() => deleteE2EUser(account));
    const folderName = `E2E Shared ${Date.now()}`;
    await seedFolder(account, DefaultFolderId.SHARED, folderName);
    await signInAs(fixtures, account);
    await suppressOnboarding(context);

    const form = await open(endpoint, { path: "/threads/private" });
    await rootFolderTab(page, DefaultFolderId.SHARED).click();
    const call = await form.nextCall();

    expect(call.response.success, JSON.stringify(call.response)).toBe(true);
    if (!call.response.success) return;
    expect(call.response.data.folders.map((f) => f.name)).toContain(folderName);
    expect(call.response.data.rootFolderPermissions).toEqual({
      canCreateThread: true,
      canCreateFolder: true,
    });
    await page.getByText(folderName, { exact: true }).first().waitFor();
    await newFolderButton(page, t("widget.common.newSharedFolder")).waitFor();
  });

  e2e.it("an anonymous visitor switching to Public sees the community folders", async (fixtures) => {
    const { open, page, context } = fixtures;
    await suppressOnboarding(context);
    // Anonymous visitors land in incognito (private redirects there)
    const form = await open(endpoint, { path: "/threads/incognito" });
    await rootFolderTab(page, DefaultFolderId.PUBLIC).click();
    // The list is read only once the visitor accepted the community rules
    const gate = page.getByRole("dialog", {
      name: tConsent("publicRules.heading"),
    });
    await gate.waitFor();
    for (const check of await gate.getByRole("checkbox").all()) {
      await check.check();
    }
    await gate
      .getByRole("button", { name: tConsent("publicRules.enter") })
      .click();
    const call = await form.nextCall();

    expect(call.response.success, JSON.stringify(call.response)).toBe(true);
    if (!call.response.success) return;
    const folders = call.response.data.folders;
    expect(folders.length).toBeGreaterThan(0);
    expect(folders.every((f) => f.rootFolderId === DefaultFolderId.PUBLIC)).toBe(true);
    // Anonymous visitors may read the community folders, never manage them
    expect(folders.every((f) => !f.canManage)).toBe(true);
    // The sidebar has its own order and loads long lists in parts
    await folders
      .map((folder) => page.getByText(folder.name, { exact: true }).first())
      .reduce((any, name) => any.or(name))
      .first()
      .waitFor();
    expect(
      await newFolderButton(page, t("widget.common.newPublicFolder")).count(),
    ).toBe(0);
  });

  e2e.it(
    "guests create Incognito folders in the browser without any server request",
    async ({ page, context, gotoReady }) => {
      await suppressOnboarding(context);
      await gotoReady("/threads/incognito", chatReady(page));

      // Every folder operation in Incognito must stay in browser storage
      const folderRequests: string[] = [];
      page.on("request", (request) => {
        const url = request.url();
        // API calls only; dev-mode module loads share the path
        if (url.includes("/api/") && url.includes("/agent/chat/folders/")) {
          folderRequests.push(`${request.method()} ${url}`);
        }
      });

      const folderName = `E2E Incognito ${Date.now()}`;
      await newFolderButton(page, t("widget.common.newIncognitoFolder")).click();
      const dialog = page.getByRole("dialog", {
        name: t("widget.newFolder.title"),
      });
      await dialog.getByRole("textbox").first().fill(folderName);
      await dialog
        .getByRole("button", { name: tCreate("submitButton.label") })
        .click();
      await dialog.waitFor({ state: "hidden" });
      await page.getByText(folderName, { exact: true }).first().waitFor();
      expect(folderRequests).toEqual([]);

      await rootFolderTab(page, DefaultFolderId.PRIVATE).click();
      await page
        .getByRole("dialog", { name: t("widget.accessModal.privateTitle") })
        .getByRole("button", { name: t("widget.accessModal.loginButton") })
        .waitFor();
    },
  );

  e2e.it("rejects a root folder that does not exist", async (fixtures) => {
    const { open, uniqueEmail, cleanup } = fixtures;
    const account = await createE2EUser(uniqueEmail("folders-bad"));
    cleanup(() => deleteE2EUser(account));
    await signInAs(fixtures, account);

    const form = await open(endpoint, { query: { rootFolderId: "not-a-root" } });
    const call = await form.firstCall();

    expect(call.status).toBe(400);
    expect(call.response.success).toBe(false);
  });
});
