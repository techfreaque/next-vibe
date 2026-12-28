/**
 * The router can be told to load again while the page still waits for its
 * files: an edited file in dev, a refresh from the app. The router then has no
 * page for a moment. React must not start in it: it would leave the server's
 * page standing, dead, and put a second one below.
 */

import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe, expect } from "vitest";

const SLOW_FILE_MS = 3_000;

declare global {
  interface Window {
    __TSR_ROUTER__?: {
      invalidate: () => Promise<void>;
      /** What the dev server calls after an edit of a route file. */
      _refreshRoute?: () => Promise<void>;
    };
  }
}

describe("E2E: the router loads again before the page is alive", () => {
  const e2e = useE2E("platforms/web/slow-hydration");

  for (const trigger of ["edited file", "refresh"] as const) {
    e2e.it(
      `keeps one page after: ${trigger}`,
      async ({ page, context, gotoReady }) => {
        const alive = (): Promise<void> =>
          page
            .locator("[data-hydrated]")
            .first()
            .waitFor({ state: "attached", timeout: 60_000 });
        await gotoReady("/subscription/buy", alive);

        // Route components come as files of their own.
        await page.route(/tsr-split=component/, async (route) => {
          await new Promise((resolve) => {
            setTimeout(resolve, SLOW_FILE_MS);
          });
          await route.continue();
        });
        await context.addInitScript((isEdit: boolean) => {
          /* oxlint-disable restricted/no-browser-globals -- runs inside the browser page, not app code */
          const timer = setInterval(() => {
            const router = window.__TSR_ROUTER__;
            if (router) {
              clearInterval(timer);
              // The router begins to take over the page in the next tasks.
              setTimeout(() => {
                document.documentElement.dataset["loadedAgain"] = "yes";
                void (isEdit ? router._refreshRoute?.() : router.invalidate());
              }, 100);
            }
          }, 5);
          /* oxlint-enable restricted/no-browser-globals */
        }, trigger === "edited file");
        await page.reload({ waitUntil: "commit" });
        await page
          .locator("html[data-loaded-again]")
          .waitFor({ state: "attached", timeout: 60_000 });
        await alive();
        await page.waitForTimeout(3_000);

        expect(await page.locator("main").count()).toBe(1);
        // The one that is left is the living one.
        const buttons = await page
          .locator("main button")
          .evaluateAll((all) =>
            all.map((button) =>
              Object.keys(button).some((key) => key.startsWith("__react")),
            ),
          );
        expect(buttons.length).toBeGreaterThan(0);
        expect(buttons.every(Boolean)).toBe(true);
      },
      140_000,
    );
  }
});
