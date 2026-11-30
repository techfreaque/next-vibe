import { describe, expect, test } from "bun:test";

import { CancellationReason, SubscriptionStatus } from "@/subscription/enum";

import { GET } from "./definition";

describe("Account subscription cancellation response", () => {
  const sample = GET.responseSchema.parse(GET.examples.responses?.default);
  const [subscription] = sample.subscriptions;

  test("accepts both completed and scheduled cancellations with their own dates", () => {
    const canceledAt = "2026-10-20T13:00:00.000Z";
    const cancelAt = "2026-12-16T13:00:00.000Z";
    const { subscriptions } = GET.responseSchema.parse({
      ...sample,
      subscriptions: [
        {
          ...subscription,
          status: SubscriptionStatus.CANCELED,
          canceledAt,
          cancellationReason: CancellationReason.TOO_EXPENSIVE,
        },
        {
          ...subscription,
          status: SubscriptionStatus.ACTIVE,
          cancelAtPeriodEnd: true,
          cancelAt,
          cancellationReason: CancellationReason.MISSING_FEATURES,
        },
      ],
    });
    expect(subscriptions[0]).toMatchObject({
      status: SubscriptionStatus.CANCELED,
      canceledAt: new Date(canceledAt),
      cancellationReason: CancellationReason.TOO_EXPENSIVE,
    });
    expect(subscriptions[1]).toMatchObject({
      status: SubscriptionStatus.ACTIVE,
      cancelAt: new Date(cancelAt),
      cancellationReason: CancellationReason.MISSING_FEATURES,
    });
  });

  test("accepts null and missing reason fields on older responses", () => {
    expect(subscription).toBeDefined();
    if (!subscription) {
      return;
    }
    const { cancelAt, cancellationReason, ...legacy } = subscription;
    expect(cancelAt).toBeNull();
    expect(cancellationReason).toBeNull();
    const { subscriptions } = GET.responseSchema.parse({
      ...sample,
      subscriptions: [{ ...legacy, status: SubscriptionStatus.CANCELED }],
    });
    expect(subscriptions[0]?.cancellationReason).toBeUndefined();
    expect(subscriptions[0]?.cancelAt).toBeUndefined();
  });
});
