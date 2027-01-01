/**
 * E2E: an incognito chat made while signed in is gone after sign-out, text and
 * image, and whole again once that account signs in. A guest's chat stays. While
 * the browser cannot read whose chats it holds, it shows none of them.
 * Requires a server (Atlas dev by default): `vibe dev`.
 */

import { E2E_LOCALE } from "next-vibe/tooling/testing/e2e/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe, expect } from "vitest";

import {
  AUTH_TOKEN_COOKIE_NAME,
  SESSION_HINT_COOKIE_NAME,
} from "@/env/constants";

import {
  chatReady,
  createE2EUser,
  deleteE2EUser,
  signInAs,
  suppressOnboarding,
} from "../testing/e2e-seed";
import { seedIncognitoChat } from "../testing/incognito-seed";
import { scopedTranslation } from "../threads/[threadId]/messages/i18n";

describe("E2E: incognito chats after sign-out", () => {
  const e2e = useE2E("agent/chat/incognito-sign-out");

  e2e.it(
    "hides the account's chat until that account signs in again",
    async ({
      page,
      context,
      baseUrl,
      loginAs,
      gotoReady,
      uniqueEmail,
      cleanup,
    }) => {
      const account = await createE2EUser(uniqueEmail("incognito-sign-out"));
      cleanup(() => deleteE2EUser(account));
      const chat = await seedIncognitoChat(
        { context, baseUrl },
        {
          title: "Made while signed in",
          leadId: account.user.leadId ?? "",
          accountId: account.user.id,
        },
      );
      cleanup(chat.removeFile);
      await suppressOnboarding(context);

      await signInAs({ context, baseUrl, loginAs }, account);
      await gotoReady(chat.path, chat.showsWhole(page));

      // Sign-out clears the session cookies and keeps the guest id.
      await context.clearCookies({ name: AUTH_TOKEN_COOKIE_NAME });
      await context.clearCookies({ name: SESSION_HINT_COOKIE_NAME });
      await gotoReady(chat.path, chatReady(page));
      await page.waitForLoadState("networkidle").catch(() => undefined);
      expect(await page.getByText(chat.text).count()).toBe(0);
      expect(await page.getByText("Made while signed in").count()).toBe(0);
      expect(await page.locator(`img[src*="${chat.fileId}"]`).count()).toBe(0);

      await signInAs({ context, baseUrl, loginAs }, account);
      await gotoReady(chat.path, chat.showsWhole(page));
    },
  );

  e2e.it(
    "shows a guest no chat while the list of owners cannot be read",
    async ({ page, context, baseUrl, gotoReady, cleanup }) => {
      const chat = await seedIncognitoChat(
        { context, baseUrl },
        {
          title: "Made by someone else",
          leadId: crypto.randomUUID(),
          accountId: crypto.randomUUID(),
          ownersDamaged: true,
        },
      );
      cleanup(chat.removeFile);
      await suppressOnboarding(context);

      const notice = scopedTranslation
        .scopedT(E2E_LOCALE)
        .t("get.errors.storedUnreadable.title");
      await gotoReady(chat.path, () =>
        page.getByText(notice).first().waitFor(),
      );
      expect(await page.getByText(chat.text).count()).toBe(0);
      expect(await page.getByText("Made by someone else").count()).toBe(0);
    },
  );
});
