import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { expect, it, mock } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { JSX } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { PaymentProvider } from "@/payment/enum";
import type { SubscriptionGetResponseOutput } from "@/subscription/definition";
import {
  BillingInterval,
  SubscriptionPlan,
  SubscriptionStatus,
} from "@/subscription/enum";
import type { useProviderSwitchOffer } from "@/subscription/provider-switch/hooks";

import type { SubscriptionStatusCard as StatusCard } from "./subscription-status-card";

void mock.module("@/payment/portal/hooks", () => ({
  useCustomerPortal: (): Record<string, never> => ({}),
}));

let switchOfferLive = false;
let switchOfferPastDue = false;
const switchCalls: boolean[] = [];
void mock.module("@/subscription/provider-switch/hooks", () => ({
  useProviderSwitchOffer: (
    ...[, , enabled]: Parameters<typeof useProviderSwitchOffer>
  ): ReturnType<typeof useProviderSwitchOffer> => {
    switchCalls.push(enabled);
    return {
      live: enabled && switchOfferLive,
      pastDue: enabled && switchOfferPastDue,
    };
  },
}));
void mock.module("next-vibe/ui/hooks/use-navigation", () => ({
  useRouter: () => ({ push: () => undefined }),
}));
void mock.module("next-vibe/unified-ui/renderers/web/EndpointsPage", () => ({
  EndpointsPage: (): JSX.Element => <div data-testid="move-plan-card" />,
}));

function renderMarkup(node: JSX.Element): string {
  return renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      {node}
    </QueryClientProvider>,
  );
}

function renderActivePlan(
  SubscriptionStatusCard: typeof StatusCard,
  provider: typeof PaymentProvider.STRIPE | typeof PaymentProvider.WHOP,
  overrides?: Partial<SubscriptionGetResponseOutput>,
): string {
  return renderMarkup(
    <SubscriptionStatusCard
      locale={defaultLocale}
      user={{
        id: "fixture-user",
        leadId: "fixture-lead",
        roles: [],
        isPublic: false,
      }}
      logger={createEndpointLogger(false, defaultLocale)}
      showPlanPicker={false}
      initialSubscription={{
        hasSubscription: true,
        status: SubscriptionStatus.ACTIVE,
        billingInterval: BillingInterval.MONTHLY,
        plan: SubscriptionPlan.SUBSCRIPTION,
        provider,
        ...overrides,
      }}
    />,
  );
}

it("puts the Whop auto-renew switch next to the next billing date", async () => {
  const { SubscriptionStatusCard } = await import("./subscription-status-card");
  const { scopedTranslation } = await import("@/subscription/i18n");
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const { scopedTranslation: pageTranslation } =
    await import("@/_pages/(shop)/subscription/i18n");
  const { t: pageT } = pageTranslation.scopedT(defaultLocale);
  const recurring = {
    currentPeriodEnd: new Date(2027, 0, 17, 12),
    providerSubscriptionId: "fixture-membership",
  };
  const whop = renderActivePlan(
    SubscriptionStatusCard,
    PaymentProvider.WHOP,
    recurring,
  );
  const switchAt = whop.indexOf('data-testid="subscription-auto-renew"');
  expect(switchAt).toBeGreaterThan(
    whop.indexOf(pageT("subscription.nextBillingDate")),
  );
  expect(whop).toContain(t("widget.renewal.label"));
  expect(whop).toContain('role="switch"');
  expect(whop).toContain('aria-checked="true"');
  // The switch sits in the plan details, above the billing portal action.
  // Rendered markup escapes "&" in the portal label.
  const portalLabel = t("manage.whop.button").replaceAll("&", "&amp;");
  expect(whop.indexOf(portalLabel)).toBeGreaterThan(-1);
  expect(switchAt).toBeLessThan(whop.indexOf(portalLabel));

  const ending = renderActivePlan(
    SubscriptionStatusCard,
    PaymentProvider.WHOP,
    { ...recurring, cancelAtPeriodEnd: true },
  );
  expect(ending).not.toContain("subscription-auto-renew");
  expect(ending).toContain(pageT("subscription.endsOn"));

  const stripe = renderActivePlan(
    SubscriptionStatusCard,
    PaymentProvider.STRIPE,
    recurring,
  );
  expect(stripe).not.toContain("subscription-auto-renew");
});

