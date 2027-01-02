import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { expect } from "vitest";

import { authAtlas } from "@/chart-of-accounts/tests/atlas-workflow-fixture";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "@/payment/enum";
import { USERS_VIEW_ALIAS } from "@/users/view/constants";
import { GET as userView } from "@/users/view/definition";

import { scopedTranslation as usersViewTranslation } from "@/users/view/i18n";

import definitions from "./definition";
import { scopedTranslation } from "./i18n";

const locale = "en-US";
const { t } = scopedTranslation.scopedT(locale);
const { t: usersViewT } = usersViewTranslation.scopedT(locale);
const e2e = useE2E("payments/cancel-crypto-invoice");

e2e.it(
  "cancels a pending crypto invoice from the account Billing tab",
  async (fixture) => {
    const { page } = fixture;
    await authAtlas(fixture, await resolveTestAdminUser());
    const sample = userView.responseSchema.parse(
      userView.examples.responses?.default,
    );
    const userId = sample.basicInfo.id;
    const transactionId = "00000000-0000-4000-8000-000000000001";
    const invoice = {
      id: transactionId,
      createdAt: new Date("2026-12-01T10:00:00Z"),
      amount: 20,
      currency: "USD",
      amountUsd: 20,
      status: PaymentStatus.PENDING,
      provider: PaymentProvider.NOWPAYMENTS,
      mode: CheckoutMode.PAYMENT,
      cancelCryptoEligible: true,
    };
    let cancelled = false;
    await page.route(
      (url) => url.pathname === `/api/${locale}/users/view`,
      async (route) =>
        await route.fulfill({
          json: {
            success: true,
            data: {
              ...sample,
              payments: [
                cancelled
                  ? {
                      ...invoice,
                      status: PaymentStatus.EXPIRED,
                      cancelCryptoEligible: false,
                    }
                  : invoice,
                {
                  ...invoice,
                  id: "00000000-0000-4000-8000-000000000002",
                  status: PaymentStatus.EXPIRED,
                  cancelCryptoEligible: false,
                  cryptoRefundReview: true,
                },
              ],
            },
          },
        }),
    );
    const cancelPath = `/api/${locale}/${definitions.POST.path.join("/")}`;
    await page.route(`**${cancelPath}`, async (route) => {
      cancelled = true;
      await route.fulfill({ json: { success: true, data: { userId } } });
    });
    await fixture.goto(
      `/tools/${USERS_VIEW_ALIAS}?arg.userId=${userId}&arg.tab=billing`,
      locale,
    );
    const action = page.getByRole("button", { name: t("action"), exact: true });
    await action.waitFor();
    // The refund note sits in the expired payment's closed information.
    await page
      .getByText(usersViewT("billing.paymentData"), { exact: true })
      .last()
      .click();
    await page.getByText(t("refundReview"), { exact: true }).waitFor();
    await action.click();
    const dialog = page.getByRole("dialog");
    await dialog
      .getByText(t("description"), { exact: true })
      .filter({ visible: true })
      .last()
      .waitFor();
    const [submitted] = await Promise.all([
      page.waitForRequest(
        (request) =>
          new URL(request.url()).pathname === cancelPath &&
          request.method() === "POST",
      ),
      dialog.getByRole("button", { name: t("action"), exact: true }).click(),
    ]);
    expect(submitted.postDataJSON()).toEqual({ transactionId });
    await dialog.waitFor({ state: "hidden" });
    await action.waitFor({ state: "hidden" });
    await page.getByText(t("refundReview"), { exact: true }).waitFor();
  },
);
