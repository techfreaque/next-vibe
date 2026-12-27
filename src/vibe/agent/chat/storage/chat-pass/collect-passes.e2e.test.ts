/**
 * E2E: a browser with many incognito chats collects their passes in the
 * background, goes on after an interruption, and still opens every image once
 * it has a new guest id. Requires a server (Atlas dev by default): `vibe dev`.
 */

import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { getLanguageAndCountryFromLocale } from "next-vibe/core/i18n/core/language-utils";
import { db } from "next-vibe/database";
import { leads } from "next-vibe/identity/lead/db";
import { LeadSource, LeadStatus } from "next-vibe/identity/lead/enum";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe, expect } from "vitest";

import { LEAD_ID_COOKIE_NAME } from "@/env/constants";

import { chatReady, suppressOnboarding } from "../../testing/e2e-seed";
import { seedIncognitoChats } from "../../testing/incognito-seed";
import { MAX_CHATS_PER_REQUEST } from "./constants";

const CHATS = MAX_CHATS_PER_REQUEST + 20;
const NEW_CHAT = "/threads/incognito/new";

describe("E2E: passes of many incognito chats", () => {
  const e2e = useE2E("agent/chat/incognito-collect-passes");

  e2e.it(
    "keeps every image open under a new guest id",
    async ({ page, context, baseUrl, gotoReady, cleanup }) => {
      const leadId = crypto.randomUUID();
      const { language, country } =
        getLanguageAndCountryFromLocale(defaultLocale);
      await db.insert(leads).values({
        id: leadId,
        email: null,
        businessName: "",
        country,
        language,
        source: LeadSource.WEBSITE,
        status: LeadStatus.NEW,
      });
      const chats = await seedIncognitoChats(
        { context, baseUrl },
        Array.from({ length: CHATS }, (_, index) => ({
          title: `Chat ${index}`,
          leadId,
        })),
      );
      cleanup(async () => {
        await Promise.all(chats.map((chat) => chat.removeFile()));
        await db.delete(leads).where(eq(leads.id, leadId));
      });
      await suppressOnboarding(context);
      await context.addCookies([
        {
          name: LEAD_ID_COOKIE_NAME,
          value: leadId,
          url: baseUrl,
          httpOnly: true,
        },
      ]);

      /** Chats per collecting request the server answered. */
      const batches: number[] = [];
      let blocked = false;
      const chatsIn = (postData: string | null): number => {
        const body: { openIncognitoChats?: string[] } = JSON.parse(
          postData ?? "{}",
        );
        return body.openIncognitoChats?.length ?? 0;
      };
      await page.route("**/files/signed-urls", async (route) => {
        if (chatsIn(route.request().postData()) === 0) {
          return route.continue();
        }
        if (blocked && batches.length > 0) {
          return route.abort();
        }
        const response = await route.fetch();
        if (response.ok()) {
          batches.push(chatsIn(route.request().postData()));
        }
        return route.fulfill({ response });
      });
      /** Load the chat page until `count` batches were answered in all. */
      const collect = async (count: number): Promise<void> => {
        for (let load = 0; load < 4 && batches.length < count; load++) {
          await gotoReady(NEW_CHAT, chatReady(page));
          // A failed batch ends the run; the next page load goes on.
          const deadline = Date.now() + 30_000;
          while (batches.length < count && Date.now() < deadline) {
            await Bun.sleep(250);
          }
        }
        // The last answer is stored, and no further batch follows.
        await Bun.sleep(3_000);
        expect(batches).toHaveLength(count);
      };

      // Interrupted after the first batch: the second one never arrives.
      blocked = true;
      await collect(1);
      blocked = false;
      await collect(2);
      expect(batches).toEqual([MAX_CHATS_PER_REQUEST, 20]);

      await context.clearCookies({ name: LEAD_ID_COOKIE_NAME });
      await collect(4);
      const cookie = (await context.cookies()).find(
        ({ name }) => name === LEAD_ID_COOKIE_NAME,
      );
      expect(cookie?.value).toBeDefined();
      expect(cookie?.value).not.toBe(leadId);
      if (cookie) {
        cleanup(async () => {
          await db.delete(leads).where(eq(leads.id, cookie.value));
        });
      }
      const images = await Promise.all(
        chats.map(({ fileUrl }) => context.request.get(`${baseUrl}${fileUrl}`)),
      );
      expect(images.filter((image) => !image.ok())).toEqual([]);
      const never = chats.at(-1);
      if (never) {
        await gotoReady(never.path, never.showsWhole(page));
      }
    },
  );
});
