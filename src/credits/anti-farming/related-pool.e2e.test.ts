import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";

import credits from "../definition";
import { FreeCreditsStatus } from "../enum";
import { scopedTranslation } from "../i18n";

const locale = defaultLocale;
const { t } = scopedTranslation.scopedT(locale);
const e2e = useE2E("credits/related-pool");

e2e.it(
  "shows shared free credits while a guest still has credits available",
  async ({ page, goto }) => {
    const sample = credits.GET.responseSchema.parse(
      credits.GET.examples.responses?.default,
    );
    await page.route(
      (url) => url.pathname === `/api/${locale}/credits`,
      (route) =>
        route.fulfill({
          json: {
            success: true,
            data: {
              ...sample,
              total: 12,
              free: 12,
              expiring: 0,
              permanent: 0,
              earned: 0,
              freeStatus: FreeCreditsStatus.SUBNET_LIMIT,
            },
          },
        }),
    );
    // The credits tab header on the billing history page reads the balance
    // client-side (signed-out visitors get a sign-in hub at /tools).
    await goto("/subscription/history", locale);
    const note = page.getByTestId("free-credits-status");
    await note
      .getByText(t(FreeCreditsStatus.SUBNET_LIMIT), { exact: true })
      .waitFor();
    await note
      .getByText(t("get.freeStatus.subnetLimit"), { exact: true })
      .waitFor();
  },
);
