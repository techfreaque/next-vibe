/**
 * E2E: the browser drops its cookies while a chat page is open.
 * A guest's message still goes out, under a new guest identity. A browser that
 * keeps no cookies and an account that was signed out get told what to do, and
 * nobody loses the text they typed.
 * Requires a server (Atlas dev by default): `vibe dev`.
 */

import { scopedTranslation as leadTranslation } from "next-vibe/identity/middleware/lead-id/i18n";
import type { E2EFixtures } from "next-vibe/tooling/testing/e2e/harness";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import type { Locator } from "playwright";
import { describe, expect } from "vitest";

import { CREATE_KINDS } from "next-vibe/agent/media/media-studio/create-kinds";
import { scopedTranslation as studioTranslation } from "next-vibe/agent/media/media-studio/i18n";
import { AUTH_TOKEN_COOKIE_NAME, LEAD_ID_COOKIE_NAME } from "@/env/constants";

import { until } from "../../agent/ai-stream/testing/e2e-chat";
import {
  chatReady,
  createE2EUser,
  deleteE2EUser,
  signInAs,
  suppressOnboarding,
} from "../../agent/chat/testing/e2e-seed";

const STREAM = "**/vibe/agent/ai-stream/stream";
const TEXT = "Is my message still here?";

/** Opens a new chat, drops every cookie and types a message. */
async function typeAfterCookieLoss(
  { page, context, gotoReady }: E2EFixtures,
  path: string,
): Promise<Locator> {
  await suppressOnboarding(context);
  await gotoReady(path, chatReady(page));
  await page.waitForLoadState("networkidle").catch(() => undefined);
  await context.clearCookies();
  const composer = page.locator("form[data-hydrated] textarea").first();
  await composer.fill(TEXT);
  return composer;
}

/** The composer empties on send and gets the text back when it failed. */
async function keepsText(composer: Locator): Promise<void> {
  await composer
    .page()
    .waitForFunction(
      (text) =>
        document.querySelector<HTMLTextAreaElement>(
          "form[data-hydrated] textarea",
        )?.value === text,
      TEXT,
    );
}

