/**
 * Favorites Cross-Instance Sync in isolated Chromium
 *
 * Verifies that adding tutor skill favorites on atlas via the browser UI
 * propagates to hermes via remote events AND appears in the hermes browser UI.
 *
 * Runs twice — once per transport mode:
 *   Round 1: direct-http  (atlas→hermes via HTTP POST to hermes bridge)
 *   Round 2: reverse-ws   (atlas emits on WS hub; hermes connector picks it up)
 *
 * Transport semantics:
 *   transportMode      = how THIS side (atlas) sends TO the remote (hermes)
 *   remoteTransportMode = how the remote (hermes) sends back to THIS side (atlas)
 *
 * Flow:
 *   beforeAll:
 *     - connect to hermes, configure syncScope (favorites: true)
 *     - open ATLAS browser tab, login on atlas (port 3000)
 *     - open HERMES browser tab, login on hermes (port 3002)
 *     - navigate both to their favorites pages
 *     - clean pre-existing tutor favs; assert 0 tutor cards in hermes browser
 *   Per round:
 *     - add the career-coach variants through the Atlas browser
 *     - wait for the Headhunter variant to appear through live sync
 *     - delete the test favorites on Atlas through its endpoint
 *     - assert the variant disappears on Hermes without a page reload
 *   afterAll: final cleanup, disconnect, unregister
 *
 * Hermes verification: browser ONLY — no sendTestRequest instanceId:"hermes",
 * no DB queries. The browser IS the truth for hermes state.
 *
 * Requires the same revision on two disposable servers configured through
 * VIBE_TEST_ATLAS_URL, VIBE_TEST_HERMES_URL and the fixture database URLs.
 */

import "server-only";

import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { identityEnv } from "next-vibe/identity/env";
import { launchTestBrowser } from "next-vibe/tooling/testing/e2e/harness";
import { newTestBrowserPage } from "next-vibe/tooling/testing/playwright-test-guard.mjs";
import { protectTestBrowserContext } from "next-vibe/tooling/testing/production-guard.mjs";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import type { Browser, Page } from "playwright";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  ATLAS_URL,
  connectToHermes,
  disconnectFromHermes,
  hasIsolatedSyncFixture,
  LOCAL_DEV_URL,
  readServerPort,
  resolveDevUser,
  resolveProdUserId,
  resolveRemoteUrlSync,
  unregisterDevFromHermes,
} from "../../ai-stream/testing/remote-setup";
import { scopedTranslation as skillByIdScopedTranslation } from "../[id]/i18n";

/** The skill page's "add every variant to favorites" button label. */
const ADD_ALL_LABEL = skillByIdScopedTranslation
  .scopedT("en-US")
  .t("get.addAllToFavorites");
const _atlasPort = readServerPort(".tmp/.atlas.pid");
const _hermesPort = readServerPort(".tmp/.hermes-dev.pid");
const isolatedPair = hasIsolatedSyncFixture();
const _hermesUrl = isolatedPair ? resolveRemoteUrlSync() : null;
if (isolatedPair) {
  expect(_atlasPort).toBe(Number(new URL(ATLAS_URL).port));
  expect(_hermesPort).toBe(Number(new URL(LOCAL_DEV_URL).port));
  expect(_hermesUrl).toBe(LOCAL_DEV_URL);
}

if (!_atlasPort || !_hermesPort || !_hermesUrl) {
  describe.skip("Favorites sync browser E2E requires a disposable server pair", () => {
    it.skip("skipped", () => undefined);
  });
}

