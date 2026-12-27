/**
 * E2E: an incognito chat made while signed in is gone after sign-out, text and
 * image, and whole again once that account signs in. A guest's chat stays.
 * Requires a server (Atlas dev by default): `vibe dev`.
 */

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
});
