import {
  createE2EUser,
  deleteE2EUser,
} from "next-vibe/agent/chat/testing/e2e-seed";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestSessionToken,
  E2E_AUTH_COOKIE_NAME,
} from "next-vibe/tooling/testing/e2e/auth";
import { E2E_ARTIFACTS_DIR } from "next-vibe/tooling/testing/e2e/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import type { BrowserContext, Page } from "playwright";
import { describe, expect } from "vitest";

import { NotificationType } from "./enum";
import { NotificationsRepository } from "./repository";

const inbox = "/user/notifications";
const logger = createEndpointLogger(false, defaultLocale);

async function signIn(
  context: BrowserContext,
  baseUrl: string,
  user: Awaited<ReturnType<typeof createE2EUser>>["user"],
): Promise<void> {
  const session = await createTestSessionToken(user);
  expect(session.success).toBe(true);
  if (session.success) {
    await context.addCookies([
      {
        name: E2E_AUTH_COOKIE_NAME,
        value: session.data,
        url: baseUrl,
        httpOnly: true,
      },
    ]);
  }
}

function bell(page: Page): ReturnType<Page["getByRole"]> {
  return page.getByRole("button", { name: "Notifications", exact: true });
}

function waitForBellRead(page: Page): ReturnType<Page["waitForResponse"]> {
  return page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname.endsWith("/notifications/unread-count") &&
      response.ok(),
  );
}

async function verifyLiveInbox(
  writer: Page,
  reader: Page,
  userId: string,
  title: string,
  previousTitle?: string,
): Promise<void> {
  const markAll = writer.getByRole("button", { name: "Mark all read" });
  await reader.getByText("Nothing new", { exact: true }).first().waitFor();
  await bell(reader).click();
  const menu = reader.getByRole("menu");
  await menu
    .getByText(previousTitle ?? "You are all caught up.", { exact: true })
    .waitFor();
  expect(
    await NotificationsRepository.notify(
      {
        userId,
        type: NotificationType.SYSTEM,
        params: { name: title },
        dedupeKey: title,
        link: null,
      },
      logger,
    ),
  ).toBe(true);
  await menu.getByText(title, { exact: true }).waitFor();
  await reader.keyboard.press("Escape");
  await menu.waitFor({ state: "hidden" });
  await reader.getByText(title, { exact: true }).waitFor();
  await reader.getByText("1 Unread", { exact: true }).waitFor();
  await bell(reader).getByText("1", { exact: true }).waitFor();
  await reader.screenshot({
    path: `${E2E_ARTIFACTS_DIR}/notifications-live/${previousTitle ? "mobile" : "tab"}-unread.png`,
  });
  await markAll.click();
  await reader.getByText("1 Unread", { exact: true }).waitFor({
    state: "hidden",
  });
  await bell(reader).getByText("1", { exact: true }).waitFor({
    state: "hidden",
  });
}

describe("E2E: live notifications", () => {
  const e2e = useE2E("notifications/live");

  e2e.it(
    "updates the inbox, dropdown and badge in another tab and mobile session",
    async (fixtures) => {
      const { baseUrl, cleanup, context, gotoReady, page, uniqueEmail } =
        fixtures;
      const owner = await createE2EUser(uniqueEmail("notifications-live"));
      cleanup(() => deleteE2EUser(owner));
      await signIn(context, baseUrl, owner.user);
      await gotoReady(inbox, async () => {
        await bell(page).waitFor();
      });
      const url = `${baseUrl}/en-US${inbox}`;

      const tab = await context.newPage();
      try {
        await Promise.all([waitForBellRead(tab), tab.goto(url)]);
        await verifyLiveInbox(page, tab, owner.user.id, "Tab notification");
      } finally {
        await tab.close();
      }

      const device = await context.browser()?.newContext({
        viewport: { width: 430, height: 900 },
        isMobile: true,
        hasTouch: true,
      });
      expect(device).toBeDefined();
      if (!device) {
        return;
      }

      try {
        await signIn(device, baseUrl, owner.user);
        const phone = await device.newPage();
        await Promise.all([waitForBellRead(phone), phone.goto(url)]);
        await phone.getByText("Tab notification", { exact: true }).waitFor();
        await verifyLiveInbox(
          page,
          phone,
          owner.user.id,
          "Mobile notification",
          "Tab notification",
        );
      } finally {
        await device.close();
      }
    },
  );
});
