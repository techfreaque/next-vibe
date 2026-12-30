/**
 * A tab on an old build in a real browser. The dev server has no build id, so
 * the page's and the server's are set here. `window.name` outlives a page load
 * in the same tab and tells the next document its own. The first is old.
 */

import { DOM_IDS } from "next-vibe/agent/chat/threads/[threadId]/messages/widget/layout";
import { ChatMessageRole, ThreadStreamingState } from "next-vibe/agent/chat/enum";
import {
  chatReady,
  createE2EUser,
  deleteE2EUser,
  seedMessage,
  seedThread,
  signInAs,
  suppressOnboarding,
} from "next-vibe/agent/chat/testing/e2e-seed";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { E2E_ARTIFACTS_DIR } from "next-vibe/tooling/testing/e2e/config";
import type { E2EFixtures } from "next-vibe/tooling/testing/e2e/harness";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { scopedTranslation } from "next-vibe/unified-ui/templates/states/i18n";
import type { Page } from "playwright";
import { describe, expect } from "vitest";

const OLD = "a".repeat(40);
const NEW = "b".repeat(40);
/** Longer than STALE_CONFIRM_MS and IDLE_MS. */
const LATER_MS = 10 * 60_000;
const CHECK_INTERVAL_MS = 15_000;
/** The page checks every 100 ms here, so this is ten chances to switch. */
const SETTLE_MS = 1_000;

interface Served {
  page: string;
  server: string;
}

/** Runs in the browser before every document. */
function installBuilds([first, checkIntervalMs]: [Served, number]): void {
  /* eslint-disable restricted/no-browser-globals -- init script runs inside the browser page, not app code */
  const builds: Served = window.name.startsWith("{")
    ? JSON.parse(window.name)
    : first;
  const find = Document.prototype.getElementById;
  Document.prototype.getElementById = function getElementById(id): HTMLElement | null {
    if (id !== "__NEXT_DATA__") {
      return find.call(this, id);
    }
    const data = this.createElement("script");
    data.textContent = JSON.stringify({ buildId: builds.page });
    return data;
  };
  const request = window.fetch.bind(window);
  window.fetch = Object.assign(
    async (...args: Parameters<typeof fetch>): Promise<Response> => {
      const response = await request(...args);
      try {
        response.headers.set("x-vibe-server-build", builds.server);
        return response;
      } catch {
        const headers = new Headers(response.headers);
        headers.set("x-vibe-server-build", builds.server);
        return new Response(response.body, {
          status: response.status,
          statusText: response.statusText,
          headers,
        });
      }
    },
    window.fetch,
  );
  const every = window.setInterval.bind(window);
  Object.assign(window, {
    setInterval: (run: () => void, ms?: number): number =>
      every(run, ms === checkIntervalMs ? 100 : ms),
  });
  /* eslint-enable restricted/no-browser-globals */
}

async function markDocument(page: Page): Promise<void> {
  await page.evaluate(() => {
    document.documentElement.dataset["sameDocument"] = "";
  });
}

function sameDocument(page: Page): Promise<boolean> {
  return page.evaluate(
    () => document.documentElement.dataset["sameDocument"] !== undefined,
  );
}

/**
 * The time after which the tab may switch passes. `next` is what the document
 * after this one finds.
 */
async function wait(page: Page, next: Served): Promise<void> {
  await markDocument(page);
  await page.evaluate(
    ([builds, later]) => {
      const now = Date.now.bind(Date);
      window.name = JSON.stringify(builds);
      Date.now = (): number => now() + later;
    },
    [next, LATER_MS] as const,
  );
}

async function hide(page: Page): Promise<void> {
  await page.evaluate(() => {
    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      get: () => "hidden",
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
}

async function openChats(fixtures: E2EFixtures): Promise<{
  first: string;
  second: string;
  running: string;
}> {
  const { page, context, uniqueEmail, cleanup, gotoReady } = fixtures;
  const account = await createE2EUser(uniqueEmail("stale"));
  cleanup(() => deleteE2EUser(account));
  await signInAs(fixtures, account);
  await suppressOnboarding(context);
  const start: [Served, number] = [
    { page: OLD, server: NEW },
    CHECK_INTERVAL_MS,
  ];
  await context.addInitScript(installBuilds, start);
  const rootFolderId = DefaultFolderId.PRIVATE;
  const first = await seedThread(account, { rootFolderId, title: "Stale alpha" });
  const second = await seedThread(account, { rootFolderId, title: "Stale beta" });
  const running = await seedThread(account, {
    rootFolderId,
    title: "Stale running",
    streamingState: ThreadStreamingState.STREAMING,
  });
  await seedMessage(account, first, "Alpha message");
  await seedMessage(account, second, "Beta message");
  const question = await seedMessage(account, running, "Running question");
  await seedMessage(account, running, "Answer in progress", {
    parentId: question,
    role: ChatMessageRole.ASSISTANT,
  });
  await gotoReady(`/threads/${rootFolderId}/${first}`, chatReady(page));
  return { first, second, running };
}

/**
 * The document after a switch is usable. A dev page loads hundreds of modules,
 * and a changed network on this machine cuts some off: then load it again.
 */
async function switched(page: Page): Promise<void> {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      await page
        .locator("[data-hydrated]")
        .first()
        .waitFor({ state: "attached", timeout: 15_000 });
      break;
    } catch {
      await page.reload();
    }
  }
  await chatReady(page)();
}

function chat(page: Page, title: string): ReturnType<Page["getByRole"]> {
  return page.getByRole("link", { name: title, exact: true }).first();
}