if (_atlasPort && _hermesPort && _hermesUrl) {
  describe("Favorites sync browser E2E", () => {
    const TEST_TIMEOUT = 120_000;
    const ATLAS_BASE = ATLAS_URL;
    const HERMES_BASE = _hermesUrl;
    const HERMES_FAVORITES_URL = `${HERMES_BASE}/en-US/tools/favorites?cat=ai`;
    // skill-get panel URL — shows "Add All" once career-coach favs are cleaned
    const ATLAS_SKILL_URL = `${ATLAS_BASE}/en-US/tools/skill-get?cat=ai&id=career-coach`;
    const SKILL_ID = "career-coach";

    let atlasUser: JwtPrivatePayloadType;
    let prodUserId: string;
    let suiteFailed = false;
    let browser: Browser | undefined;
    let atlasPage: Page;
    let hermesPage: Page;

    function fit(
      name: string,
      fn: () => Promise<void>,
      timeout?: number,
    ): void {
      it(
        name,
        async () => {
          if (suiteFailed) {
            expect(false, `[${name}] previous step failed — aborting`).toBe(
              true,
            );
            return;
          }
          try {
            await fn();
          } catch (err) {
            suiteFailed = true;
            // oxlint-disable-next-line restricted-syntax
            throw err;
          }
        },
        timeout ?? TEST_TIMEOUT,
      );
    }

    async function loginBrowser(page: Page, baseUrl: string): Promise<void> {
      const loginUrl = `${baseUrl}/en-US/user/login`;
      await page.goto(loginUrl);
      const form = page.locator("[data-hydrated]").filter({
        has: page.getByRole("textbox", { name: /Your Email/i }),
      });
      await form.getByRole("textbox", { name: /Your Email/i }).fill(
        identityEnv.VIBE_ADMIN_USER_EMAIL,
      );
      await form.getByLabel(/Your Password/i).fill(
        identityEnv.VIBE_ADMIN_USER_PASSWORD,
      );
      const loggedIn = page.waitForURL((url) => !url.pathname.endsWith("/user/login"));
      await form.getByRole("button", { name: "Login", exact: true }).click();
      await loggedIn;
    }

    /**
     * API cleanup: delete all career-coach favorites from atlas.
     * The relay propagates deletes to hermes automatically.
     */
    async function cleanCareerCoachOnAtlasApi(): Promise<void> {
      const favListDef = (await import("./definition")).default;
      const favDelDef = (await import("./[id]/definition")).default;
      const list = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: favListDef.GET,
        data: {},
        user: atlasUser,
      });
      if (!list.success) {
        return;
      }
      const toDelete = list.data.favorites.filter((f: { skillId: string }) =>
        f.skillId.startsWith(SKILL_ID),
      );
      if (toDelete.length === 0) {
        return;
      }
      process.stdout.write(
        `[cleanup] removing ${toDelete.length} pre-existing ${SKILL_ID} favs from atlas\n`,
      );
      await Promise.allSettled(
        toDelete.map((f: { id: string }) =>
          sendTestRequest({
            toolExecutionContext: undefined,
            endpoint: favDelDef.DELETE,
            urlPathParams: { id: f.id },
            user: atlasUser,
          }),
        ),
      );
    }

    /**
     * Add career-coach favorites via atlas browser:
     * navigate to skill-get panel, wait for "Add All", click it.
     */
    async function addFavViaAtlasBrowser(): Promise<void> {
      await atlasPage.goto(ATLAS_SKILL_URL);
      await atlasPage.getByRole("button", { name: ADD_ALL_LABEL, exact: true }).click();
    }

    // "Add All" creates the two variants one after the other, and only the
    // favorites use their names. A round that went on after the first one
    // cleaned up before the second existed, or while its relay was still on
    // the way: hermes kept it, and the next round started with a leftover
    // (CI 2026-12-27: two failed runs synced 9 favorites here, five passes 8).
    const CAREER_COACH_VARIANTS = ["Headhunter", "Speedy Intern"] as const;

    async function countCareerCoachInHermes(): Promise<number> {
      const counts = await Promise.all(
        CAREER_COACH_VARIANTS.map((name) =>
          hermesPage.getByText(name, { exact: true }).count(),
        ),
      );
      return counts.reduce((sum, count) => sum + count, 0);
    }

    async function assertNoCareerCoachInHermes(): Promise<void> {
      for (const name of CAREER_COACH_VARIANTS) {
        await hermesPage.getByText(name, { exact: true })
          .waitFor({ state: "hidden" });
      }
    }

    // The page folds a skill's further variants behind "N more models", so the
    // second card is on the page only after opening the group like a person
    // does. The group has that button only once the second variant arrived.
    async function waitForCareerCoachInHermes(): Promise<void> {
      const [first, second] = CAREER_COACH_VARIANTS;
      const group = hermesPage.locator("div")
        .filter({ has: hermesPage.getByText("Career Coach", { exact: true }) })
        .filter({ has: hermesPage.getByText(first, { exact: true }) })
        .last();
      await group.getByRole("button", { name: /more models$/ }).click();
      await group.getByText(second, { exact: true }).waitFor();
      await group.getByText(first, { exact: true }).waitFor();
    }

    /**
     * Switch atlas→hermes transport mode via PATCH.
     * transportMode = how atlas reaches hermes.
     * The PATCH handler automatically mirrors remoteTransportMode to the hermes row.
     */
    async function switchTransportMode(
      mode: "direct-http" | "reverse-ws",
    ): Promise<void> {
      const connByIdDef = (
        await import("next-vibe/remote-connection/[instanceId]/definition")
      ).default;
      const result = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: connByIdDef.PATCH,
        data: { transportMode: mode },
        urlPathParams: { instanceId: "hermes" },
        user: atlasUser,
      });
      expect(
        result.success,
        `switch to ${mode} failed: ${result.message}`,
      ).toBe(true);

      const status = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: connByIdDef.GET,
        urlPathParams: { instanceId: "hermes" },
        user: atlasUser,
      });
      expect(status.success, status.message).toBe(true);
      if (status.success) {
        expect(status.data.transportMode).toBe(mode);
        process.stdout.write(
          `[transport] atlas transportMode=${status.data.transportMode} remoteTransportMode=${status.data.remoteTransportMode}\n`,
        );
      }
    }

    // ── Setup / teardown ──────────────────────────────────────────────────

    beforeAll(async () => {
      const resolved = await resolveDevUser(identityEnv.VIBE_ADMIN_USER_EMAIL);
      expect(resolved, "Admin user not found in atlas DB").toBeTruthy();
      if (!resolved) {
        return;
      }
      atlasUser = resolved;

      prodUserId = await resolveProdUserId();
      await connectToHermes(atlasUser, LOCAL_DEV_URL, {
        syncScope: { favorites: true },
      });

      // Clean pre-existing career-coach favs via API (relay propagates deletes to hermes)
      await cleanCareerCoachOnAtlasApi();
      browser = await launchTestBrowser();
      const [atlasContext, hermesContext] = await Promise.all([
        browser.newContext({ serviceWorkers: "block" }),
        browser.newContext({ serviceWorkers: "block" }),
      ]);
      await Promise.all([
        protectTestBrowserContext(atlasContext),
        protectTestBrowserContext(hermesContext),
      ]);
      [atlasPage, hermesPage] = await Promise.all([
        newTestBrowserPage(atlasContext),
        newTestBrowserPage(hermesContext),
      ]);

      // Login both browser sessions in parallel
      await Promise.all([
        loginBrowser(atlasPage, ATLAS_BASE),
        loginBrowser(hermesPage, HERMES_BASE),
      ]);

      // Navigate hermes to favorites page, atlas to skill-get panel
      await Promise.all([
        (async (): Promise<void> => {
          await atlasPage.goto(ATLAS_SKILL_URL);
          await atlasPage.getByRole("button", { name: ADD_ALL_LABEL, exact: true }).waitFor();
        })(),
        (async (): Promise<void> => {
          await hermesPage.goto(HERMES_FAVORITES_URL);
          await hermesPage.getByText("Favorites", { exact: true }).first().waitFor();
        })(),
      ]);

      process.stdout.write(`[browser] sessions ready\n`);

      // Assert clean slate — no career-coach cards in hermes before tests
      await assertNoCareerCoachInHermes();
    }, TEST_TIMEOUT);

    afterAll(async () => {
      try {
        await browser?.close();
      } finally {
        if (atlasUser) {
          await cleanCareerCoachOnAtlasApi();
          await disconnectFromHermes(atlasUser.id);
        }
        if (prodUserId) {
          await unregisterDevFromHermes(prodUserId, LOCAL_DEV_URL);
        }
      }
    }, TEST_TIMEOUT);

    // ── Round 1: direct-http ──────────────────────────────────────────────
    // atlas.transportMode = "direct-http" → atlas POSTs bridge event to hermes

    fit("FSB1 [direct-http]: hermes has no Headhunter card before add", async () => {
      expect(await countCareerCoachInHermes()).toBe(0);
    });

    fit("FSB2 [direct-http]: add career-coach on atlas via browser UI", async () => {
      await addFavViaAtlasBrowser();
    });

    fit("FSB3 [direct-http]: career-coach appears in hermes browser (WS event, no reload)", async () => {
      await waitForCareerCoachInHermes();
    });

    fit("FSB4 [direct-http]: clean via API → Headhunter gone in hermes browser (no reload)", async () => {
      await cleanCareerCoachOnAtlasApi();
      await assertNoCareerCoachInHermes();
    });

    // ── Round 2: reverse-ws ───────────────────────────────────────────────
    // atlas.transportMode = "reverse-ws" → atlas emits on atlas WS hub;
    // hermes connector (subscribed to atlas WS) picks it up and applies

    fit("FSB5 [reverse-ws]: switch atlas→hermes transport to reverse-ws", async () => {
      await switchTransportMode("reverse-ws");
    });

    fit("FSB6 [reverse-ws]: hermes has no Headhunter card before add", async () => {
      expect(await countCareerCoachInHermes()).toBe(0);
    });

    fit("FSB7 [reverse-ws]: add career-coach on atlas via browser UI", async () => {
      await addFavViaAtlasBrowser();
    });

    fit("FSB8 [reverse-ws]: career-coach appears in hermes browser (reverse-ws, no reload)", async () => {
      await waitForCareerCoachInHermes();
    });

    fit("FSB9 [reverse-ws]: clean via API → Headhunter gone in hermes browser (no reload), restore transport", async () => {
      await cleanCareerCoachOnAtlasApi();
      await assertNoCareerCoachInHermes();

      // Restore to direct-http for next run
      await switchTransportMode("direct-http");
    });
  });
}