describe("E2E: cookies lost while a page is open", () => {
  const e2e = useE2E("identity/lost-identity");

  e2e.it("sends a guest's message under a new identity", async (e) => {
    const { page, context } = e;
    const composer = await typeAfterCookieLoss(e, "/threads/incognito/new");
    // The page's other reads renew the identity too: only the send is tested.
    const cookies: string[] = [];
    const repeated = Promise.withResolvers<void>();
    await page.route(STREAM, async (route) => {
      const cookie = (await route.request().allHeaders())["cookie"] ?? "";
      cookies.push(cookie);
      if (cookie.includes(LEAD_ID_COOKIE_NAME)) {
        // Accepted from here on. Answer in place of the server: no paid turn.
        await route.abort();
        repeated.resolve();
        return;
      }
      await route.continue();
    });
    await composer.press("Enter");
    await repeated.promise;
    expect(cookies.length).toBeLessThanOrEqual(2);
    expect(
      (await context.cookies()).some(
        ({ name }) => name === LEAD_ID_COOKIE_NAME,
      ),
    ).toBe(true);
    expect(await page.getByText("Authentication error").count()).toBe(0);
  });

  e2e.it("tells a browser without cookies what to allow", async (e) => {
    const { page } = e;
    // What a blocking browser does: the page stores no cookie, and a new
    // document brings none.
    await page.addInitScript(() => {
      const cookie = Object.getOwnPropertyDescriptor(
        Document.prototype,
        "cookie",
      );
      Object.defineProperty(document, "cookie", {
        configurable: true,
        get: () => cookie?.get?.call(document),
        set: () => undefined,
      });
    });
    await page.route("**/threads/**", async (route) =>
      route.request().resourceType() === "fetch" &&
      !route.request().url().includes("/api/")
        ? route.fulfill({ status: 200, contentType: "text/html", body: "" })
        : route.fallback(),
    );
    const composer = await typeAfterCookieLoss(e, "/threads/incognito/new");
    await composer.press("Enter");
    await page.getByText("blocking this site's cookies").first().waitFor();
    await keepsText(composer);
  });

  e2e.it(
    "asks a signed-out account to sign in and repeats nothing",
    async (e) => {
      const { page, context, cleanup, uniqueEmail } = e;
      const owner = await createE2EUser(uniqueEmail("lostid"));
      cleanup(() => deleteE2EUser(owner));
      await signInAs(e, owner);
      const composer = await typeAfterCookieLoss(e, "/threads/private/new");
      let sends = 0;
      page.on("request", (request) => {
        if (request.url().endsWith("/vibe/agent/ai-stream/stream")) {
          sends += 1;
        }
      });
      await composer.press("Enter");
      await page
        .getByText("You are no longer signed in here")
        .first()
        .waitFor();
      await keepsText(composer);
      expect(sends).toBe(1);
      expect(
        (await context.cookies()).some(
          ({ name }) => name === AUTH_TOKEN_COOKIE_NAME,
        ),
      ).toBe(false);
    },
  );

  e2e.it(
    "renders every Studio form for a crawler without starting a guest session",
    async ({ page, context, goto }) => {
      const session = await context.newCDPSession(page);
      await session.send("Network.setUserAgentOverride", {
        userAgent: "Googlebot/2.1",
      });
      const unexpectedRequests: string[] = [];
      page.on("request", (request) => {
        const path = new URL(request.url()).pathname;
        if (
          path.endsWith("/vibe/agent/media-studio/history") ||
          (path.includes("/media-studio") &&
            request.resourceType() === "fetch" &&
            request.headers()["accept"] === "text/html")
        ) {
          unexpectedRequests.push(path);
        }
      });
      const locale = "en-GLOBAL";
      const { t } = studioTranslation.scopedT(locale);
      const { t: tLead } = leadTranslation.scopedT(locale);
      const submit = {
        image: t("submitImage"),
        video: t("submitVideo"),
        music: t("submitMusic"),
        sound: t("submitSound"),
        speech: t("submitSpeech"),
        transcribe: t("submitTranscribe"),
      };

      await goto("/media-studio", locale);
      const available = new Set<string>();
      for (const kind of CREATE_KINDS) {
        const card = page
          .locator(`a[href="/${locale}/media-studio/${kind}"]`)
          .first();
        await card.waitFor();
        if (
          !(await card.getByText(t("unavailable"), { exact: true }).count())
        ) {
          available.add(kind);
        }
      }
      expect(available.size).toBeGreaterThan(0);
      for (const kind of CREATE_KINDS) {
        await goto(`/media-studio/${kind}`, locale);
        const studioContent = available.has(kind)
          ? page
              .getByTestId("endpoint-submit")
              .filter({ hasText: submit[kind] })
          : page.getByText(t("unavailable"), { exact: true }).first();
        await studioContent.waitFor();
        expect(
          await page.locator('meta[name="vibe-verified-crawler"]').count(),
        ).toBe(1);
        expect(
          await page.getByText(tLead("toolsUnavailable.description")).count(),
        ).toBe(0);
      }
      expect(unexpectedRequests).toEqual([]);
      expect(
        (await context.cookies()).some(
          ({ name }) => name === LEAD_ID_COOKIE_NAME,
        ),
      ).toBe(false);
    },
  );

  e2e.it(
    "shows the Studio form after a document without a guest identity",
    async ({ page, context, goto }) => {
      // What a too slow guest creation leaves behind: the page, but no cookie.
      // A client hint we never ask for makes the server answer this way.
      await page.setExtraHTTPHeaders({ "sec-ch-ua-arch": '"x86"' });
      const answered = page.waitForResponse(
        (response) => response.request().resourceType() === "document",
      );
      const opened = goto("/media-studio/image");
      const document = await answered;
      await page.setExtraHTTPHeaders({});
      await opened;
      await page.locator("textarea").first().waitFor();
      expect(await document.headerValue("set-cookie")).toBeNull();
      await until("the Studio guest cookie to arrive", async () =>
        (await context.cookies()).some(
          ({ name }) => name === LEAD_ID_COOKIE_NAME,
        ),
      );
    },
  );
});
