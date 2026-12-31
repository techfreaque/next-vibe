/**
 * E2E: a link such as `/threads?q=<question>&model=<id>` (newsletter, lifecycle
 * mails, model pages) fills in the question, sends nothing, and the composer,
 * the start card and the next message all use the linked model, whatever the
 * person had chosen before. Nothing reaches a provider: the stream is aborted.
 */

import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import type { BrowserContext, Page } from "playwright";
import { describe, expect } from "vitest";
import { z } from "zod";

import { ChatModelId, getChatModelById } from "../../ai-stream/models";
import {
  getTourSelector,
  TOUR_DATA_ATTRS,
} from "../../ai-stream/stream/widget/chat-ui/data-attrs";
import { scopedTranslation as consentT } from "../../models/uncensored-consent/i18n";
import { ModelSelectionType } from "../../skills/enum";
import { chatFavorites } from "../../skills/favorites/db";
import {
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
  seedPublicChatConsent,
  signInAs,
  suppressOnboarding,
} from "../testing/e2e-seed";
import { scopedTranslation as threadsT } from "../threads/i18n";
import { scopedTranslation as settingsT } from "./i18n";
import { ChatSettingsRepository } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = threadsT.scopedT(defaultLocale);
const LINKED = ChatModelId.UNCENSORED_LM_V1_2;
const LINKED_NAME = getChatModelById(LINKED).name;
const QUESTION = "Why do AI companies ask governments to regulate them?";
const LINK = `/${defaultLocale}/threads?${new URLSearchParams({ q: QUESTION, model: LINKED })}`;
const STREAM_PATH = "/vibe/agent/ai-stream/stream";
const FAVORITE = {
  slug: "hacker",
  skill: "thea__hacker-cheap",
  model: ChatModelId.KIMI_K3,
};
const QUESTION_FIELD = `${getTourSelector(TOUR_DATA_ATTRS.CHAT_INPUT)} textarea`;
const TEST_TIMEOUT_MS = 300_000;
const sentTurn = z.object({ model: z.string(), content: z.string() });

/** Sends that left the page; every one is aborted before a provider sees it. */
async function recordSends(
  context: BrowserContext,
): Promise<z.infer<typeof sentTurn>[]> {
  const sends: z.infer<typeof sentTurn>[] = [];
  await context.route(
    (url) => url.pathname.endsWith(STREAM_PATH),
    async (route) => {
      if (route.request().method() === "POST") {
        sends.push(sentTurn.parse(route.request().postDataJSON()));
      }
      await route.abort();
    },
  );
  return sends;
}

async function expectLinkedModel(
  page: Page,
  currentMode: string,
): Promise<void> {
  await page
    .locator(getTourSelector(TOUR_DATA_ATTRS.MODEL_SELECTOR))
    .filter({ hasText: LINKED_NAME })
    .first()
    .waitFor({ timeout: 60_000 });
  await page.waitForFunction(
    ([selector, question]) =>
      document.querySelector<HTMLTextAreaElement>(selector)?.value === question,
    [QUESTION_FIELD, QUESTION] as const,
    { timeout: 60_000 },
  );
  // The card is the big thing on the page: it named the old mode while the
  // composer already ran the linked model.
  await page
    .getByText(t("widget.emptyState.spotlight.now", { mode: currentMode }), {
      exact: true,
    })
    .last()
    .waitFor({ timeout: 30_000 });
}

/** `LINK_MODEL_SHOTS=<folder>` keeps pictures of each state. */
async function shot(page: Page, name: string): Promise<void> {
  const folder = process.env["LINK_MODEL_SHOTS"];
  if (folder) {
    await page.screenshot({ path: `${folder}/${name}.png` });
  }
}

async function sendQuestion(page: Page): Promise<void> {
  await page.locator(QUESTION_FIELD).first().press("Enter");
}

/** What the page tried to send. */
async function sentBy(
  page: Page,
  act: () => Promise<void>,
): Promise<z.infer<typeof sentTurn>> {
  const request = page.waitForRequest(
    (candidate) =>
      new URL(candidate.url()).pathname.endsWith(STREAM_PATH) &&
      candidate.method() === "POST",
    { timeout: 30_000 },
  );
  await act();
  return sentTurn.parse((await request).postDataJSON());
}

async function useFavorite(account: E2EAccount): Promise<void> {
  const saved = await ChatSettingsRepository.upsertSettings(
    {
      activeFavoriteId: FAVORITE.slug,
      selectedSkill: FAVORITE.skill,
      selectedModel: FAVORITE.model,
    },
    account.user,
    logger,
    settingsT.scopedT(defaultLocale).t,
    defaultLocale,
  );
  expect(saved.success).toBe(true);
}