describe("E2E: a tab on an old build", () => {
  const e2e = useE2E("logger/stale-build");

  e2e.it("opens the next chat in full, and back still works", async (f) => {
    const { page } = f;
    const { first, second } = await openChats(f);
    await wait(page, { page: NEW, server: NEW });
    await chat(page, "Stale beta").click();
    await page.waitForURL((url) => url.pathname.endsWith(second));
    await page
      .locator(`#${DOM_IDS.MESSAGES_CONTAINER}`)
      .getByText("Beta message", { exact: true })
      .waitFor();
    expect(await sameDocument(page)).toBe(false);
    await page.goBack();
    await page.waitForURL((url) => url.pathname.endsWith(first));
    await page
      .locator(`#${DOM_IDS.MESSAGES_CONTAINER}`)
      .getByText("Alpha message", { exact: true })
      .waitFor();
  });

  e2e.it("reloads in the background and keeps the typed text", async (f) => {
    const { page } = f;
    await openChats(f);
    const input = page.locator("textarea[name='prompt']").first();
    await input.fill("Typed before the update");
    await wait(page, { page: NEW, server: OLD });
    await page.waitForTimeout(SETTLE_MS);
    expect(await sameDocument(page)).toBe(true);
    const loaded = page.waitForEvent("load");
    await hide(page);
    await loaded;
    await switched(page);
    await page.waitForFunction(
      () =>
        document.querySelector<HTMLTextAreaElement>("textarea[name='prompt']")
          ?.value === "Typed before the update",
    );
    // On the new build, and the server went back: the tab follows once.
    await wait(page, { page: OLD, server: NEW });
    const back = page.waitForEvent("load");
    await hide(page);
    await back;
    await switched(page);
    // The new build again: this tab has been there.
    await wait(page, { page: NEW, server: NEW });
    await hide(page);
    await page.waitForTimeout(SETTLE_MS);
    expect(await sameDocument(page)).toBe(true);
  });

  e2e.it("stays while an answer runs", async (f) => {
    const { page } = f;
    const { running, second } = await openChats(f);
    await chat(page, "Stale running").click();
    await page.waitForURL((url) => url.pathname.endsWith(running));
    await page.getByText("Answer in progress", { exact: true }).waitFor();
    await wait(page, { page: NEW, server: NEW });
    await hide(page);
    await page.waitForTimeout(SETTLE_MS);
    expect(await sameDocument(page)).toBe(true);
    await chat(page, "Stale beta").click();
    await page.waitForURL((url) => url.pathname.endsWith(second));
    expect(await sameDocument(page)).toBe(true);
  });

  e2e.it("never reloads an incognito chat", async (f) => {
    const { page, gotoReady } = f;
    await openChats(f);
    await gotoReady(
      `/threads/${DefaultFolderId.INCOGNITO}/new`,
      chatReady(page),
    );
    await wait(page, { page: NEW, server: NEW });
    await hide(page);
    await page.waitForTimeout(SETTLE_MS);
    expect(await sameDocument(page)).toBe(true);
  });

  e2e.it("stays when the browser blocks storage", async (f) => {
    const { page, context } = f;
    await context.addInitScript(() => {
      Object.defineProperty(window, "sessionStorage", {
        get: () => {
          // eslint-disable-next-line restricted/restricted-syntax -- what a browser with blocked storage does
          throw new DOMException("The operation is insecure.", "SecurityError");
        },
      });
    });
    const { second } = await openChats(f);
    await wait(page, { page: NEW, server: NEW });
    await hide(page);
    await page.waitForTimeout(SETTLE_MS);
    expect(await sameDocument(page)).toBe(true);
    await chat(page, "Stale beta").click();
    await page.waitForURL((url) => url.pathname.endsWith(second));
    expect(await sameDocument(page)).toBe(true);
  });

  e2e.it("shows the refresh notice for an answer it cannot read", async (f) => {
    const { page, context, gotoReady } = f;
    const { first } = await openChats(f);
    const { t } = scopedTranslation.scopedT("en-GLOBAL");
    const refresh = page.getByRole("button", { name: t("refresh"), exact: true });
    // Too early to switch: the old page asks the new server.
    expect(await refresh.count()).toBe(0);
    await context.route("**/api/**/messages?**", (route) =>
      route.fulfill({ json: { success: true, data: {} } }),
    );
    await gotoReady(
      `/threads/${DefaultFolderId.PRIVATE}/${first}`,
      async () => {
        await chatReady(page)();
        await chat(page, "Stale beta").click();
        await refresh.waitFor({ timeout: 15_000 });
      },
    );
    for (const [name, width, height] of [
      ["desktop", 1440, 900],
      ["phone", 390, 844],
    ] as const) {
      // A phone has a touch screen, and there the close button always shows.
      await page.evaluate((touchPoints) => {
        Object.defineProperty(navigator, "maxTouchPoints", {
          configurable: true,
          get: () => touchPoints,
        });
      }, name === "phone" ? 5 : 0);
      await page.setViewportSize({ width, height });
      for (const theme of ["light", "dark"] as const) {
        await page.evaluate((dark) => {
          document.documentElement.classList.toggle("dark", dark);
        }, theme === "dark");
        await page.waitForTimeout(300);
        await page.screenshot({
          path: `${E2E_ARTIFACTS_DIR}/stale-build/notice-${name}-${theme}.png`,
        });
      }
    }
    await context.unroute("**/api/**/messages?**");
    const loaded = page.waitForEvent("load");
    await refresh.click();
    await loaded;
  });
});