it("translates the auto-renew label in every locale", async () => {
  const { scopedTranslation } = await import("@/subscription/i18n");
  const { t: enT } = scopedTranslation.scopedT(defaultLocale);
  for (const locale of [
    "de-DE",
    "pl-PL",
    "fr-FR",
    "it-IT",
    "es-ES",
    "sk-SK",
    "hi-IN",
    "id-ID",
    "pt-BR",
  ] as const) {
    const { t } = scopedTranslation.scopedT(locale);
    expect(t("widget.renewal.label")).not.toBe(enT("widget.renewal.label"));
  }
});

it("mounts the move-plan card for Stripe plans and puts it before the Stripe portal", async () => {
  const { SubscriptionStatusCard } = await import("./subscription-status-card");
  const { scopedTranslation } =
    await import("@/subscription/provider-switch/i18n");
  const { t } = scopedTranslation.scopedT(defaultLocale);
  switchOfferLive = true;
  const stripe = renderActivePlan(
    SubscriptionStatusCard,
    PaymentProvider.STRIPE,
  );
  expect(stripe).toContain('data-testid="move-plan-card"');
  expect(stripe.indexOf("move-plan-card")).toBeLessThan(
    stripe.indexOf(t("manage.cancelOld")),
  );
  expect(stripe).toContain(t("manage.moveFirst"));
  const whop = renderActivePlan(SubscriptionStatusCard, PaymentProvider.WHOP);
  expect(whop).not.toContain("move-plan-card");
  expect(whop).not.toContain(t("manage.cancelOld"));
  expect(switchCalls.at(-1)).toBe(false);
  switchOfferLive = false;
  const noOffer = renderActivePlan(
    SubscriptionStatusCard,
    PaymentProvider.STRIPE,
  );
  expect(noOffer).not.toContain(t("manage.cancelOld"));
});

it("renders plan management as a non-submit action inside the checkout form", async () => {
  const { SubscriptionStatusCard } = await import("./subscription-status-card");
  const markup = renderMarkup(
    <form>
      <SubscriptionStatusCard
        locale={defaultLocale}
        user={{
          id: "fixture-user",
          leadId: "fixture-lead",
          roles: [],
          isPublic: false,
        }}
        logger={createEndpointLogger(false, defaultLocale)}
        showPlanPicker={false}
        initialSubscription={{
          hasSubscription: true,
          status: SubscriptionStatus.ACTIVE,
          billingInterval: BillingInterval.MONTHLY,
          plan: SubscriptionPlan.PLUS,
          provider: PaymentProvider.STRIPE,
        }}
      />
    </form>,
  );
  expect(markup.match(/<button\b[^>]*>/g)).toEqual([
    expect.stringContaining('type="button"'),
  ]);
});

