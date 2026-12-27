/**
 * E2E: a guest's incognito chat is whole or gone. A browser that loses its
 * guest cookie keeps the text and every image; a cleared browser has neither.
 * Requires a server (Atlas dev by default): `vibe dev`.
 */

import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { getLanguageAndCountryFromLocale } from "next-vibe/core/i18n/core/language-utils";
import { db } from "next-vibe/database";
import { leads } from "next-vibe/identity/lead/db";
import { LeadSource, LeadStatus } from "next-vibe/identity/lead/enum";
import type { E2EFixtures } from "next-vibe/tooling/testing/e2e/harness";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe, expect } from "vitest";

import { LEAD_ID_COOKIE_NAME } from "@/env/constants";

import { chatReady, suppressOnboarding } from "../../testing/e2e-seed";
import {
  seedIncognitoChat,
  type SeededIncognitoChat,
} from "../../testing/incognito-seed";

/** A guest whose browser holds one chat with an image. */
async function guestWithChat({
  context,
  baseUrl,
  cleanup,
}: Pick<E2EFixtures, "context" | "baseUrl" | "cleanup">): Promise<{
  leadId: string;
  chat: SeededIncognitoChat;
}> {
  const leadId = crypto.randomUUID();
  const { language, country } = getLanguageAndCountryFromLocale(defaultLocale);
  await db.insert(leads).values({
    id: leadId,
    email: null,
    businessName: "",
    country,
    language,
    source: LeadSource.WEBSITE,
    status: LeadStatus.NEW,
  });
  const chat = await seedIncognitoChat(
    { context, baseUrl },
    { title: "Guest chat", leadId },
  );
  cleanup(async () => {
    await chat.removeFile();
    await db.delete(leads).where(eq(leads.id, leadId));
  });
  await suppressOnboarding(context);
  await context.addCookies([
    { name: LEAD_ID_COOKIE_NAME, value: leadId, url: baseUrl, httpOnly: true },
  ]);
  return { leadId, chat };
}

/** The guest id the browser was given instead of `before`. */
async function newGuestId(
  { context, cleanup }: Pick<E2EFixtures, "context" | "cleanup">,
  before: string,
): Promise<void> {
  const cookie = (await context.cookies()).find(
    ({ name }) => name === LEAD_ID_COOKIE_NAME,
  );
  expect(cookie?.value).toBeDefined();
  expect(cookie?.value).not.toBe(before);
  if (cookie) {
    cleanup(async () => {
      await db.delete(leads).where(eq(leads.id, cookie.value));
    });
  }
}

describe("E2E: a guest's incognito chat", () => {
  const e2e = useE2E("agent/chat/incognito-lost-cookie");

  e2e.it("keeps text and images when the guest cookie is lost", async (e) => {
    const { page, context, gotoReady } = e;
    const { leadId, chat } = await guestWithChat(e);
    const pass = page.waitForResponse((response) =>
      response.url().includes("/files/signed-urls"),
    );
    await gotoReady(chat.path, chat.showsWhole(page));
    // The browser keeps the chat's pass with the chat.
    expect((await pass).status()).toBe(200);
    await Bun.sleep(500);

    await context.clearCookies({ name: LEAD_ID_COOKIE_NAME });
    await gotoReady(chat.path, chat.showsWhole(page));
    await newGuestId(e, leadId);
  });

  e2e.it("has neither text nor images in a cleared browser", async (e) => {
    const { page, context, baseUrl, gotoReady } = e;
    const { leadId, chat } = await guestWithChat(e);
    await gotoReady(chat.path, chat.showsWhole(page));

    // "Clear cookies and site data", from outside the page.
    await page.goto(`${baseUrl}/robots.txt`);
    const devtools = await context.newCDPSession(page);
    await devtools.send("Storage.clearDataForOrigin", {
      origin: new URL(baseUrl).origin,
      storageTypes: "all",
    });
    await context.clearCookies();

    await gotoReady(chat.path, chatReady(page));
    await page.waitForLoadState("networkidle").catch(() => undefined);
    await newGuestId(e, leadId);
    expect(await page.getByText(chat.text).count()).toBe(0);
    expect(await page.locator(`img[src*="${chat.fileId}"]`).count()).toBe(0);
    // The link alone, from the same browser, opens nothing either.
    const image = await context.request.get(`${baseUrl}${chat.fileUrl}`);
    expect(image.ok()).toBe(false);
  });
});
