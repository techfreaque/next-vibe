/**
 * E2E: Chromium keeps a large saved chat in a file of its own. When that file
 * is gone the page says so and leaves what is stored alone.
 * Requires a server (Atlas dev by default): `vibe dev`.
 */

import { unlinkSync } from "node:fs";
import { join } from "node:path";

import { Glob } from "bun";
import {
  E2E_HYDRATION_TIMEOUT_MS,
  E2E_LOCALE,
  E2E_TEST_TIMEOUT_MS,
  resolveE2EBaseUrl,
} from "next-vibe/tooling/testing/e2e/config";
import {
  chromiumProductionBlockArgs,
  protectTestBrowserContext,
} from "next-vibe/tooling/testing/production-guard.mjs";
import { createTestTempDirectory } from "next-vibe/tooling/testing/test-temp-directory";
import { type BrowserContext, chromium, type Page } from "playwright";
import { expect, it } from "vitest";

import { suppressOnboarding } from "../testing/e2e-seed";
import { seedIncognitoChat } from "../testing/incognito-seed";
import { scopedTranslation } from "../threads/[threadId]/messages/i18n";

type Step =
  | { do: "grow"; key: string }
  | { do: "count"; key: string }
  | { do: "remove"; key: string };

/** One transaction on the store of `largeStorage`. */
function inStore(page: Page, step: Step): Promise<number> {
  return page.evaluate(
    ({ do: action, key }) =>
      new Promise<number>((resolve, reject) => {
        // eslint-disable-next-line restricted/no-browser-globals -- runs inside the page
        const opening = indexedDB.open("next-vibe-storage");
        opening.addEventListener("success", () => {
          const tx = opening.result.transaction("kv", "readwrite");
          const store = tx.objectStore("kv");
          let count = 0;
          tx.addEventListener("complete", () => {
            opening.result.close();
            resolve(count);
          });
          tx.addEventListener("abort", () => reject(tx.error));
          if (action === "grow") {
            const read = store.get(key);
            read.addEventListener("success", () => {
              // Like a picture: Chromium would compress plain filler and keep
              // the value out of a file of its own.
              const rows = Object.entries(JSON.parse(String(read.result)));
              const filler = Array.from({ length: 40_000 }, () =>
                crypto.randomUUID(),
              ).join("");
              store.put(
                JSON.stringify(
                  Object.fromEntries(
                    rows.map(([id, row]) => [
                      id,
                      Object.assign({}, row, { filler }),
                    ]),
                  ),
                ),
                key,
              );
            });
          } else if (action === "remove") {
            store.delete(key);
          }
          const counted = store.count(key);
          counted.addEventListener("success", () => {
            count = counted.result;
          });
        });
      }),
    step,
  );
}

it(
  "says that a saved chat cannot be read, and keeps it",
  async () => {
    using profile = createTestTempDirectory();
    const baseUrl = resolveE2EBaseUrl();
    if (!baseUrl) {
      // eslint-disable-next-line restricted/restricted-syntax -- test setup failure
      throw new Error("[e2e] no dev server: start `vibe dev`");
    }
    const open = async (): Promise<BrowserContext> => {
      const context = await chromium.launchPersistentContext(profile.path, {
        args: chromiumProductionBlockArgs(),
        headless: process.env["E2E_HEADED"] !== "1",
        baseURL: baseUrl,
        serviceWorkers: "block",
        // As in the shared harness: a headless name gets no visitor record.
        userAgent:
          "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36",
      });
      await protectTestBrowserContext(context);
      await suppressOnboarding(context);
      context.setDefaultTimeout(E2E_HYDRATION_TIMEOUT_MS);
      return context;
    };
    let context = await open();
    const chat = await seedIncognitoChat(
      { context, baseUrl },
      { title: "On a full tablet", leadId: crypto.randomUUID() },
    );
    try {
      const key = `incognito_messages:${chat.path.split("/").at(-1) ?? ""}`;
      const notice = scopedTranslation
        .scopedT(E2E_LOCALE)
        .t("get.errors.storedUnreadable.title");
      let page = await context.newPage();
      await page.goto(`${baseUrl}/${E2E_LOCALE}${chat.path}`);
      await page.getByText(chat.text).first().waitFor();
      await inStore(page, { do: "grow", key });
      await page.reload();
      await page.getByText(chat.text).first().waitFor();
      expect(await page.getByText(notice).count()).toBe(0);
      await context.close();

      const files = [
        ...new Glob("**/*.indexeddb.blob/**/*").scanSync({
          cwd: profile.path,
          dot: true,
        }),
      ];
      expect(files.length).toBeGreaterThan(0);
      for (const file of files) {
        unlinkSync(join(profile.path, file));
      }

      context = await open();
      page = await context.newPage();
      await page.goto(`${baseUrl}/${E2E_LOCALE}${chat.path}`);
      await page.getByText(notice).first().waitFor();
      if (process.env["E2E_SHOTS"]) {
        await page.screenshot({
          path: join(process.env["E2E_SHOTS"], "unreadable.png"),
        });
      }
      expect(await inStore(page, { do: "count", key })).toBe(1);
      expect(await inStore(page, { do: "remove", key })).toBe(0);
    } finally {
      await context.close();
      await chat.removeFile();
    }
  },
  2 * E2E_TEST_TIMEOUT_MS,
);