describe("chat link with a question and a model", () => {
  const e2e = useE2E("agent/chat-link-model");

  e2e.it(
    "wins over a saved favorite in a new tab, an open chat tab and on a phone",
    async ({ page, context, baseUrl, loginAs, uniqueEmail, cleanup }) => {
      const account = await createE2EUser(uniqueEmail("link-favorite"));
      cleanup(() => deleteE2EUser(account));
      await seedPublicChatConsent(account);
      await signInAs({ context, baseUrl, loginAs }, account);
      await suppressOnboarding(context);
      const sends = await recordSends(context);
      await db.insert(chatFavorites).values({
        userId: account.user.id,
        slug: FAVORITE.slug,
        skillId: "thea",
        variantId: "hacker-cheap",
        position: 0,
        modelSelection: {
          selectionType: ModelSelectionType.MANUAL,
          manualModelId: FAVORITE.model,
        },
      });

      // The person's own locale differs from the one in the link.
      await useFavorite(account);
      await page.goto(`${baseUrl}/de-DE/threads/private/new`);
      const tab = await context.newPage();
      await tab.goto(`${baseUrl}${LINK}`);
      await expectLinkedModel(tab, LINKED_NAME);
      await tab.close();

      await useFavorite(account);
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(`${baseUrl}${LINK}`);
      await expectLinkedModel(page, LINKED_NAME);
      await shot(page, "favorite-phone");

      await useFavorite(account);
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto(`${baseUrl}${LINK}`);
      await expectLinkedModel(page, LINKED_NAME);
      await shot(page, "favorite-desktop");

      expect(sends).toEqual([]);
      expect(await sentBy(page, () => sendQuestion(page))).toMatchObject({ model: LINKED, content: QUESTION });
    },
    TEST_TIMEOUT_MS,
  );

  e2e.it(
    "shows the linked model to a guest on every visit and keeps it after they log in",
    async ({ page, context, baseUrl, loginAs, uniqueEmail, cleanup }) => {
      const picker = (name: string): ReturnType<Page["locator"]> =>
        page
          .locator(getTourSelector(TOUR_DATA_ATTRS.MODEL_SELECTOR))
          .filter({ hasText: name })
          .first();
      await suppressOnboarding(context);

      // First visit, link without a locale.
      await page.goto(`${baseUrl}${LINK.replace(`/${defaultLocale}`, "")}`);
      await expectLinkedModel(page, "Uncensored");
      await shot(page, "guest-desktop");
      await page.reload();
      await picker(LINKED_NAME).waitFor({ timeout: 60_000 });

      // A returning guest opens a link to another model than the default, then
      // this one again.
      const other = getChatModelById(ChatModelId.GPT_6_1_TERRA);
      const chat = `${baseUrl}/${defaultLocale}/threads/incognito/new`;
      await page.goto(`${chat}?model=${other.id}`);
      await picker(other.name).waitFor({ timeout: 60_000 });
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(`${baseUrl}${LINK}`);
      await expectLinkedModel(page, "Uncensored");
      await shot(page, "guest-phone");

      const account = await createE2EUser(uniqueEmail("link-login"));
      cleanup(() => deleteE2EUser(account));
      await signInAs({ context, baseUrl, loginAs }, account);
      await page.goto(`${baseUrl}/${defaultLocale}/threads/private/new`);
      await picker(LINKED_NAME).waitFor({ timeout: 60_000 });
      await shot(page, "after-login-phone");
      await page.reload();
      await picker(LINKED_NAME).waitFor({ timeout: 60_000 });
    },
    TEST_TIMEOUT_MS,
  );

  for (const [device, viewport] of [
    ["desktop", { width: 1280, height: 900 }],
    ["phone", { width: 390, height: 844 }],
  ] as const) {
    e2e.it(
      `takes no key meant for the message as the 18+ consent on a ${device}`,
      async ({ page, context, baseUrl }) => {
        await page.setViewportSize(viewport);
        await suppressOnboarding(context);
        const sends = await recordSends(context);
        const consents: string[] = [];
        page.on("request", (request) => {
          if (
            request.method() === "POST" &&
            new URL(request.url()).pathname.endsWith(
              "/models/uncensored-consent",
            )
          ) {
            consents.push(request.url());
          }
        });
        const dialog = page.getByRole("dialog", {
          name: consentT.scopedT(defaultLocale).t("dialog.title"),
        });
        const agree = page.getByTestId("uncensored-consent-agree");
        const pickAnother = page.getByTestId("uncensored-consent-pick-another");
        const field = page.locator(QUESTION_FIELD).first();
        const isFocused = (target: ReturnType<Page["locator"]>): Promise<void> =>
          target.and(page.locator(":focus")).waitFor({ timeout: 10_000 });
        const nothingConfirmed = async (): Promise<void> => {
          // Long enough for a consent to leave the page.
          await page.waitForTimeout(700);
          expect(consents).toEqual([]);
          expect(await dialog.isVisible()).toBe(true);
        };

        // Opened by the link.
        await page.goto(`${baseUrl}${LINK}`);
        await dialog.waitFor({ timeout: 60_000 });
        await isFocused(dialog);
        await shot(page, `consent-focus-${device}`);
        await page.keyboard.press("Enter");
        await page.keyboard.press("Space");
        await nothingConfirmed();
        for (const next of [agree, pickAnother]) {
          await page.keyboard.press("Tab");
          await isFocused(next);
        }
        await page.keyboard.press("Escape");
        await dialog.waitFor({ state: "detached" });
        expect(consents).toEqual([]);
        expect(await field.inputValue()).toBe(QUESTION);

        // Opened by a send whose Enter is still held down.
        await field.focus();
        for (let repeat = 0; repeat < 6; repeat += 1) {
          await page.keyboard.down("Enter");
          await page.waitForTimeout(60);
        }
        await dialog.waitFor({ timeout: 30_000 });
        await page.keyboard.down("Enter");
        await page.keyboard.up("Enter");
        await nothingConfirmed();
        expect(sends).toEqual([]);

        await page.keyboard.press("Escape");
        await dialog.waitFor({ state: "detached" });
        await isFocused(field);
        expect(await field.inputValue()).toBe(QUESTION);

        // Reached with Tab, the button works from the keyboard.
        await page.keyboard.press("Enter");
        await dialog.waitFor();
        await isFocused(dialog);
        await page.keyboard.press("Tab");
        await isFocused(agree);
        expect(await sentBy(page, () => page.keyboard.press("Enter"))).toMatchObject({ model: LINKED, content: QUESTION });
        expect(consents).toHaveLength(1);
      },
      TEST_TIMEOUT_MS,
    );
  }

  for (const visitor of ["guest", "new account"] as const) {
    e2e.it(
      `keeps the linked model through the first setup of a ${visitor}`,
      async ({ page, context, baseUrl, loginAs, uniqueEmail, cleanup }) => {
        if (visitor === "new account") {
          const account = await createE2EUser(uniqueEmail("link-setup"));
          cleanup(() => deleteE2EUser(account));
          await signInAs({ context, baseUrl, loginAs }, account);
        }
        // Held back, the 18+ dialog cannot cover the setup.
        const setupDone = Promise.withResolvers<void>();
        await context.route(
          (url) => url.pathname.endsWith("/models/uncensored-consent"),
          async (route) => {
            await setupDone.promise;
            await route.continue();
          },
        );
        await page.goto(`${baseUrl}${LINK}`);
        await page
          .locator(getTourSelector(TOUR_DATA_ATTRS.MODEL_SELECTOR))
          .filter({ hasText: LINKED_NAME })
          .first()
          .waitFor({ timeout: 60_000 });
        if (visitor === "guest") {
          await page.getByTestId("selector-signin-continue").click();
        }
        await page.getByTestId("selector-setup-start").click();
        await page
          .getByTestId("selector-setup")
          .waitFor({ state: "detached", timeout: 30_000 });
        setupDone.resolve();
        await page.reload();
        await expectLinkedModel(page, "Uncensored");
        await shot(page, `setup-${visitor.replace(" ", "-")}`);
      },
      TEST_TIMEOUT_MS,
    );

    e2e.it(
      `keeps the question through the 18+ consent of a ${visitor}`,
      async ({ page, context, baseUrl, loginAs, uniqueEmail, cleanup }) => {
        if (visitor === "new account") {
          const account = await createE2EUser(uniqueEmail("link-new"));
          cleanup(() => deleteE2EUser(account));
          await signInAs({ context, baseUrl, loginAs }, account);
        }
        await suppressOnboarding(context);
        const sends = await recordSends(context);
        await page.goto(`${baseUrl}${LINK}`);
        await expectLinkedModel(page, "Uncensored");
        expect(sends).toEqual([]);
        // The link opens the dialog by itself. Closed, a send asks again.
        const agree = page.getByTestId("uncensored-consent-agree");
        await agree.waitFor({ timeout: 30_000 });
        await page.keyboard.press("Escape");
        await agree.waitFor({ state: "detached" });
        await sendQuestion(page);
        await agree.waitFor({ timeout: 30_000 });
        await shot(page, `consent-${visitor.replace(" ", "-")}`);
        expect(sends).toEqual([]);
        expect(await sentBy(page, () => agree.click())).toMatchObject({ model: LINKED, content: QUESTION });
      },
      TEST_TIMEOUT_MS,
    );
  }
});
