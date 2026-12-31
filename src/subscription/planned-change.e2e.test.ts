/** Browser review with fixture responses. No checkout or mail is sent. */
import { render } from "@react-email/render";
import { eq } from "drizzle-orm";
import { readFile } from "node:fs/promises";
import { db } from "next-vibe/database";
import { formatSimpleDate } from "next-vibe/core/i18n/core/localization-utils";
import { E2E_HYDRATION_TIMEOUT_MS } from "next-vibe/tooling/testing/e2e/config";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { describe, expect } from "vitest";
import { z } from "zod";

import { createTrackingContext } from "@/messenger/providers/email/smtp-client/components/tracking_context.email";
import { withPreviewEmailLogo } from "@/messenger/providers/email/smtp-client/email-logo";
import {
  customerNoticeEmailTemplate,
  CustomerNoticeKind,
} from "@/payment/customer-notice/email";
import { PaymentProvider } from "@/payment/enum";
import { decimalToMinor } from "@/payment/money";
import { ProductIds, productsRepository } from "@/products/repository-client";

import { subscriptions } from "./db";
import { BillingInterval, SubscriptionPlan, SubscriptionStatus } from "./enum";
import { scopedTranslation } from "./i18n";
import { formatPlanPrice, formatPlannedChange } from "./planned-change-format";
import type { PlannedChange } from "./planned-change-schema";

const directory = process.env.PLAN_TIMING_SHOT_DIR;
const realReview = process.env.PLAN_TIMING_REAL_REVIEW === "1";
const localeChoices = ["de-DE", "en-US"] as const;
const themeChoices = ["light", "dark"] as const;
const viewports = [
  { width: 1440, height: 1000 },
  { width: 390, height: 844 },
];

