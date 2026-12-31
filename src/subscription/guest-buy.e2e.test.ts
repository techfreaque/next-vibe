import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe, expect } from "vitest";

import { ProductIds } from "@/products/repository-client";

describe("E2E: guest buy", () => {
  const e2e = useE2E("subscription/guest-buy");

  e2e.it(
    "selects Starter without requesting subscription or credits",
    async ({ baseUrl, page, gotoReady }) => {
      const billingRequests: string[] = [];
      const origin = new URL(baseUrl).origin;
      page.on("request", (request) => {
        const url = new URL(request.url());
        if (
          url.origin === origin &&
          /^\/api\/(?:[^/]+\/)?(?:subscription|credits)(?:\/|$)/.test(
            url.pathname,
          )
        ) {
          billingRequests.push(`${request.method()} ${url.pathname}`);
        }
      });

      // The link carries the choice, whatever the page around it looks like.
      const starter = page
        .locator("[data-hydrated]")
        .locator(`a[href*="offer%3D${ProductIds.SUBSCRIPTION}%26"]`)
        .first();
      await gotoReady("/subscription/buy", () => starter.waitFor());
      // Let late requests of this page arrive before leaving it.
      await page.waitForLoadState("networkidle");
      expect(billingRequests).toEqual([]);
      await starter.click();
      await page.waitForURL(/\/user\/(?:login|signup)\?/);

      // Signing in leads back to the plan the guest picked.
      const back = new URL(page.url()).searchParams.get("callbackUrl") ?? "";
      expect(new URL(back, page.url()).searchParams.get("offer")).toBe(
        ProductIds.SUBSCRIPTION,
      );
    },
  );
});
