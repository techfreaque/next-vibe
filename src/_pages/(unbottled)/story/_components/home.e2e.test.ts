/**
 * E2E: story home - intro hero, the two-way split (chat and self-host)
 * and the universe tabs below it. Every section must actually render
 * (not stuck at opacity 0), the primary CTA goes into the product, phones get
 * no sideways scroll, and old ?tab= deep links open their tab in place.
 * Requires a server (Atlas dev by default): `vibe dev`.
 */

/* oxlint-disable restricted/no-browser-globals -- Playwright evaluates the DOM callbacks inside Chromium. */
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import type { Locator, Page } from "playwright";
import { describe, expect } from "vitest";

import { SITE_FOOTER_ID } from "../constants";
import { scopedTranslation } from "./i18n";

const { t } = scopedTranslation.scopedT(defaultLocale);

const PHONE = { width: 390, height: 844 };
const DESKTOP = { width: 1440, height: 900 };

/** The two split panels and their tab content headings. */
const SIDES = [
  {
    tab: "unbottled",
    title: t("home.splitHero.unbottled.titleLine1"),
    explore: t("home.splitHero.unbottled.ctaExplore"),
    ctaTitle: t("home.ctaUnbottled.title"),
  },
  {
    tab: "personal",
    title: t("home.splitHero.personal.titleLine1"),
    explore: t("home.splitHero.personal.ctaGithub"),
    ctaTitle: t("home.ctaPersonal.title"),
  },
] as const;

async function horizontalOverflow(page: Page): Promise<number> {
  return page.evaluate<number>(
    "document.documentElement.scrollWidth - window.innerWidth",
  );
}

async function waitForTabAlignment(page: Page): Promise<void> {
  await page.waitForFunction(() => {
    const navbar = document.querySelector("div.sticky.top-0");
    const content = document.querySelector("#universe-content");
    const tabs = content?.querySelector(":scope > div.sticky");
    if (!navbar || !content || !tabs) {
      return false;
    }
    const navBottom = navbar.getBoundingClientRect().bottom;
    return (
      Math.abs(content.getBoundingClientRect().top - navBottom) <= 2 &&
      tabs.getBoundingClientRect().top === navBottom
    );
  });
}

/** The split hero renders each panel twice (phone stack + desktop grid); pick the visible one. */
function visibleText(page: Page, text: string): Locator {
  return page
    .getByText(text, { exact: false })
    .filter({ visible: true })
    .first();
}

/** Wait for the selected tab’s scroll-triggered content to become visible. */
async function isVisiblyRendered(page: Page, text: string): Promise<boolean> {
  const el = visibleText(page, text);
  await el.scrollIntoViewIfNeeded();
  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    const visible = await el.evaluate((node) => {
      let n: Element | null = node;
      while (n) {
        if (Number(getComputedStyle(n).opacity) === 0) {
          return false;
        }
        n = n.parentElement;
      }
      return true;
    });
    if (visible) {
      return true;
    }
    await page.waitForTimeout(250);
  }
  return false;
}

function heroHeading(page: Page): Locator {
  return page.getByRole("heading", { name: t("home.splitHero.header") });
}

function primaryCta(page: Page): Locator {
  return page
    .getByRole("link", { name: t("home.splitHero.unbottled.cta") })
    .first();
}

