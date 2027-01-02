/**
 * E2E: run_code in the browser. A customer runs Python on the tool page and
 * downloads the spreadsheet it made; in the chat the AI downloads a public
 * CSV with fetch-url `saveTo`, turns it into an xlsx with run_code, and the
 * customer downloads it from the tool card.
 *
 * Paid: the chat turn records once to
 * src/generated/ai-fixtures/http-cache/e2e-vibe-agent-run-code--<test>/
 * and replays on every run after (delete that test's pairs to re-record).
 * Requires a server (Atlas dev by default): `vibe dev`.
 */

import { readFile } from "node:fs/promises";

import { and, eq, like } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import type { Page } from "playwright";
import { describe, expect } from "vitest";

import { ChatModelId } from "../../ai-stream/models";
import {
  revealToolCard,
  until,
  waitVisibleThroughDevReload,
} from "../../ai-stream/testing/e2e-chat";
import { createE2ECreditUser } from "../../ai-stream/testing/e2e-credit-user";
import { scopedTranslation as streamScopedTranslation } from "../../ai-stream/stream/i18n";
import { STORAGE_KEYS } from "../../chat/constants";
import { chatThreads } from "../../chat/db";
import { ThreadStreamingState } from "../../chat/enum";
import { scopedTranslation as settingsScopedTranslation } from "../../chat/settings/i18n";
import { ChatSettingsRepository } from "../../chat/settings/repository";
import { cortexNodes } from "../../cortex/db";
import runCodeDefinition from "./definition";
import { scopedTranslation as runCodeScopedTranslation } from "./i18n";

const logger = createEndpointLogger(false, defaultLocale);
const { t: streamT } = streamScopedTranslation.scopedT(defaultLocale);
const { t: runCodeT } = runCodeScopedTranslation.scopedT(defaultLocale);
const CHEAP_MODEL = ChatModelId.QWEN_3_8_FLASH;
const CSV_URL =
  "https://raw.githubusercontent.com/datasets/country-list/main/data.csv";
const PROMPT = `Download ${CSV_URL} into my Cortex at /documents/e2e/countries.csv with fetch-url (saveTo), then use run_code to write /documents/e2e/countries.xlsx with the rows sorted by Code, and tell me how many rows it has.`;

/**
 * Click the first download card and return the downloaded bytes. A chat turn
 * runs several tool steps before the card exists, so the chat waits longer.
 */
async function downloadFirstFile(
  page: Page,
  timeoutMs = 60_000,
): Promise<Buffer> {
  const button = page.getByTestId("file-result-download").first();
  await waitVisibleThroughDevReload(page, button, undefined, timeoutMs);
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    button.click(),
  ]);
  const path = await download.path();
  return readFile(path);
}

