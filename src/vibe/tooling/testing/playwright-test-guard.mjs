import { chromium } from "playwright-core";

import {
  assertTestEnvironment,
  assertTestTarget,
  productionCdpRequestPatterns,
  protectTestBrowserContext,
} from "./production-guard.mjs";

/** @param {import("playwright-core").CDPSession} session */
async function blockProductionOnPage(session) {
  await session.send("Network.setBypassServiceWorker", { bypass: true });
  const patterns = productionCdpRequestPatterns();
  if (patterns.length === 0) {
    return;
  }
  session.on("Fetch.requestPaused", ({ requestId }) => {
    void session
      .send("Fetch.failRequest", {
        requestId,
        errorReason: "BlockedByClient",
      })
      .catch(() => undefined);
  });
  await session.send("Fetch.enable", { patterns });
}

/**
 * Attach to a local Chromium for a test. Keep this connection open while the
 * test runs so Chromium also checks the destination of redirects.
 * @param {string} endpoint
 */
export async function connectTestBrowser(endpoint) {
  assertTestEnvironment();
  assertTestTarget(endpoint, "Test browser CDP endpoint", true);
  const browser = await chromium.connectOverCDP(endpoint);
  try {
    for (const context of browser.contexts()) {
      await protectTestBrowserContext(context);
      for (const page of context.pages()) {
        await blockProductionOnPage(await context.newCDPSession(page));
      }
    }
    return browser;
  } catch (error) {
    await browser.close();
    // oxlint-disable-next-line restricted/no-throw -- refusing to run a browser test without its guard
    throw error;
  }
}

/** @param {import("playwright-core").BrowserContext} context */
export async function newTestBrowserPage(context) {
  const page = await context.newPage();
  await blockProductionOnPage(await context.newCDPSession(page));
  return page;
}
