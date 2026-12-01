import { expect, it, spyOn } from "bun:test";
import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { pgliteReady } from "next-vibe/database/client";
import { users } from "next-vibe/identity/user/db";
import { createEndpointLogger } from "next-vibe/logger/server";

import { PaymentProvider } from "@/payment/enum";
import { paymentEnv } from "@/payment/env";

import { subscriptions } from "../../db";
import { SubscriptionPlan, SubscriptionStatus } from "../../enum";
import { subscriptionSwitchNotices } from "../db";
import { SwitchNoticeStatus } from "../enum";
import { providerSwitchEnv } from "../env";
import type { PlanMoveNoticePostResponseOutput } from "./definition";
import { scopedTranslation } from "./i18n";
import { PlanMoveNoticeRepository } from "./repository";

it("claims separate renewal and past-due notices after approval", async () => {
  await pgliteReady;
  const savedSwitch = { ...providerSwitchEnv };
  const savedWhop = {
    WHOP_ENVIRONMENT: paymentEnv.WHOP_ENVIRONMENT,
    WHOP_SANDBOX_API_KEY: paymentEnv.WHOP_SANDBOX_API_KEY,
    WHOP_SANDBOX_WEBHOOK_SECRET: paymentEnv.WHOP_SANDBOX_WEBHOOK_SECRET,
    WHOP_CHECKOUT_PAUSED: paymentEnv.WHOP_CHECKOUT_PAUSED,
  };
  const userId = crypto.randomUUID();
  const providerSubscriptionId = `sub_reminder_${userId}`;
  const deliveries: boolean[] = [];
  const delivery = spyOn(
    PlanMoveNoticeRepository,
    "deliverNotice",
  ).mockImplementation(async ({ props }) => {
    deliveries.push(props.pastDue);
    return success({ subject: "Fixture", messageId: "fixture" });
  });
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const logger = createEndpointLogger(false, defaultLocale);
  const run = (
    dryRun: boolean,
  ): Promise<ResponseType<PlanMoveNoticePostResponseOutput>> =>
    PlanMoveNoticeRepository.run(
      { reminder: true, dryRun, batchSize: 10, hourlyCap: 400 },
      logger,
      t,
    );
  try {
    providerSwitchEnv.SUBSCRIPTION_SWITCH_ENABLED = "true";
    providerSwitchEnv.SUBSCRIPTION_SWITCH_PROVIDER = "WHOP";
    providerSwitchEnv.SUBSCRIPTION_SWITCH_REMINDER_EMAIL_ENABLED = "false";
    paymentEnv.WHOP_ENVIRONMENT = "sandbox";
    paymentEnv.WHOP_SANDBOX_API_KEY = "fixture";
    paymentEnv.WHOP_SANDBOX_WEBHOOK_SECRET = "fixture";
    paymentEnv.WHOP_CHECKOUT_PAUSED = "false";
    await db.insert(users).values({
      id: userId,
      email: `${userId}@example.test`,
      password: "fixture-account-unused",
      privateName: "Fixture",
      publicName: "Fixture",
      locale: defaultLocale,
    });
    await db.insert(subscriptions).values({
      userId,
      planId: SubscriptionPlan.SUBSCRIPTION,
      status: SubscriptionStatus.ACTIVE,
      provider: PaymentProvider.STRIPE,
      providerSubscriptionId,
      currentPeriodEnd: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });
    await db.insert(subscriptionSwitchNotices).values({
      userId,
      subscriptionId: providerSubscriptionId,
      status: SwitchNoticeStatus.SENT,
      sentAt: new Date(),
    });
    expect(await run(true)).toMatchObject({
      success: true,
      data: { pending: 1, sent: 0 },
    });
    expect((await run(false)).success).toBe(false);
    expect(deliveries).toEqual([]);

    providerSwitchEnv.SUBSCRIPTION_SWITCH_REMINDER_EMAIL_ENABLED = "true";
    expect(await run(false)).toMatchObject({
      success: true,
      data: { sent: 1 },
    });
    expect(await run(false)).toMatchObject({
      success: true,
      data: { sent: 0 },
    });
    await db
      .update(subscriptions)
      .set({
        status: SubscriptionStatus.PAST_DUE,
        paymentFailedAt: new Date(),
        gracePeriodEndsAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      })
      .where(eq(subscriptions.userId, userId));
    expect(await run(false)).toMatchObject({
      success: true,
      data: { sent: 1 },
    });
    expect(await run(false)).toMatchObject({
      success: true,
      data: { sent: 0 },
    });
    expect(deliveries).toEqual([false, true]);
  } finally {
    delivery.mockRestore();
    Object.assign(providerSwitchEnv, savedSwitch);
    Object.assign(paymentEnv, savedWhop);
    await db.delete(users).where(eq(users.id, userId));
  }
});