describe("E2E: run_code", () => {
  const e2e = useE2E("vibe/agent/run-code", { fixtures: true });

  e2e.it("runs Python on the tool page and downloads the xlsx", async ({ page, open, loginAs, cleanup }) => {
    const buyer = await createE2ECreditUser("run-code-tool", 50);
    cleanup(buyer.remove);
    await loginAs(buyer.user);

    const form = await open(runCodeDefinition.POST);
    await form.fill({
      code: [
        "import os, pandas as pd",
        'os.makedirs("/documents/e2e", exist_ok=True)',
        'pd.DataFrame({"state": ["Lagos", "Kano"], "shops": [2, 1]}).to_excel("/documents/e2e/tool.xlsx", index=False)',
        'print("made it")',
      ].join("\n"),
    });
    const result = await form.submit();
    expect(result.sent).toBe(true);
    if (!result.sent) {
      return;
    }
    expect(result.response.success, JSON.stringify(result.response)).toBe(true);
    await waitVisibleThroughDevReload(page, page.getByText("made it").first());
    const bytes = await downloadFirstFile(page);
    // xlsx is a zip: PK header
    expect(bytes.subarray(0, 2).toString("latin1")).toBe("PK");
  });

  e2e.it("refuses an empty program", async ({ open, loginAs, cleanup }) => {
    const buyer = await createE2ECreditUser("run-code-empty", 10);
    cleanup(buyer.remove);
    await loginAs(buyer.user);
    const form = await open(runCodeDefinition.POST);
    const result = await form.submit();
    expect(result.sent).toBe(false);
  });

  e2e.it("lets the AI turn a downloaded CSV into an xlsx in the chat", async ({ page, goto, context, baseUrl, loginAs, cleanup }) => {
    const buyer = await createE2ECreditUser("run-code-chat", 100);
    cleanup(buyer.remove);
    const settings = await ChatSettingsRepository.upsertSettings(
      { selectedModel: CHEAP_MODEL },
      buyer.user,
      logger,
      settingsScopedTranslation.scopedT(defaultLocale).t,
      defaultLocale,
    );
    expect(settings.success, JSON.stringify(settings)).toBe(true);
    await loginAs(buyer.user);
    await context.addInitScript((key: string) => {
      localStorage.setItem(key, "true");
    }, STORAGE_KEYS.SELECTOR_ONBOARDING_SHOWN);

    const composer = page.locator('[data-hydrated] textarea[name="prompt"]');
    for (let attempt = 0; ; attempt++) {
      await goto("/threads/private/new");
      const hydrated = await composer
        .waitFor({ state: "visible", timeout: 30_000 })
        .then(() => true)
        .catch(() => false);
      if (hydrated) {
        break;
      }
      expect(attempt, "[e2e] thread page never hydrated").toBeLessThan(3);
    }
    await until("composer enabled", () => composer.isEnabled());

    // Two long runs hold both sandbox slots (RUN_CODE_CAPACITY: a run leaves
    // the line after ten seconds, one at most), so the chat's run_code call has
    // to queue behind them.
    for (let run = 0; run < 2; run++) {
      const busyPage = await context.newPage();
      await busyPage.goto(`${baseUrl}/${defaultLocale}/tools/run_code`);
      const busyCode = busyPage.locator('[data-hydrated] textarea[name="code"]');
      await busyCode.waitFor({ state: "visible", timeout: 60_000 });
      await busyCode.fill("import time\ntime.sleep(45)");
      await busyPage.getByTestId("endpoint-submit").click();
      await until("busy run started", () =>
        busyPage.getByTestId("endpoint-submit").isDisabled(),
      );
    }

    await composer.fill(PROMPT);
    await page.getByRole("button", { name: streamT("actions.sendMessage"), exact: true }).click();

    // Tool calls fold under the steps summary and the running card stays
    // folded too; opened, it says the run waits for the sandbox, then it
    // delivers the file
    const card = await revealToolCard(page, runCodeT("post.title"));
    await card.click();
    await waitVisibleThroughDevReload(
      page,
      page.getByTestId("run-code-queued").first(),
      undefined,
      60_000,
    );
    const bytes = await downloadFirstFile(page, 240_000);
    expect(bytes.subarray(0, 2).toString("latin1")).toBe("PK");

    const [thread] = await db
      .select({ id: chatThreads.id })
      .from(chatThreads)
      .where(eq(chatThreads.userId, buyer.user.id));
    await until("turn finished", async () => {
      const [current] = await db
        .select({ streamingState: chatThreads.streamingState })
        .from(chatThreads)
        .where(eq(chatThreads.id, thread?.id ?? ""));
      return current?.streamingState === ThreadStreamingState.IDLE;
    });
    const saved = await db
      .select({ path: cortexNodes.path })
      .from(cortexNodes)
      .where(
        and(
          eq(cortexNodes.userId, buyer.user.id),
          like(cortexNodes.path, "/documents/e2e/%"),
        ),
      );
    const paths = saved.map((node) => node.path);
    expect(paths).toContain("/documents/e2e/countries.csv");
    expect(paths).toContain("/documents/e2e/countries.xlsx");
  }, 360_000);
});
