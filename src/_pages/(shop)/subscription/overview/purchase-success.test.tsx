/**
 * Post-purchase view: what was bought and when it renews, one way forward,
 * and no renewal or cancel control (scratchpad/claude/instant-cancel-1219.md).
 */

import { expect, it, mock } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import { renderToStaticMarkup } from "react-dom/server";

import type { CreditsGetResponseOutput } from "@/credits/definition";
import { PaymentProvider } from "@/payment/enum";
import type { SubscriptionGetResponseOutput } from "@/subscription/definition";
import {
  BillingInterval,
  SubscriptionPlan,
  SubscriptionStatus,
} from "@/subscription/enum";

import type { PurchaseSuccessView as View } from "./purchase-success";

let subscription: SubscriptionGetResponseOutput;
let credits: CreditsGetResponseOutput;

void mock.module("@/subscription/hooks", () => ({
  useSubscription: (): {
    read: { response: { success: true; data: SubscriptionGetResponseOutput } };
  } => ({ read: { response: { success: true, data: subscription } } }),
}));
void mock.module("@/credits/hooks", () => ({
  useCredits: (): {
    read: { response: { success: true; data: CreditsGetResponseOutput } };
    refetchCredits: () => void;
  } => ({
    read: { response: { success: true, data: credits } },
    refetchCredits: (): void => undefined,
  }),
}));

const periodEnd = new Date(2027, 0, 17, 12);

function setState(
  overrides: Partial<SubscriptionGetResponseOutput>,
  expiring: number,
): void {
  subscription = {
    hasSubscription: true,
    status: SubscriptionStatus.ACTIVE,
    billingInterval: BillingInterval.MONTHLY,
    plan: SubscriptionPlan.SUBSCRIPTION,
    provider: PaymentProvider.WHOP,
    providerSubscriptionId: "fixture-membership",
    currentPeriodEnd: periodEnd,
    cancelAtPeriodEnd: false,
    ...overrides,
  };
  credits = {
    total: 40 + expiring,
    expiring,
    permanent: 0,
    earned: 0,
    free: 40,
    expiresAt: null,
    capacity: 0,
  };
}

async function render(
  paymentType: "subscription" | "credits" = "subscription",
): Promise<string> {
  const { PurchaseSuccessView } = await import("./purchase-success");
  const Component: typeof View = PurchaseSuccessView;
  return renderToStaticMarkup(
    <Component
      locale={defaultLocale}
      user={{
        id: "fixture-user",
        leadId: "fixture-lead",
        roles: [],
        isPublic: false,
      }}
      logger={createEndpointLogger(false, defaultLocale)}
      paymentType={paymentType}
      initialCredits={null}
    />,
  );
}

async function texts(): Promise<{
  page: Awaited<ReturnType<typeof loadPage>>;
  subscription: Awaited<ReturnType<typeof loadSubscription>>;
}> {
  return { page: await loadPage(), subscription: await loadSubscription() };
}

async function loadPage(): Promise<
  ReturnType<(typeof import("../i18n"))["scopedTranslation"]["scopedT"]>["t"]
> {
  const { scopedTranslation } = await import("../i18n");
  return scopedTranslation.scopedT(defaultLocale).t;
}

async function loadSubscription(): Promise<
  ReturnType<
    (typeof import("@/subscription/i18n"))["scopedTranslation"]["scopedT"]
  >["t"]
> {
  const { scopedTranslation } = await import("@/subscription/i18n");
  return scopedTranslation.scopedT(defaultLocale).t;
}

it("shows plan, booked credits, renewal date, reminder and chat, with no cancel control", async () => {
  setState({}, 800);
  const html = await render();
  const { page, subscription: sub } = await texts();
  expect(html).toContain(page("subscription.purchaseSuccess.planHeadline"));
  expect(html).toContain("Starter");
  expect(html).toContain('data-testid="purchase-credits-booked"');
  expect(html).not.toContain('data-testid="purchase-credits-pending"');
  expect(html).toContain(page("subscription.purchaseSuccess.renewsOn"));
  expect(html).toContain('data-testid="purchase-renewal-reminder"');
  expect(html).toContain(page("subscription.purchaseSuccess.startChatting"));
  expect(html).toContain("/threads/private/new");
  expect(html).toContain("/subscription/overview");
  // No renewal or cancellation control on the purchase view.
  expect(html).not.toContain('role="switch"');
  expect(html).not.toContain("subscription-auto-renew");
  expect(html).not.toContain(sub("widget.renewal.turnOff"));
  expect(html).not.toContain(sub("widget.renewal.label"));
  expect(html).not.toContain(sub("delete.title"));
});

it("says credits are arriving until the plan credits are booked", async () => {
  setState({}, 0);
  const html = await render();
  expect(html).toContain('data-testid="purchase-credits-pending"');
  expect(html).not.toContain('data-testid="purchase-credits-booked"');
});

it("promises the reminder only for renewing Whop plans", async () => {
  const { page } = await texts();
  setState({ cancelAtPeriodEnd: true }, 800);
  const ending = await render();
  expect(ending).not.toContain('data-testid="purchase-renewal-reminder"');
  expect(ending).toContain(page("subscription.purchaseSuccess.activeUntil"));

  setState({ provider: PaymentProvider.NOWPAYMENTS }, 800);
  expect(await render()).not.toContain(
    'data-testid="purchase-renewal-reminder"',
  );
});

it("says a plan paid once ends instead of renewing", async () => {
  setState({ oneTime: true }, 800);
  const { page } = await texts();
  const html = await render();
  expect(html).toContain('data-testid="purchase-paid-once"');
  expect(html).toContain("credits for 30 days");
  expect(html).not.toContain("every month");
  expect(html).toContain(page("subscription.purchaseSuccess.activeUntil"));
  expect(html).not.toContain(page("subscription.purchaseSuccess.renewsOn"));
  expect(html).not.toContain('data-testid="purchase-renewal-reminder"');
});

it("pack purchase: balance and chat, no plan rows or manage link", async () => {
  setState({}, 800);
  const { page } = await texts();
  const html = await render("credits");
  expect(html).toContain(page("subscription.purchaseSuccess.packHeadline"));
  expect(html).toContain(page("subscription.purchaseSuccess.balance"));
  expect(html).not.toContain(page("subscription.purchaseSuccess.renewsOn"));
  expect(html).not.toContain("/subscription/overview");
});

it("translates the purchase view in every locale", async () => {
  const { scopedTranslation } = await import("../i18n");
  const { t: enT } = scopedTranslation.scopedT(defaultLocale);
  for (const locale of [
    "de-DE",
    "pl-PL",
    "fr-FR",
    "it-IT",
    "es-ES",
    "sk-SK",
    "hi-IN",
    "pt-BR",
    "id-ID",
  ] as const) {
    const { t } = scopedTranslation.scopedT(locale);
    expect(t("subscription.purchaseSuccess.startChatting")).not.toBe(
      enT("subscription.purchaseSuccess.startChatting"),
    );
    expect(t("subscription.purchaseSuccess.reminder", { days: 3 })).toContain(
      "3",
    );
  }
});
