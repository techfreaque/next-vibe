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
          /^\/api\/(?:[^/]+\/)?(?:subscription|credits)(?:\/|$)/.test(url.pathname)
        ) {
          billingRequests.push(`${request.method()} ${url.pathname}`);
        }
      });

      const picker = page.locator("[data-hydrated]").getByTestId("plan-picker");
      const starter = picker.getByTestId(`plan-tier-${ProductIds.SUBSCRIPTION}`);
      await gotoReady("/subscription/buy", () => starter.waitFor());
      await starter.click();
      await picker.locator('a[href$="/user/signup"]').waitFor();

      expect(await starter.getAttribute("aria-pressed")).toBe("true");
      expect(new URL(page.url()).pathname).toMatch(/\/subscription\/buy$/);
      expect(billingRequests).toEqual([]);
    },
  );
});
