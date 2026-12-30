import {
  E2E_LOCALE,
  E2E_TEST_TIMEOUT_MS,
  resolveE2EBaseUrl,
} from "next-vibe/tooling/testing/e2e/config";
import { launchTestBrowser } from "next-vibe/tooling/testing/e2e/harness";
import { newTestBrowserPage } from "next-vibe/tooling/testing/playwright-test-guard.mjs";
import { protectTestBrowserContext } from "next-vibe/tooling/testing/production-guard.mjs";
import { devices } from "playwright";
import { expect, it } from "vitest";

import { scopedTranslation as streamTranslation } from "../../ai-stream/stream/i18n";
import {
  getTourSelector,
  TOUR_DATA_ATTRS,
} from "../../ai-stream/stream/widget/chat-ui/data-attrs";

it(
  "the microphone button records in a browser without Web Audio",
  async () => {
    const baseURL = resolveE2EBaseUrl();
    expect(baseURL).toBeTruthy();
    if (!baseURL) {
      return;
    }
    const browser = await launchTestBrowser();
    try {
      const context = await browser.newContext({
        ...devices["iPhone 13"],
        baseURL,
        serviceWorkers: "block",
      });
      await protectTestBrowserContext(context);
      await context.addInitScript(() => {
        const Context = globalThis.AudioContext;
        const start = MediaRecorder.prototype.start;
        MediaRecorder.prototype.start = function (slice): void {
          start.call(this, slice);
          document.documentElement.dataset["recorder"] = this.state;
        };
        navigator.mediaDevices.getUserMedia = async (): Promise<MediaStream> =>
          new Context().createMediaStreamDestination().stream;
        Reflect.deleteProperty(globalThis, "AudioContext");
      });
      const page = await newTestBrowserPage(context);
      const pageErrors: string[] = [];
      page.on("pageerror", (error) => pageErrors.push(error.message));
      await page.goto(`/${E2E_LOCALE}/threads/incognito/new`);
      const microphone = page
        .locator(`button${getTourSelector(TOUR_DATA_ATTRS.SPEECH_INPUT)}`)
        .first();
      await microphone.waitFor();
      expect(await page.evaluate(() => typeof AudioContext)).toBe("undefined");
      const stop = page.getByRole("button", {
        name: streamTranslation
          .scopedT(E2E_LOCALE)
          .t("voiceMode.actions.toInput"),
      });
      // The handler exists only after hydration: tap until the panel is there.
      for (let tap = 0; tap < 40 && !(await stop.isVisible()); tap += 1) {
        if (await microphone.isVisible()) {
          await microphone.dispatchEvent("click");
        }
        await page.waitForTimeout(500);
      }
      expect(await stop.isVisible()).toBe(true);
      expect(await page.locator("html").getAttribute("data-recorder")).toBe(
        "recording",
      );
      expect(pageErrors).toEqual([]);
      const shot = process.env["E2E_SCREENSHOT"];
      if (shot) {
        await page.screenshot({ path: shot });
      }
    } finally {
      await browser.close();
    }
  },
  E2E_TEST_TIMEOUT_MS,
);
