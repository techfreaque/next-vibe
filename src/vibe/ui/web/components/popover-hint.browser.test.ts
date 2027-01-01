/**
 * Info boxes (token counts, prices, field help) on a phone, T-245: the token
 * box stayed open while the chat scrolled, followed the page and covered the
 * composer. Real touch input in Chromium; needs no server.
 */

/* oxlint-disable restricted/no-browser-globals -- Playwright evaluates the DOM callbacks inside Chromium. */
import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { join } from "node:path";

import type { Browser, Locator, Page } from "playwright";
import { chromium } from "playwright";

const PHONE = { width: 390, height: 844 };
const PHONE_WITH_KEYBOARD = { width: 390, height: 420 };
const DESKTOP = { width: 1280, height: 800 };

let browser: Browser;
let script = "";

beforeAll(async () => {
  const build = await Bun.build({
    entrypoints: [join(import.meta.dir, "popover-hint.fixture.tsx")],
    target: "browser",
    define: { "process.env.NODE_ENV": '"production"' },
  });
  script = (await build.outputs[0]?.text()) ?? "";
  browser = await chromium.launch();
}, 60_000);

afterAll(async () => {
  await browser?.close();
});

async function openPage(
  viewport: { width: number; height: number },
  touch: boolean,
): Promise<Page> {
  const context = await browser.newContext({
    viewport,
    hasTouch: touch,
    isMobile: touch,
  });
  const page = await context.newPage();
  await page.setContent(
    '<!doctype html><meta name="viewport" content="width=device-width"><body style="margin:0"><div id="root"></div></body>',
  );
  await page.addScriptTag({ content: script });
  await page
    .getByTestId("trigger")
    .evaluate((el) => el.scrollIntoView({ block: "center" }));
  return page;
}

/** Drag a finger over the page, like a reader scrolling the chat. */
async function fingerScroll(page: Page, distance: number): Promise<void> {
  const session = await page.context().newCDPSession(page);
  await session.send("Input.synthesizeScrollGesture", {
    x: 60,
    y: 100,
    yDistance: distance,
    gestureSourceType: "touch",
  });
}

function box(page: Page): Locator {
  return page.getByTestId("box");
}

async function appScroll(page: Page, distance: number): Promise<void> {
  await page.getByTestId("scroller").evaluate((el, by) => {
    el.scrollTop += by;
  }, distance);
}

describe("info popover on a phone", () => {
  for (const viewport of [PHONE, PHONE_WITH_KEYBOARD]) {
    it(`opens above its trigger inside the viewport and toggles, ${viewport.height}px high`, async () => {
      const page = await openPage(viewport, true);
      await page.getByTestId("trigger").tap();
      await box(page).waitFor();
      // Past the open animation, and past any second event of the same tap.
      await page.waitForTimeout(400);
      const dialog = await page.getByRole("dialog").boundingBox();
      const trigger = await page.getByTestId("trigger").boundingBox();
      if (!dialog || !trigger) {
        expect.unreachable("box or trigger has no layout");
      }
      expect(dialog.x).toBeGreaterThanOrEqual(8);
      expect(dialog.x + dialog.width).toBeLessThanOrEqual(viewport.width - 8);
      expect(
        dialog.y + dialog.height <= trigger.y ||
          dialog.y >= trigger.y + trigger.height,
      ).toBe(true);
      await page.getByTestId("trigger").tap();
      await box(page).waitFor({ state: "detached" });
      await page.context().close();
    });
  }

  it("closes when a finger scrolls the chat", async () => {
    const page = await openPage(PHONE, true);
    await page.getByTestId("trigger").tap();
    await box(page).waitFor();
    await fingerScroll(page, 80);
    await box(page).waitFor({ state: "detached", timeout: 2000 });
    await page.context().close();
  });

  it("closes on a tap on plain text", async () => {
    const page = await openPage(PHONE, true);
    await page.getByTestId("trigger").tap();
    await box(page).waitFor();
    await page.touchscreen.tap(60, 60);
    await box(page).waitFor({ state: "detached", timeout: 2000 });
    await page.context().close();
  });

  it("survives a streaming reply's scroll until its trigger is out of sight", async () => {
    const page = await openPage(PHONE, true);
    await page.getByTestId("trigger").tap();
    await box(page).waitFor();
    await appScroll(page, 20);
    await page.waitForTimeout(300);
    expect(await box(page).count()).toBe(1);
    await appScroll(page, -500);
    await box(page).waitFor({ state: "detached", timeout: 2000 });
    await page.context().close();
  });

  it("leaves the composer focused, so the keyboard stays up", async () => {
    const page = await openPage(PHONE, true);
    await page.getByTestId("composer").tap();
    await page.getByTestId("trigger").tap();
    await box(page).waitFor();
    await page.waitForTimeout(200);
    expect(
      await page
        .getByTestId("composer")
        .evaluate((el) => el === document.activeElement),
    ).toBe(true);
    await page.context().close();
  });

  it("drops a pinned field tooltip on scroll too", async () => {
    const page = await openPage(PHONE, true);
    const tooltip = page.getByTestId("tooltip-box").first();
    await page.getByTestId("tooltip-trigger").tap();
    await tooltip.waitFor();
    await fingerScroll(page, 80);
    await tooltip.waitFor({ state: "detached", timeout: 2000 });
    await page.context().close();
  });
});