it("shows the past-due notice with retry, pack and crypto paths", async () => {
  const { SubscriptionStatusCard } = await import("./subscription-status-card");
  const { scopedTranslation } = await import("@/subscription/i18n");
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const markup = renderMarkup(
    <SubscriptionStatusCard
      locale={defaultLocale}
      user={{
        id: "fixture-user",
        leadId: "fixture-lead",
        roles: [],
        isPublic: false,
      }}
      logger={createEndpointLogger(false, defaultLocale)}
      showPlanPicker={false}
      initialSubscription={{
        hasSubscription: true,
        status: SubscriptionStatus.PAST_DUE,
        billingInterval: BillingInterval.MONTHLY,
        plan: SubscriptionPlan.SUBSCRIPTION,
        provider: PaymentProvider.STRIPE,
        gracePeriodEndsAt: new Date(Date.now() + 86400000).toISOString(),
        retryPaymentUrl: "https://invoice.stripe.com/i/fixture",
        cardCountry: "IN",
      }}
    />,
  );
  expect(markup).toContain(t("pastDue.title").replaceAll("'", "&#x27;"));
  expect(markup).toContain(t("pastDue.retry"));
  expect(markup).toContain(t("pastDue.buyPack"));
  expect(markup).toContain(t("pastDue.payCrypto"));
  expect(markup).toContain(`/${defaultLocale}/subscription/buy`);
  expect(markup).toContain(t("pastDue.indiaMandate").replaceAll("'", "&#x27;"));
  // Every button stays a non-submit action inside forms.
  for (const button of markup.match(/<button\b[^>]*>/g) ?? []) {
    expect(button).toContain('type="button"');
  }
});

it("links a past-due Stripe subscriber to the live switch card", async () => {
  const { SubscriptionPastDueNotice } =
    await import("@/subscription/past-due-notice");
  const { scopedTranslation } = await import("@/subscription/i18n");
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const markup = renderMarkup(
    <SubscriptionPastDueNotice
      locale={defaultLocale}
      gracePeriodEndsAt={undefined}
      retryPaymentUrl="https://invoice.stripe.com/i/fixture"
      cardCountry="IN"
      switchAvailable
      onUpdatePaymentMethod={() => undefined}
    />,
  );
  expect(markup).toContain('href="#move-plan"');
  expect(markup).not.toContain(t("pastDue.retry"));
  expect(markup).not.toContain(t("pastDue.buyPack"));
});

it("shows the move prompt when the status card still has an older subscription snapshot", async () => {
  const { SubscriptionStatusCard } = await import("./subscription-status-card");
  const { scopedTranslation } = await import("@/subscription/i18n");
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const { scopedTranslation: pageTranslation } =
    await import("@/_pages/(shop)/subscription/i18n");
  const { t: pageT } = pageTranslation.scopedT(defaultLocale);
  const expiredGrace = new Date(Date.now() - 86400000);
  switchOfferLive = true;
  switchOfferPastDue = true;
  try {
    for (const status of [
      SubscriptionStatus.ACTIVE,
      SubscriptionStatus.PAST_DUE,
    ]) {
      const markup = renderMarkup(
        <SubscriptionStatusCard
          locale={defaultLocale}
          user={{
            id: "fixture-user",
            leadId: "fixture-lead",
            roles: [],
            isPublic: false,
          }}
          logger={createEndpointLogger(false, defaultLocale)}
          showPlanPicker={false}
          initialSubscription={{
            hasSubscription: true,
            status,
            billingInterval: BillingInterval.MONTHLY,
            plan: SubscriptionPlan.SUBSCRIPTION,
            provider: PaymentProvider.STRIPE,
            currentPeriodEnd: new Date(expiredGrace.getTime() - 7 * 86400000),
            gracePeriodEndsAt:
              status === SubscriptionStatus.PAST_DUE
                ? expiredGrace.toISOString()
                : undefined,
          }}
        />,
      );
      expect(markup).toContain(t("pastDue.renewalPaused"));
      expect(markup).toContain(t(SubscriptionStatus.PAST_DUE));
      expect(markup).toContain('data-testid="move-plan-card"');
      expect(markup).toContain('href="#move-plan"');
      expect(markup).not.toContain("Your plan stays active until");
      expect(markup).not.toContain(t("pastDue.buyPack"));
      expect(markup).not.toContain(pageT("subscription.nextBillingDate"));
    }
  } finally {
    switchOfferLive = false;
    switchOfferPastDue = false;
  }
});

