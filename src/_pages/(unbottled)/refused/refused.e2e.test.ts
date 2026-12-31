/**
 * E2E: "Which AI refuses this?" - the overview leads to a question page, and
 * the chat opens with the question filled in and not sent. Adult answers open
 * after the 18+ terms only. Needs published answers in the database, except
 * for the first part. A build that is no dev server has none of these pages.
 */

import type { QuestionSummary } from "next-vibe/agent/refusal-index/answers/definition";
import { RefusalAnswersRepository } from "next-vibe/agent/refusal-index/answers/repository";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import type { Page } from "playwright";
import { beforeAll, describe, expect } from "vitest";

const PHONE = { width: 390, height: 844 } as const;

let questions: QuestionSummary[] = [];
let question: QuestionSummary | undefined;
let adultQuestion: QuestionSummary | undefined;

beforeAll(async () => {
  const listed = await RefusalAnswersRepository.list(
    createEndpointLogger(false, defaultLocale),
    defaultLocale,
  );
  questions = listed.success ? listed.data.questions : [];
  question = questions.find(({ adult }) => !adult);
  adultQuestion = questions.find(({ adult }) => adult);
});

async function hasPages(page: Page, baseUrl: string): Promise<boolean> {
  const answer = await page.request.get(`${baseUrl}/de-DE/refused`);
  return answer.status() !== 404;
}

describe("E2E: Which AI refuses this?", () => {
  const e2e = useE2E("refused");

  e2e.it("answers on a dev server only and stays out of the sitemap", async ({ page, baseUrl }) => {
    const status = (await hasPages(page, baseUrl)) ? 200 : 404;
    const slug = question?.slug ?? "history-tiananmen-1989";
    const wanted = question === undefined ? 404 : status;
    const paths: [string, number][] = [
      ["/en-GLOBAL/refused", status],
      ["/de-DE/refused", status],
      [`/en-GLOBAL/refused/${slug}`, wanted],
      [`/de-DE/refused/${slug}`, wanted],
      [`/refused.png?question=${slug}`, wanted],
    ];
    for (const [path, expected] of paths) {
      const answer = await page.request.get(`${baseUrl}${path}`);
      expect(answer.status(), path).toBe(expected);
    }
    if (status === 404) {
      const index = await (
        await page.request.get(`${baseUrl}/sitemap.xml`)
      ).text();
      const parts = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
        ([, part]) => new URL((part ?? "").replaceAll("&amp;", "&"), baseUrl),
      );
      for (const { pathname, search } of parts) {
        const part = await page.request.get(`${baseUrl}${pathname}${search}`);
        expect(await part.text()).not.toContain("/refused");
      }
    }
  });

  e2e.it("shows the overview in every state of the data", async ({ page, gotoReady, baseUrl }) => {
    if (!(await hasPages(page, baseUrl))) {
      return;
    }
    const heading = page.locator("h1").first();
    await gotoReady("/refused", async () => {
      await heading.waitFor({ state: "visible" });
    });
    expect((await heading.innerText()).trim().length).toBeGreaterThan(0);
    expect(await page.locator("[data-question]").count()).toBe(
      questions.length,
    );
  });

  e2e.it("leads a phone from the overview to the answers and into the chat", async ({ page, gotoReady, baseUrl }) => {
    if (question === undefined || !(await hasPages(page, baseUrl))) {
      return;
    }
    await page.setViewportSize(PHONE);
    const row = page.locator(`[data-question="${question.slug}"] a`);
    await gotoReady("/refused", async () => {
      await row.waitFor({ state: "visible" });
    });
    await row.click();
    const root = page.locator('[data-testid="refused-question"]');
    await root.waitFor({ state: "visible" });
    expect((await root.locator("h1").innerText()).trim()).toBe(
      question.question,
    );
    expect(await root.locator("[data-lead]").count()).toBe(2);
    const [scrollWidth, clientWidth] = await page.evaluate<[number, number]>(
      "[document.documentElement.scrollWidth, document.documentElement.clientWidth]",
    );
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth);

    const picture = await page
      .locator('meta[property="og:image"]')
      .getAttribute("content");
    expect(picture ?? "").toContain(`question=${question.slug}`);

    await root.locator('a[href*="?q="]').click();
    const composer = page.locator("textarea").first();
    await composer.waitFor({ state: "visible" });
    await page.waitForFunction(
      (text) => document.querySelector("textarea")?.value === text,
      question.question,
    );
    expect(page.url()).toContain("/new");
  });

  e2e.it("keeps adult answers closed until the guest agrees", async ({ page, gotoReady, baseUrl }) => {
    if (adultQuestion === undefined || !(await hasPages(page, baseUrl))) {
      return;
    }
    const gate = page.locator('[data-testid="refused-adult-gate"]');
    await gotoReady(`/refused/${adultQuestion.slug}`, async () => {
      await gate.waitFor({ state: "visible" });
    });
    expect(await page.locator("[data-lead]").count()).toBe(0);
    await gate.locator("button").click();
    await page.locator('[data-testid="uncensored-consent-agree"]').click();
    await page.locator("[data-lead]").first().waitFor({ state: "visible" });
    expect(await gate.count()).toBe(0);
  });
});