describe("info popover with mouse and keyboard", () => {
  it("opens on hover without taking focus and closes on leave", async () => {
    const page = await openPage(DESKTOP, false);
    await page.getByTestId("composer").focus();
    await page.getByTestId("trigger").hover();
    await box(page).waitFor();
    await box(page).hover();
    await page.waitForTimeout(300);
    expect(await box(page).count()).toBe(1);
    await page.mouse.move(5, 5);
    await box(page).waitFor({ state: "detached" });
    expect(
      await page
        .getByTestId("composer")
        .evaluate((el) => el === document.activeElement),
    ).toBe(true);
    await page.context().close();
  });

  it("is a named dialog that Enter opens and Escape closes, back on the trigger", async () => {
    const page = await openPage(DESKTOP, false);
    const trigger = page.getByRole("button", { name: "368K Tokens" });
    await trigger.focus();
    // Focus alone shows it, Enter steps into it.
    const dialog = page.getByRole("dialog", { name: "368K Tokens" });
    await dialog.waitFor();
    await trigger.and(page.locator(":focus")).waitFor();
    await page.keyboard.press("Enter");
    await dialog.and(page.locator(":focus-within")).waitFor();
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "detached" });
    // Radix restores focus in a task after the dialog is detached.
    await trigger.and(page.locator(":focus")).waitFor();
    await page.context().close();
  });
});

describe("info popover inside a row, a button or a link", () => {
  const chosen = (page: Page): Promise<string> =>
    page.getByTestId("chosen").innerText();

  it("leaves mouse clicks on the price to the row, before and after the box shows", async () => {
    const page = await openPage(DESKTOP, false);
    const price = page.getByTestId("row-price");
    await price.click();
    expect(await chosen(page)).toBe("1");
    await page.waitForTimeout(400);
    expect(await page.getByTestId("row-box").count()).toBe(0);
    await page.mouse.move(5, 5);
    await price.hover();
    await page.getByTestId("row-box").waitFor();
    await page.getByTestId("row-box").click();
    expect(await chosen(page)).toBe("1");
    await price.click();
    expect(await chosen(page)).toBe("2");
    await page.getByTestId("row-box").waitFor({ state: "detached" });
    await page.getByTestId("link-price").click();
    expect(new URL(page.url()).hash).toBe("#model");
    await page.context().close();
  });

  it("opens the box on a tap on the price, and chooses right beside it", async () => {
    const page = await openPage(PHONE, true);
    const price = page.getByTestId("row-price");
    await price.tap();
    await page.getByTestId("row-box").waitFor();
    expect(await chosen(page)).toBe("0");
    await price.tap();
    await page.getByTestId("row-box").waitFor({ state: "detached" });
    const area = await price.boundingBox();
    if (!area) {
      expect.unreachable("price has no layout");
    }
    // Chromium itself moves a tap up to about 8 px to the nearest target.
    await page.touchscreen.tap(area.x - 12, area.y + area.height / 2);
    expect(await chosen(page)).toBe("1");
    await page.getByTestId("link-price").tap();
    await page.getByTestId("link-box").waitFor();
    expect(page.url()).not.toContain("#model");
    await page.context().close();
  });

  it("chooses with Enter on the row and opens the box with Enter on the price", async () => {
    const page = await openPage(DESKTOP, false);
    await page.getByTestId("row").focus();
    await page.keyboard.press("Enter");
    expect(await chosen(page)).toBe("1");
    await page.keyboard.press("Tab");
    await page.getByTestId("row-box").waitFor();
    await page.keyboard.press("Enter");
    expect(await chosen(page)).toBe("1");
    expect(await page.getByTestId("row-box").count()).toBe(1);
    await page.context().close();
  });
});
