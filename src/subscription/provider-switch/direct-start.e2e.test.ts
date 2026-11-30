import { endpointToUrlSegment } from "next-vibe/core/core-utils/path";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { describe, expect } from "vitest";

import { PaymentProvider } from "@/payment/enum";

import definitions from "./definition";
import { scopedTranslation } from "./i18n";

const shotDir = process.env.PROVIDER_SWITCH_DIRECT_SHOTS;
const { t } = scopedTranslation.scopedT(defaultLocale);

describe("E2E: direct provider switch", () => {
  const e2e = useE2E("subscription/provider-switch-direct");
  for (const width of [1440, 390]) {
    e2e.it(`starts checkout from the POST tool at ${width}px`, async (fixtures) => {
      const { page } = fixtures;
      await fixtures.loginAs(await resolveTestAdminUser());
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      const examples = definitions.GET.examples.responses;
      const checkout = definitions.POST.examples.responses?.default;
      expect(examples?.default).toBeDefined();
      expect(examples?.notEligible).toBeDefined();
      expect(checkout).toBeDefined();

      let offer = examples?.notEligible;
      let checkoutRequests = 0;
      await page.route("https://**", (route) => route.abort());
      await page.route(
        `**/api/${defaultLocale}/subscription/provider-switch**`,
        async (route) => {
          switch (route.request().method()) {
            case "GET":
              return route.fulfill({ json: { success: true, data: offer } });
            case "POST":
              checkoutRequests += 1;
              return route.fulfill({ json: { success: true, data: checkout } });
            default:
              return route.abort();
          }
        },
      );

      const path = `/tools/${endpointToUrlSegment(definitions.POST)}`;
      const move = page.getByRole("button", { name: t("widget.cta"), exact: true });
      await fixtures.gotoReady(path, () =>
        page.getByText(t("widget.notEligible"), { exact: true }).waitFor(),
      );
      expect(await move.isVisible()).toBe(false);
      expect(checkoutRequests).toBe(0);

      offer = examples?.default;
      const method = page.getByRole("combobox", {
        name: t("form.fields.provider.label"),
        exact: true,
      });
      await fixtures.gotoReady(path, () => method.waitFor());
      expect(await move.isVisible()).toBe(false);
      expect(checkoutRequests).toBe(0);
      await method.click();
      expect(
        await page.getByRole("option", { name: t(PaymentProvider.STRIPE) }).isVisible(),
      ).toBe(false);
      const nowpayments = page.getByRole("option", {
        name: t(PaymentProvider.NOWPAYMENTS),
      });
      await nowpayments.click();
      await nowpayments.waitFor({ state: "hidden" });
      await move.waitFor();
      expect(checkoutRequests).toBe(0);
      if (shotDir) {
        await page.screenshot({
          path: `${shotDir}/provider-switch-direct-${width}.png`,
          animations: "disabled",
        });
      }

      const returned = page.waitForResponse(
        (response) =>
          new URL(response.url()).pathname ===
            `/api/${defaultLocale}/subscription/provider-switch` &&
          response.request().method() === "POST",
      );
      await move.click();
      const call = await returned;
      expect(call.request().postDataJSON()).toMatchObject({
        provider: PaymentProvider.NOWPAYMENTS,
      });
      expect(await call.json()).toMatchObject({ success: true, data: checkout });
      expect(checkoutRequests).toBe(1);
      const link = page.getByRole("link", {
        name: t("widget.openCheckout"),
        exact: true,
      });
      await link.waitFor();
      expect(await link.getAttribute("href")).toBe(checkout?.checkoutUrl);
      expect(new URL(page.url()).pathname).toBe(`/${defaultLocale}${path}`);
      if (shotDir) {
        await page.screenshot({
          path: `${shotDir}/provider-switch-result-${width}.png`,
          animations: "disabled",
        });
      }
    });
  }
});