it("shows the Indian e-mandate line only for Indian cards", async () => {
  const { SubscriptionPastDueNotice } =
    await import("@/subscription/past-due-notice");
  const { CheckoutCardTip } = await import("@/subscription/checkout-card-tip");
  const { scopedTranslation } = await import("@/subscription/i18n");
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const indiaMandate = t("pastDue.indiaMandate").replaceAll("'", "&#x27;");
  const reason = t("pastDue.reason").replaceAll("'", "&#x27;");
  const indiaTip = t("checkoutTip.india").replaceAll("'", "&#x27;");
  const checkoutTip = t("checkoutTip.body").replaceAll("'", "&#x27;");
  for (const cardCountry of ["SG", undefined]) {
    const markup = renderMarkup(
      <SubscriptionPastDueNotice
        locale={defaultLocale}
        gracePeriodEndsAt={undefined}
        retryPaymentUrl={undefined}
        cardCountry={cardCountry}
        onUpdatePaymentMethod={() => undefined}
      />,
    );
    expect(markup).not.toContain(indiaMandate);
    expect(markup).toContain(reason);
  }
  for (const cardCountry of ["IN", "DE"]) {
    const markup = renderMarkup(
      <CheckoutCardTip locale={defaultLocale} cardCountry={cardCountry} />,
    );
    if (cardCountry === "IN") {
      expect(markup).toContain(indiaTip);
    } else {
      expect(markup).not.toContain(indiaTip);
      expect(markup).toContain(checkoutTip);
    }
  }
});

it("renders the past-due notice and checkout tip in every locale without English fallback", async () => {
  const { SubscriptionPastDueNotice } =
    await import("@/subscription/past-due-notice");
  const { CheckoutCardTip } = await import("@/subscription/checkout-card-tip");
  const { scopedTranslation } = await import("@/subscription/i18n");
  const { t: enT } = scopedTranslation.scopedT(defaultLocale);
  const locales = [
    "de-DE",
    "pl-PL",
    "fr-FR",
    "it-IT",
    "es-ES",
    "sk-SK",
    "hi-IN",
  ] as const;
  const keys = [
    "pastDue.title",
    "pastDue.renewalPaused",
    "pastDue.reason",
    "pastDue.indiaMandate",
    "pastDue.retry",
    "pastDue.buyPack",
    "pastDue.payCrypto",
    "checkoutTip.title",
    "checkoutTip.body",
    "checkoutTip.india",
    "checkoutTip.other",
  ] as const;
  for (const locale of locales) {
    const { t } = scopedTranslation.scopedT(locale);
    for (const key of keys) {
      expect(t(key)).not.toBe(enT(key));
      expect(t(key)).not.toContain("—");
    }
    const markup =
      renderMarkup(
        <SubscriptionPastDueNotice
          locale={locale}
          gracePeriodEndsAt={new Date(Date.now() + 86400000).toISOString()}
          retryPaymentUrl={undefined}
          cardCountry="IN"
          onUpdatePaymentMethod={() => undefined}
        />,
      ) + renderMarkup(<CheckoutCardTip locale={locale} cardCountry="IN" />);
    expect(markup).not.toContain(enT("pastDue.retry"));
    expect(markup).not.toContain("{{date}}");
    // Western digits only (Hindi copy included).
    expect(markup).not.toMatch(/[०-९]/);
  }
});

it("offers to keep a canceled plan only where the renewal can be resumed", async () => {
  const { SubscriptionStatusCard } = await import("./subscription-status-card");
  const canceled = {
    cancelAtPeriodEnd: true,
    currentPeriodEnd: new Date(2027, 0, 17, 12),
    renewalCharge: { amountMinor: 800, currency: "USD" },
  };
  const keepable = renderActivePlan(
    SubscriptionStatusCard,
    PaymentProvider.WHOP,
    { ...canceled, canKeep: true },
  );
  expect(keepable).toContain('data-testid="plan-keep"');
  expect(keepable).toContain("Keep Starter");
  expect(keepable).toContain("you pay nothing today, then $8");
  const ending = renderActivePlan(
    SubscriptionStatusCard,
    PaymentProvider.WHOP,
    canceled,
  );
  expect(ending).not.toContain('data-testid="plan-keep"');
});