describe("Checkout timing in the existing subscription UI", () => {
  const e2e = useE2E("subscription/planned-change");
  for (const locale of realReview ? (["de-DE"] as const) : localeChoices) {
    for (const viewport of viewports) {
      for (const theme of themeChoices) {
        if (realReview && (viewport.width === 1440) !== (theme === "light")) {
          continue;
        }
        for (const downgrade of realReview ? [false, true] : [false]) {
          const name = `${downgrade ? "downgrade" : "upgrade"}-${locale}-${viewport.width}-${theme}`;
          e2e.it(
            name,
            async (fixtures) => {
              const { page, context, baseUrl } = fixtures;
              const created = await createTestUser(
                fixtures.uniqueEmail("planned-ui"),
              );
              expect(created.success).toBe(true);
              if (!created.success) {
                return;
              }
              const { user } = created.data;
              fixtures.cleanup(async () => {
                await db
                  .delete(subscriptions)
                  .where(eq(subscriptions.userId, user.id));
                await deleteTestUser(user.id);
              });

              const start = new Date(Date.now() - 3 * 86_400_000).toISOString();
              const at = new Date(Date.now() + 27 * 86_400_000).toISOString();
              const currentPlan = downgrade
                ? SubscriptionPlan.ULTRA
                : SubscriptionPlan.SUBSCRIPTION;
              const targetPlan = downgrade
                ? SubscriptionPlan.SUBSCRIPTION
                : SubscriptionPlan.PLUS;
              const targetProduct = downgrade
                ? ProductIds.SUBSCRIPTION
                : ProductIds.SUBSCRIPTION_PLUS;
              const [row] = await db
                .insert(subscriptions)
                .values({
                  userId: user.id,
                  provider: PaymentProvider.WHOP,
                  providerSubscriptionId: `mem_preview_${user.id}`,
                  planId: currentPlan,
                  billingInterval: BillingInterval.MONTHLY,
                  status: SubscriptionStatus.ACTIVE,
                  currentPeriodStart: new Date(start),
                  currentPeriodEnd: new Date(at),
                })
                .returning({ id: subscriptions.id });
              if (!row) {
                expect(row).toBeDefined();
                return;
              }

              await fixtures.loginAs(user);
              await page.setViewportSize(viewport);
              await page.emulateMedia({ colorScheme: theme });
              await context.addCookies([
                { name: "theme_v2", value: theme, url: baseUrl },
              ]);
              const offering = productsRepository.getProduct(
                targetProduct,
                locale,
                "month",
              );
              const change: PlannedChange = {
                at,
                plan: targetPlan,
                amountMinor: decimalToMinor(offering.price) ?? 0,
                currency: offering.currency,
                quoteKey: "sandbox-review-fixture",
              };
              const common = {
                id: row.id,
                plan: currentPlan,
                status: SubscriptionStatus.ACTIVE,
                billingInterval: BillingInterval.MONTHLY,
                currentPeriodStart: start,
                currentPeriodEnd: at,
                cancelAtPeriodEnd: false,
                createdAt: start,
                updatedAt: start,
              };
              let planned: PlannedChange | undefined;
              const immediateDestination = `${baseUrl}/${locale}/subscription/overview?review=upgrade-now`;
              await page.route(
                /\/api\/[^/]+\/subscription(?:\?.*)?$/u,
                (route) =>
                  route.fulfill({
                    json: {
                      success: true,
                      data: {
                        ...common,
                        hasSubscription: true,
                        provider: PaymentProvider.WHOP,
                        providerSubscriptionId: `mem_preview_${user.id}`,
                        checkoutProviders: [PaymentProvider.WHOP],
                        plannedChange: planned,
                      },
                    },
                  }),
              );
              await page.route(
                /\/api\/[^/]+\/subscription\/update(?:\?.*)?$/u,
                (route) => {
                  const request = z
                    .object({
                      changeAction: z
                        .enum(["quote", "schedule", "cancel"])
                        .optional(),
                      quoteKey: z.string().optional(),
                    })
                    .parse(route.request().postDataJSON());
                  if (request.changeAction === "schedule") {
                    expect(request.quoteKey).toBe(change.quoteKey);
                    planned = change;
                  } else if (request.changeAction === "cancel") {
                    planned = undefined;
                  }
                  return route.fulfill({
                    json: {
                      success: true,
                      data: {
                        ...common,
                        message: scopedTranslation
                          .scopedT(locale)
                          .t("tiers.timing.canceled"),
                        plannedChange:
                          request.changeAction === "quote" ? change : planned,
                        ...(request.changeAction === undefined && {
                          checkoutUrl: immediateDestination,
                        }),
                      },
                    },
                  });
                },
              );
              const screenshot = async (stage: string): Promise<void> => {
                if (directory) {
                  await page.screenshot({
                    path: `${directory}/${stage}-${name}.png`,
                    animations: "disabled",
                  });
                }
              };
              const { t } = scopedTranslation.scopedT(locale);
              const startChange = downgrade
                ? page.getByTestId(`plan-downgrade-${targetProduct}`)
                : page.getByTestId("plan-change");
              const originPath = "/subscription/buy";
              const changeLink = page.locator(
                'a[href$="/subscription/buy#change-plan"]',
              );
              const waitForPicker = async (): Promise<void> => {
                await page
                  .getByTestId("plan-picker")
                  .waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS });
              };
              const openPicker = async (): Promise<void> => {
                await changeLink.click();
                await waitForPicker();
              };
              const pickTarget = async (): Promise<void> => {
                const radio = page
                  .getByTestId(`plan-tier-${targetProduct}`)
                  .getByRole("radio");
                await page.waitForFunction(() => {
                  const picker = document.querySelector(
                    '[data-testid="plan-picker"]',
                  );
                  const earlyTaps = picker?.closest("[data-early-taps]");
                  return (
                    earlyTaps === null ||
                    (earlyTaps && window.__vibeEarlyTaps?.ready.has(earlyTaps))
                  );
                });
                await radio.click();
                await page
                  .locator(`#plan-${targetProduct}[aria-checked="true"]`)
                  .waitFor();
              };
              if (realReview) {
                await fixtures.gotoReady(
                  "/subscription/overview",
                  () =>
                    changeLink.waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS }),
                  locale,
                );
                await changeLink.scrollIntoViewIfNeeded();
                await screenshot("overview");
                await openPicker();
                await pickTarget();
              } else {
                await fixtures.gotoReady(originPath, waitForPicker, locale);
              }
              // The page writes days in the zone of its reader.
              const timeZone = await page.evaluate(
                () => Intl.DateTimeFormat().resolvedOptions().timeZone,
              );
              if (!realReview) {
                await page
                  .getByTestId(`plan-tier-${ProductIds.SUBSCRIPTION}`)
                  .click();
                await page.locator("#change-yearly").click();
                // Early taps are carried out once the page code runs.
                await startChange.click({
                  timeout: 2 * E2E_HYDRATION_TIMEOUT_MS,
                });
                const intervalDialog = page.getByRole("dialog");
                const yearly = productsRepository.getProduct(
                  ProductIds.SUBSCRIPTION,
                  locale,
                  "year",
                );
                const yearlyTotal = formatPlanPrice(
                  yearly.price,
                  yearly.currency,
                  locale,
                );
                await intervalDialog
                  .getByText(yearlyTotal, { exact: false })
                  .waitFor();
                expect(await intervalDialog.textContent()).toContain(
                  formatSimpleDate(new Date(at), locale, timeZone),
                );
                expect(
                  await intervalDialog
                    .getByTestId("plan-change-confirm")
                    .isEnabled(),
                ).toBe(true);
                expect(
                  await intervalDialog
                    .getByTestId("plan-timing-options")
                    .count(),
                ).toBe(0);
                await screenshot("interval");
                await intervalDialog
                  .getByRole("button", {
                    name: t("tiers.confirm.cancel"),
                    exact: true,
                  })
                  .click();
                await page.locator("#change-yearly").click();
                await page.getByTestId(`plan-tier-${targetProduct}`).click();
              }
              await screenshot("closed");
              await startChange.click();
              const timing = page.getByTestId("plan-timing-options");
              await timing.waitFor();
              await page
                .getByRole("dialog")
                .getByText(
                  t(
                    downgrade
                      ? "tiers.timing.downgradeHeading"
                      : "tiers.timing.heading",
                  ),
                  { exact: true },
                )
                .waitFor();
              // The page writes the day of the reader's own time zone.
              const { date, price } = formatPlannedChange(
                change,
                locale,
                formatPlanPrice,
                timeZone,
              );
              const later = timing.getByRole("button", {
                name: t(
                  downgrade
                    ? "tiers.confirm.downgradeAt"
                    : "tiers.timing.laterUpgrade",
                  { date },
                ),
              });
              expect(
                await timing
                  .getByRole("button", { name: t("tiers.timing.now") })
                  .isVisible(),
              ).toBe(!downgrade);
              expect(new URL(page.url()).pathname).toBe(
                `/${locale}${originPath}`,
              );
              expect(await later.isVisible()).toBe(true);
              await screenshot("checkout");
              await later.focus();
              await page.keyboard.press("Shift+Tab");
              await page.keyboard.press("Tab");
              await screenshot("focused");
              await later.click();
              const panel = page.getByTestId("planned-plan-change");
              const confirmation = page
                .getByTestId("plan-change-result")
                .or(panel)
                .filter({ hasText: price })
                .first();
              await confirmation.waitFor();
              if (directory) {
                await confirmation.scrollIntoViewIfNeeded();
              }
              await screenshot("confirmation");

              await page
                .locator(`a[href="/${locale}/subscription/overview"]:visible`)
                .first()
                .click();
              await panel.waitFor({ timeout: E2E_HYDRATION_TIMEOUT_MS });
              expect(await panel.textContent()).toContain(price);
              await panel.scrollIntoViewIfNeeded();
              await screenshot("subscription");
              await panel
                .getByRole("button", { name: t("tiers.timing.cancel") })
                .click();
              await panel.waitFor({ state: "hidden" });
              await screenshot("canceled");

              if (realReview && !downgrade) {
                await openPicker();
                await pickTarget();
                await startChange.click();
                const immediate = timing.getByRole("button", {
                  name: t("tiers.timing.now"),
                });
                await immediate.waitFor();
                const checkout = page.waitForURL(immediateDestination);
                await immediate.click();
                await checkout;
                await screenshot("immediate");
              }

              if (directory && !realReview) {
                const template = customerNoticeEmailTemplate;
                const mail = await render(
                  template.component({
                    props: {
                      kind: CustomerNoticeKind.PLAN_CHANGE_SCHEDULED,
                      privateName: "Alex",
                      itemName: t(SubscriptionPlan.PLUS),
                      amount: price,
                      date,
                      processorName: "Whop",
                      documentUrl: "",
                      accountUrl: `${baseUrl}/${locale}/subscription/overview`,
                    },
                    t: template.scopedTranslation.scopedT(locale).t,
                    locale,
                    recipientEmail: "alex@example.test",
                    tracking: createTrackingContext(locale),
                  }),
                );
                const logo = (
                  await readFile("public/images/unbottled-email-logo.png")
                ).toString("base64");
                const html = withPreviewEmailLogo(mail, logo);
                await page.setContent(
                  theme === "dark"
                    ? html.replace(
                        /<\/head>/u,
                        "<style>html{background:#121417}body{filter:invert(.88) hue-rotate(180deg);min-height:100vh}</style></head>",
                      )
                    : html,
                );
                await screenshot("mail");
              }
            },
            300_000,
          );
        }
      }
    }
  }
});
