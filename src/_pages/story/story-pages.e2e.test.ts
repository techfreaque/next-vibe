/**
 * E2E: story subpages smoke — every public marketing / legal / blog page
 * renders its H1, throws no uncaught errors (the harness fails on any
 * pageerror), leaks no raw {{placeholders}}, and fits a 390px phone with no
 * horizontal scroll.
 * Requires a server (Atlas dev by default): `vibe dev`.
 */

import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe, expect } from "vitest";

import { BLOG_POST_DATES } from "@/seo/blog-posts";
import { AI_SUBSCRIPTION_GUIDE_PATH } from "./self-host/subscription-path";

const PHONE = { width: 390, height: 844 } as const;

const PAGES: readonly string[] = [
  "/story/about-us",
  "/story/uncensored-ai",
  "/story/uncensored-ai-faq",
  "/story/abliterated-ai-chat",
  "/story/blog",
  "/story/careers",
  "/story/framework",
  "/story/self-host",
  AI_SUBSCRIPTION_GUIDE_PATH,
  "/story/business",
  "/story/build-a-skill",
  "/story/earn",
  "/story/partners",
  "/story/refusal-index",
  "/story/invest",
  "/story/imprint",
  "/story/privacy-policy",
  "/story/terms-of-service",
  "/story/dpa",
  "/story/security",
  "/story/newsletter",
  "/story/newsletter/unsubscribe",
  ...Object.keys(BLOG_POST_DATES).map((slug) => `/story/blog/${slug}`),
];

describe("E2E: story subpages", () => {
  const e2e = useE2E("story/subpages");

  for (const path of PAGES) {
    e2e.it(
      `${path} renders on a phone without overflow`,
      async ({ page, gotoReady }) => {
        await page.setViewportSize(PHONE);
        const heading = page.locator("main h1, h1").first();
        await gotoReady(path, async () => {
          await heading.waitFor({ state: "visible" });
        });

        const title = (await heading.innerText()).trim();
        expect(title.length, `${path}: empty H1`).toBeGreaterThan(0);

        const bodyText = await page.locator("body").innerText();
        expect(
          bodyText,
          `${path}: unrendered translation placeholder`,
        ).not.toMatch(/\{\{\w+\}\}/);

        const [scrollWidth, clientWidth] = await page.evaluate<
          [number, number]
        >(
          "[document.documentElement.scrollWidth, document.documentElement.clientWidth]",
        );
        expect(
          scrollWidth,
          `${path}: horizontal overflow at ${PHONE.width}px`,
        ).toBeLessThanOrEqual(clientWidth);
      },
    );
  }

  // The hero answer is the real chat UI: the owner footer must render from
  // the demo's usage-meter metadata (subscription source, $0 cash cost).
  e2e.it(
    "/story/self-host demo answer shows the owner usage footer",
    async ({ page, gotoReady }) => {
      await gotoReady("/story/self-host", async () => {
        await page
          .getByText(/via Codex subscription/)
          .first()
          .waitFor();
      });
      expect(await page.getByText(/cost \$0\.00/).count()).toBeGreaterThan(0);
    },
  );
});