describe("E2E: story home", () => {
  const e2e = useE2E("story/home");

  e2e.it(
    "paints the mobile headline before hydration",
    async ({ page, goto }) => {
      await page.setViewportSize(PHONE);
      await page.route("**/*", (route) =>
        route.request().resourceType() === "script"
          ? route.abort()
          : route.continue(),
      );
      await goto("/story");

      expect(
        await heroHeading(page).evaluate((node) =>
          node.checkVisibility({ checkOpacity: true }),
        ),
      ).toBe(true);
    },
  );

  e2e.it(
    "tells the whole story and every section is visible",
    async ({ page, gotoReady }) => {
      await page.setViewportSize(DESKTOP);
      await gotoReady("/story", async () => {
        await heroHeading(page).waitFor();
        // The heading is visible before React attaches the click handlers.
        await page
          .locator(`#${SITE_FOOTER_ID} [data-hydrated]`)
          .first()
          .waitFor({ state: "attached" });
      });

      expect(await isVisiblyRendered(page, t("home.splitHero.header"))).toBe(
        true,
      );
      for (const side of SIDES) {
        expect(await isVisiblyRendered(page, side.title)).toBe(true);
      }

      // Primary CTA goes straight into the product
      // (the final composer URL, no redirect hop: e32ebdfb21)
      expect(await primaryCta(page).getAttribute("href")).toBe(
        `/${defaultLocale}/threads/incognito/new`,
      );

      // "Explore" opens the unbottled story below the split, in place
      const explore = page
        .getByRole("button", { name: SIDES[0].explore, exact: true })
        .first();
      await explore.scrollIntoViewIfNeeded();
      await explore.click();
      await page.waitForURL(/[?&]tab=unbottled/);
      expect(page.url()).toContain("/story");

      // Regression: sections used to stay at opacity 0 until an observer fired
      expect(await isVisiblyRendered(page, t("home.problem.title"))).toBe(true);
      expect(
        await isVisiblyRendered(
          page,
          t("home.capabilities.models.demo.question"),
        ),
      ).toBe(true);
      expect(await isVisiblyRendered(page, SIDES[0].ctaTitle)).toBe(true);
    },
  );

  e2e.it(
    "hides the footer until a tab is picked and pins the tab bar under the navbar",
    async ({ page, gotoReady }) => {
      await page.setViewportSize(DESKTOP);
      await gotoReady("/story", async () => {
        await heroHeading(page).waitFor();
        await page
          .locator(`#${SITE_FOOTER_ID} [data-hydrated]`)
          .first()
          .waitFor({ state: "attached" });
      });

      // The footer (with its "Featured on" backlinks) stays in the DOM; the
      // client hides it until a tab is picked.
      const footer = page.locator(`#${SITE_FOOTER_ID}`);
      await footer.waitFor({ state: "attached" });
      await footer.waitFor({ state: "hidden" });

      const explore = page
        .getByRole("button", { name: SIDES[0].explore, exact: true })
        .first();
      await explore.scrollIntoViewIfNeeded();
      await explore.click();
      await page.waitForURL(/[?&]tab=unbottled/);
      await footer.waitFor({ state: "visible" });
      await waitForTabAlignment(page);

      // The sticky tab bar sits flush under the navbar (no see-through gap),
      // is opaque and its tabs share the navbar's content edges.
      expect(await isVisiblyRendered(page, t("home.problem.title"))).toBe(true);
      await page.evaluate(
        "window.scrollTo(0, document.getElementById('universe-content').getBoundingClientRect().top + window.scrollY + 400)",
      );
      await page.waitForTimeout(300);
      const geo = await page.evaluate(() => {
        const navbar = document.querySelector("div.sticky.top-0");
        const navInner = navbar?.firstElementChild;
        const bar = document.querySelector("#universe-content > div.sticky");
        const tabs = bar ? [...bar.querySelectorAll("button")] : [];
        const first = tabs[0]?.getBoundingClientRect();
        const last = tabs[tabs.length - 1]?.getBoundingClientRect();
        const navBox = navInner?.getBoundingClientRect();
        const pad = navInner
          ? Number.parseFloat(getComputedStyle(navInner).paddingLeft)
          : 0;
        return {
          navBottom: navbar?.getBoundingClientRect().bottom ?? -1,
          navLeft: (navBox?.left ?? 0) + pad,
          navRight: (navBox?.right ?? 0) - pad,
          barTop: bar?.getBoundingClientRect().top ?? -1,
          barAlpha: bar ? getComputedStyle(bar).backgroundColor : "",
          firstLeft: first?.left ?? -1,
          lastRight: last?.right ?? -1,
        };
      });
      expect(Math.abs(geo.barTop - geo.navBottom)).toBeLessThanOrEqual(1);
      expect(geo.barAlpha).not.toMatch(/\/\s*0?\.\d+\)$/);
      expect(Math.abs(geo.firstLeft - geo.navLeft)).toBeLessThanOrEqual(1);
      expect(Math.abs(geo.lastRight - geo.navRight)).toBeLessThanOrEqual(1);
    },
  );

  e2e.it(
    "keeps sticky tabs flush at 150% zoom",
    async ({ page, gotoReady }) => {
      await page.setViewportSize(DESKTOP);
      await gotoReady("/story?tab=unbottled", async () => {
        await waitForTabAlignment(page);
      });

      const content = page.locator("#universe-content");
      await content.evaluate((node) => {
        document.documentElement.style.zoom = "1.5";
        window.scrollTo({
          top: window.scrollY + node.getBoundingClientRect().top + 400,
          behavior: "instant",
        });
      });

      const { contentTop, gap } = await content.evaluate((node) => {
        const navbar = document.querySelector("div.sticky.top-0");
        const tabs = node.querySelector(":scope > div.sticky");
        return {
          contentTop: node.getBoundingClientRect().top,
          gap:
            tabs && navbar
              ? tabs.getBoundingClientRect().top -
                navbar.getBoundingClientRect().bottom
              : Number.NaN,
        };
      });
      expect(contentTop).toBeLessThan(0);
      expect(gap).toBeCloseTo(0);

      await content
        .locator(':scope > div.sticky button[aria-pressed="true"]')
        .click();
      await waitForTabAlignment(page);
    },
  );

  e2e.it(
    "aligns the tab bar when switching sides on a phone",
    async ({ page, gotoReady }) => {
      await page.setViewportSize(PHONE);
      const tabs = page
        .locator("#universe-content > div.sticky")
        .getByRole("button");
      await gotoReady("/story?tab=unbottled", async () => {
        await tabs.nth(1).waitFor();
        await waitForTabAlignment(page);
      });
      expect(await tabs.count()).toBe(2);

      await tabs.nth(1).click();
      await page.waitForURL(/[?&]tab=personal/);
      await page.getByRole("heading", { name: SIDES[1].ctaTitle }).waitFor();
      await waitForTabAlignment(page);

      await tabs.nth(0).click();
      await page.waitForURL(/[?&]tab=unbottled/);
      await page.getByRole("heading", { name: SIDES[0].ctaTitle }).waitFor();
      await waitForTabAlignment(page);
    },
  );

  e2e.it(
    "demo tool calls render their real widget with results",
    async ({ page, gotoReady }) => {
      await page.setViewportSize(DESKTOP);
      const memoryHeading = page.getByRole("heading", {
        name: t("home.capabilities.memory.title"),
        exact: true,
      });
      const memoryDemo = memoryHeading.locator("../..");
      const steps = memoryDemo.getByTestId("steps-summary");
      await gotoReady("/story?tab=unbottled", async () => {
        await memoryHeading.scrollIntoViewIfNeeded();
        await steps.waitFor();
      });

      // Regression: demos stored fake tool names (`memories-search`), so the
      // card fell back to a collapsed generic header with no widget.
      const demos = [
        { id: "context", path: "/memories/travel/japan-trip.md" },
        { id: "project", path: "/memories/learning/spanish.md" },
      ] as const;
      for (const demo of demos) {
        if (demo.id === "project") {
          await memoryDemo
            .getByRole("button", {
              name: t("home.capabilities.memory.demos.project.tab"),
              exact: true,
            })
            .click();
          await memoryDemo
            .getByText(demos[0].path, { exact: true })
            .waitFor({ state: "hidden" });
        }

        // The compact demo shows the tool result after the visitor opens the steps.
        expect(await steps.getAttribute("aria-expanded")).toBe("false");
        await steps.click();
        // Only the cortex-search widget renders the hit path + its excerpt
        await memoryDemo.getByText(demo.path, { exact: true }).waitFor();
        await memoryDemo
          .getByText(
            t(`home.capabilities.memory.demos.${demo.id}.memoryResult`),
            { exact: true },
          )
          .waitFor();
        expect(
          await memoryDemo.getByText("cortex-search", { exact: true }).count(),
        ).toBe(0);
      }
    },
  );

  e2e.it(
    "fits a phone with no sideways scroll",
    async ({ page, gotoReady }) => {
      await page.setViewportSize(PHONE);
      await gotoReady("/story", async () => {
        await heroHeading(page).waitFor();
      });
      expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);

      // Primary action is a real touch target on phones
      const box = await primaryCta(page).boundingBox();
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(40);

      // The opened story below the split must not overflow either
      await gotoReady("/story?tab=unbottled", async () => {
        await page
          .getByRole("heading", { name: t("home.problem.title") })
          .waitFor();
      });
      await page.waitForTimeout(1500);
      expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
    },
  );

  e2e.it(
    "old ?tab= deep links open their tab in place",
    async ({ page, gotoReady }) => {
      await page.setViewportSize(DESKTOP);
      for (const side of SIDES) {
        await gotoReady(`/story?tab=${side.tab}`, async () => {
          await page
            .getByRole("heading", { name: side.ctaTitle })
            .waitFor({ timeout: 60_000 });
        });
        expect(page.url()).toContain("/story");
        expect(page.url()).toContain(`tab=${side.tab}`);
        // The tab bar is shown with the deep-linked tab available
        expect(
          await page
            .getByRole("button", {
              name: t(`home.splitHero.tab.${side.tab}Sub`),
            })
            .count(),
        ).toBeGreaterThanOrEqual(1);
      }

      for (const tab of ["nextvibe", "referral", "nope"]) {
        await gotoReady(`/story?tab=${tab}`, async () => {
          await heroHeading(page).waitFor();
        });
        expect(
          await page.locator("#universe-content > div.sticky").count(),
        ).toBe(0);
      }
    },
  );
});
