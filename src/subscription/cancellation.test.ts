/**
 * Cancellation reasons + churn alert.
 *
 * - Parsing: recorded Stripe subscription (cancellation_details) and Whop
 *   membership.updated payloads (API 2026-11-25, shape as delivered on prod,
 *   ids/text anonymized) map to our reason / feedback / comment / trigger.
 * - Persist + alert (real DB, mail stubbed): Whop cancel-at-period-end then
 *   deactivation, Stripe updated (portal cancel) then deleted, Stripe
 *   payment_failed end, in-app cancel with reason racing the webhook. Every
 *   flow sends exactly one alert to the two ops inboxes; reactivation clears.
 */

import { eq, inArray } from "drizzle-orm";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { drainBackgroundWork } from "next-vibe/core/utils/background-work";
import { db } from "next-vibe/database";
import { pgliteReady } from "next-vibe/database/client";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import Stripe from "stripe";
import { afterEach, describe, expect, it, vi } from "vitest";

import { chatMessages, chatThreads } from "next-vibe/agent/chat/db";
import { studioGenerations } from "next-vibe/agent/media/media-studio/db";
import { ChatMessageRole } from "next-vibe/agent/chat/enum";
import { ChatModelId } from "next-vibe/agent/ai-stream/models";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { errorLogDaily, errorLogs } from "next-vibe/logger/error-monitor/db";

import { contacts } from "../contact/db";
import { ContactStatus, ContactSubject } from "../contact/enum";
import { creditTransactions, creditWallets } from "../credits/db";
import { CreditTransactionType } from "../credits/enum";
import { CreditUsageChannel } from "../credits/usage-channel";
import { EmailSendingRepository } from "../messenger/providers/email/smtp-client/email-sending/repository";
import { paymentRefunds, paymentTransactions } from "../payment/db";
import {
  PaymentProvider,
  type PaymentProviderValue,
  PaymentStatus,
  RefundStatus,
} from "../payment/enum";
import { StripeProvider } from "../payment/providers/stripe/repository";
import {
  mapWhopWebhook,
  whopEnvelopeSchema,
} from "../payment/providers/whop/events";
import { WhopProvider } from "../payment/providers/whop/repository";
import {
  protectiveRefundCases,
  protectiveRefundMemberships,
} from "../payment/risk/protective-refund/db";
import { ProductIds } from "../products/repository-client";
import { projectTasks, projects } from "../projects/db";
import { ProjectTaskStatus } from "../projects/enum";
import {
  createProjectsCompany,
  deleteProjectsCompany,
} from "../projects/tests/fixture";
import {
  CANCELLATION_ALERT_RECIPIENTS,
  cancellationAlertConfig,
  composeCancellationAlert,
  mergeTrigger,
  recordProviderCancellation,
  revenueToDate,
  storeCancellation,
} from "./cancellation";
import {
  normalizeCancellation,
  stripeCancellationDetails,
} from "./cancellation-details";
import {
  ANSWER_TIME_MS,
  CancellationReportRepository,
} from "./cancel/answer/report/repository";
import { CancellationAnswerRepository } from "./cancel/answer/repository";
import { subscriptions } from "./db";
import {
  BillingInterval,
  CancellationReason,
  CancellationSource,
  CancellationTrigger,
  SubscriptionPlan,
  SubscriptionStatus,
} from "./enum";
import { scopedTranslation } from "./i18n";
import { SubscriptionRepository } from "./repository";

const logger = createEndpointLogger(false, "en-US");

afterEach(() => {
  vi.restoreAllMocks();
});

/** Stripe GET /v1/subscriptions/{id} after a portal cancel (recorded shape). */
const stripePortalCancel = {
  id: "sub_fixture_portal",
  object: "subscription",
  status: "active",
  cancel_at_period_end: false,
  cancel_at: 1796667021,
  canceled_at: 1794516497,
  cancellation_details: {
    comment: "Unreliable, sometimes takes 10 minutes to answer",
    feedback: "other",
    feedback_option: null,
    reason: "cancellation_requested",
  },
};

/** Whop membership.updated after the member scheduled a cancel (recorded). */
const whopCancelEnvelope = {
  id: "msg_fixture_cancel",
  type: "membership.updated",
  api_version: "v1",
  api_version_date: "2026-11-25",
  timestamp: "2026-11-29T03:55:10.900Z",
  account_id: "biz_fixture",
  data: {
    id: "mem_fixture",
    status: "active",
    cancel_at_period_end: true,
    cancel_option: "missing_features",
    canceled_at: "2026-11-29T03:55:10.304Z",
    cancellation_reason: "Missing a fully automatic mode like Codex",
    feedback_option: null,
    current_period_start: "2026-11-29T03:41:00.789Z",
    current_period_end: "2026-12-29T03:41:00.789Z",
    most_recent_action: "canceling_on",
    metadata: {},
  },
};

describe("parsing", () => {
  it("maps a Whop membership.updated cancel to reason, comment and trigger", () => {
    const envelope = whopEnvelopeSchema.parse(whopCancelEnvelope);
    const mapped = mapWhopWebhook(envelope, {
      membership: null,
      payment: null,
    });
    expect(mapped.kind).toBe("event");
    if (mapped.kind !== "event") {
      return;
    }
    expect(mapped.event.data.cancel_at_period_end).toBe(true);
    expect(normalizeCancellation(mapped.event.data.cancellation)).toEqual({
      reason: CancellationReason.MISSING_FEATURES,
      feedback: "missing_features",
      comment: "Missing a fully automatic mode like Codex",
      trigger: CancellationTrigger.CUSTOMER_REQUEST,
    });
  });

  it("prefers the Whop account's own option label as feedback", () => {
    const envelope = whopEnvelopeSchema.parse({
      ...whopCancelEnvelope,
      data: {
        ...whopCancelEnvelope.data,
        cancel_option: "switching",
        cancellation_reason: null,
        feedback_option: { label: "Moving to a local model" },
      },
    });
    const mapped = mapWhopWebhook(envelope, {
      membership: null,
      payment: null,
    });
    expect(mapped.kind === "event" && mapped.event.data.cancellation).toEqual({
      reason: "cancellation_requested",
      feedback: "switching",
      feedbackLabel: "Moving to a local model",
      comment: undefined,
    });
    expect(
      mapped.kind === "event" &&
        normalizeCancellation(mapped.event.data.cancellation),
    ).toMatchObject({
      reason: CancellationReason.SWITCHING_SERVICE,
      feedback: "Moving to a local model",
    });
  });

  it("maps Stripe cancellation_details, incl. involuntary ends", () => {
    expect(
      normalizeCancellation(
        stripeCancellationDetails(stripePortalCancel.cancellation_details),
      ),
    ).toEqual({
      reason: CancellationReason.OTHER,
      feedback: "other",
      comment: "Unreliable, sometimes takes 10 minutes to answer",
      trigger: CancellationTrigger.CUSTOMER_REQUEST,
    });
    expect(
      normalizeCancellation(
        stripeCancellationDetails({
          comment: null,
          feedback: null,
          reason: "payment_failed",
        }),
      ),
    ).toEqual({
      reason: null,
      feedback: null,
      comment: null,
      trigger: CancellationTrigger.PAYMENT_FAILED,
    });
    expect(
      stripeCancellationDetails({
        comment: null,
        feedback: null,
        reason: null,
      }),
    ).toBeUndefined();
  });
});

function stubMail() {
  vi.spyOn(cancellationAlertConfig, "mailEnabled").mockReturnValue(true);
  return vi
    .spyOn(EmailSendingRepository, "sendEmail")
    .mockImplementation(async () =>
      success({
        result: {
          messageId: "stub",
          accountId: "stub",
          accountName: "stub",
          accepted: [],
          rejected: [],
          response: "",
        },
      }),
    );
}

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

/** items.data[0] carries the period on current Stripe API versions. */
function periodItems(): { [key: string]: Json } {
  const start = Math.floor(Date.now() / 1000);
  return {
    object: "list",
    data: [
      {
        id: "si_fixture",
        current_period_start: start,
        current_period_end: start + 20 * 86_400,
        plan: { interval: "month", interval_count: 1 },
      },
    ],
  };
}

function recordingStripe(
  calls: { method: string; path: string; body: string }[],
  subscription: { [key: string]: Json },
): Stripe {
  type StripeHttpRequest = InstanceType<
    typeof Stripe.HttpClient
  >["makeRequest"];
  return new Stripe("sk_test_cancellation_fixture", {
    maxNetworkRetries: 0,
    httpClient: {
      getClientName: (): string => "cancellation-fixture",
      async makeRequest(
        ...[, , path, method, , body]: Parameters<StripeHttpRequest>
      ): ReturnType<StripeHttpRequest> {
        calls.push({ method, path, body: String(body ?? "") });
        return {
          getStatusCode: (): number => 200,
          getHeaders: (): Record<string, string> => ({}),
          getRawResponse: (): typeof subscription => subscription,
          toStream: (): null => null,
          toJSON: async (): Promise<typeof subscription> => subscription,
        };
      },
    },
  });
}

async function withSubscriber(
  provider: typeof PaymentProviderValue,
  run: (row: {
    id: string;
    userId: string;
    providerId: string;
  }) => Promise<void>,
): Promise<void> {
  await pgliteReady;
  const created = await createTestUser(
    `cancel-reason-${crypto.randomUUID()}@example.test`,
  );
  expect(created.success).toBe(true);
  if (!created.success) {
    return;
  }
  const userId = created.data.user.id;
  const providerId =
    provider === PaymentProvider.WHOP
      ? `mem_${crypto.randomUUID().replaceAll("-", "")}`
      : `sub_${crypto.randomUUID().replaceAll("-", "")}`;
  try {
    const [row] = await db
      .insert(subscriptions)
      .values({
        userId,
        planId: SubscriptionPlan.PLUS,
        billingInterval: BillingInterval.MONTHLY,
        productId: ProductIds.SUBSCRIPTION_PLUS,
        status: SubscriptionStatus.ACTIVE,
        provider,
        providerSubscriptionId: providerId,
        currentPeriodStart: new Date(),
        currentPeriodEnd: new Date(Date.now() + 20 * 86_400_000),
        createdAt: new Date(Date.now() - 40 * 86_400_000),
      })
      .returning({ id: subscriptions.id });
    expect(row).toBeDefined();
    if (!row) {
      return;
    }
    await run({ id: row.id, userId, providerId });
  } finally {
    await db.delete(subscriptions).where(eq(subscriptions.userId, userId));
    await deleteTestUser(userId);
  }
}

async function rowOf(id: string): Promise<typeof subscriptions.$inferSelect> {
  const [row] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.id, id));
  if (!row) {
    throw new Error(`subscription ${id} missing`);
  }
  return row;
}

function customer(id: string): JwtPrivatePayloadType {
  return {
    id,
    leadId: crypto.randomUUID(),
    isPublic: false,
    roles: [UserPermissionRole.CUSTOMER],
  };
}

/** The operator mails wait for the customer's answer: this is a while later. */
async function reportAnswers(): Promise<void> {
  const result = await CancellationReportRepository.run(
    logger,
    new Date(Date.now() + ANSWER_TIME_MS + 60_000),
  );
  expect(result.success).toBe(true);
}

describe("persist + alert", () => {
  it("schedules a Whop cancellation without feedback and keeps the paid period", async () => {
    stubMail();
    const cancel = vi
      .spyOn(WhopProvider.prototype, "cancelSubscription")
      .mockResolvedValue(success());

    await withSubscriber(
      PaymentProvider.WHOP,
      async ({ id, userId, providerId }) => {
        const before = await rowOf(id);
        const result = await SubscriptionRepository.cancelSubscription(
          { cancelAtPeriodEnd: true },
          userId,
          logger,
          "en-US",
        );
        expect(await drainBackgroundWork(10_000)).toBe(true);
        expect(result.success).toBe(true);
        expect(cancel).toHaveBeenCalledWith(providerId, logger, "en-US", true);
        const row = await rowOf(id);
        expect(row.status).toBe(SubscriptionStatus.ACTIVE);
        expect(row.cancelAtPeriodEnd).toBe(true);
        expect(row.cancelAt).toEqual(before.currentPeriodEnd);
        expect(row.currentPeriodEnd).toEqual(before.currentPeriodEnd);
        expect(row.endedAt).toBeNull();
        expect(row.cancellationSource).toBe(CancellationSource.IN_APP);
        expect(row.cancellationReason).toBeNull();
        expect(row.cancellationComment).toBeNull();
      },
    );
  });

  it("Whop: the echo of our own cancel never becomes the customer's comment", async () => {
    stubMail();
    await withSubscriber(PaymentProvider.WHOP, async ({ id }) => {
      await storeCancellation(
        id,
        {
          reason: CancellationReason.LOW_QUALITY,
          feedback: null,
          comment: null,
          trigger: CancellationTrigger.CUSTOMER_REQUEST,
        },
        CancellationSource.IN_APP,
      );
      await recordProviderCancellation(
        id,
        { reason: "cancellation_requested", comment: "low_quality" },
        logger,
      );
      expect(await drainBackgroundWork(10_000)).toBe(true);
      const row = await rowOf(id);
      expect(row.cancellationComment).toBeNull();
      expect(row.cancellationReason).toBe(CancellationReason.LOW_QUALITY);
      expect(row.cancellationSource).toBe(CancellationSource.IN_APP);
    });
  });

  it("Whop: scheduled cancel stores the reason and alerts once, the end adds no second alert", async () => {
    const mail = stubMail();
    await withSubscriber(PaymentProvider.WHOP, async ({ id, providerId }) => {
      const envelope = whopEnvelopeSchema.parse({
        ...whopCancelEnvelope,
        data: { ...whopCancelEnvelope.data, id: providerId },
      });
      const mapped = mapWhopWebhook(envelope, {
        membership: null,
        payment: null,
      });
      if (mapped.kind !== "event") {
        throw new Error("not mapped");
      }
      // Delivered twice (Whop retries): one alert.
      await SubscriptionRepository.handleProviderSubscriptionState(
        mapped.event.data,
        logger,
        "en-US",
      );
      expect(await drainBackgroundWork(10_000)).toBe(true);
      await SubscriptionRepository.handleProviderSubscriptionState(
        mapped.event.data,
        logger,
        "en-US",
      );
      expect(await drainBackgroundWork(10_000)).toBe(true);
      const row = await rowOf(id);
      expect(row.cancelAtPeriodEnd).toBe(true);
      expect(row.cancellationReason).toBe(CancellationReason.MISSING_FEATURES);
      expect(row.cancellationComment).toBe(
        "Missing a fully automatic mode like Codex",
      );
      expect(row.cancellationTrigger).toBe(
        CancellationTrigger.CUSTOMER_REQUEST,
      );
      expect(row.cancellationSource).toBe(CancellationSource.PROVIDER);
      expect(row.cancellationAlertedAt).not.toBeNull();
      // The customer hears it at once, the operators with the answer.
      expect(mail).toHaveBeenCalledTimes(1);
      await reportAnswers();
      await reportAnswers();
      expect(mail).toHaveBeenCalledTimes(
        CANCELLATION_ALERT_RECIPIENTS.length + 1,
      );
      const recipients = mail.mock.calls.map((call) => call[0].toEmail);
      const opsRecipients = recipients.filter((to) =>
        CANCELLATION_ALERT_RECIPIENTS.some((ops) => ops === to),
      );
      expect(opsRecipients.toSorted()).toEqual(
        [...CANCELLATION_ALERT_RECIPIENTS].toSorted(),
      );
      const customerMail = mail.mock.calls.find(
        (call) =>
          !CANCELLATION_ALERT_RECIPIENTS.some((ops) => ops === call[0].toEmail),
      );
      expect(customerMail?.[0].subject).toContain("will not renew");
      const subject = mail.mock.calls[1]?.[0].subject ?? "";
      expect(subject).toContain("Missing Features");
      expect(subject).not.toContain("@");
      expect(mail.mock.calls[1]?.[0].text).toContain(row.userId?.slice(0, 8));

      // Period over: membership deactivated -> canceled, no second alert.
      await SubscriptionRepository.handleProviderSubscriptionState(
        { ...mapped.event.data, status: "canceled" },
        logger,
        "en-US",
      );
      expect(await drainBackgroundWork(10_000)).toBe(true);
      expect((await rowOf(id)).status).toBe(SubscriptionStatus.CANCELED);
      expect(mail).toHaveBeenCalledTimes(
        CANCELLATION_ALERT_RECIPIENTS.length + 1,
      );
    });
  });

  it("Whop: reactivation clears the reason so the next cancel alerts again", async () => {
    const mail = stubMail();
    await withSubscriber(PaymentProvider.WHOP, async ({ id, providerId }) => {
      const base = {
        id: providerId,
        status: "active",
        current_period_start: Math.floor(Date.now() / 1000),
        current_period_end: Math.floor(Date.now() / 1000) + 20 * 86_400,
      };
      await SubscriptionRepository.handleProviderSubscriptionState(
        {
          ...base,
          cancel_at_period_end: true,
          cancellation: {
            reason: "cancellation_requested",
            feedback: "unused",
          },
        },
        logger,
        "en-US",
      );
      expect(await drainBackgroundWork(10_000)).toBe(true);
      await SubscriptionRepository.handleProviderSubscriptionState(
        { ...base, cancel_at_period_end: false },
        logger,
        "en-US",
      );
      expect(await drainBackgroundWork(10_000)).toBe(true);
      const cleared = await rowOf(id);
      expect(cleared.cancellationReason).toBeNull();
      expect(cleared.cancellationAlertedAt).toBeNull();
      await SubscriptionRepository.handleProviderSubscriptionState(
        {
          ...base,
          cancel_at_period_end: true,
          cancellation: {
            reason: "cancellation_requested",
            feedback: "too_expensive",
          },
        },
        logger,
        "en-US",
      );
      expect(await drainBackgroundWork(10_000)).toBe(true);
      expect((await rowOf(id)).cancellationReason).toBe(
        CancellationReason.TOO_EXPENSIVE,
      );
      await reportAnswers();
      // A mail to the customer for each. The plan kept after the first one was
      // a tap by mistake: the operators hear of the second only.
      expect(mail).toHaveBeenCalledTimes(
        2 + CANCELLATION_ALERT_RECIPIENTS.length,
      );
    });
  });

  it("Stripe: portal cancel (cancel_at) syncs cancellation_details and alerts once", async () => {
    const mail = stubMail();
    await withSubscriber(PaymentProvider.STRIPE, async ({ id, providerId }) => {
      const calls: { method: string; path: string; body: string }[] = [];
      vi.spyOn(StripeProvider, "getStripe").mockReturnValue(
        recordingStripe(calls, {
          ...stripePortalCancel,
          id: providerId,
          items: periodItems(),
        }),
      );
      await SubscriptionRepository.handleSubscriptionUpdated(
        providerId,
        logger,
      );
      expect(await drainBackgroundWork(10_000)).toBe(true);
      await SubscriptionRepository.handleSubscriptionUpdated(
        providerId,
        logger,
      );
      expect(await drainBackgroundWork(10_000)).toBe(true);
      const row = await rowOf(id);
      expect(row.cancelAt?.getTime()).toBe(stripePortalCancel.cancel_at * 1000);
      expect(row.canceledAt?.getTime()).toBe(
        stripePortalCancel.canceled_at * 1000,
      );
      expect(row.cancellationReason).toBe(CancellationReason.OTHER);
      expect(row.cancellationComment).toBe(
        "Unreliable, sometimes takes 10 minutes to answer",
      );
      expect(row.cancellationSource).toBe(CancellationSource.PROVIDER);
      await reportAnswers();
      expect(mail).toHaveBeenCalledTimes(CANCELLATION_ALERT_RECIPIENTS.length);

      // customer.subscription.deleted at the end: no second alert.
      await SubscriptionRepository.handleSubscriptionCanceled(
        providerId,
        logger,
        "en-US",
        stripeCancellationDetails(stripePortalCancel.cancellation_details),
      );
      expect(await drainBackgroundWork(10_000)).toBe(true);
      expect((await rowOf(id)).status).toBe(SubscriptionStatus.CANCELED);
      expect(mail).toHaveBeenCalledTimes(CANCELLATION_ALERT_RECIPIENTS.length);
    });
  });

  it("Stripe: dunning end (payment_failed) alerts with the trigger", async () => {
    const mail = stubMail();
    await withSubscriber(PaymentProvider.STRIPE, async ({ id, providerId }) => {
      await SubscriptionRepository.handleSubscriptionCanceled(
        providerId,
        logger,
        "en-US",
        stripeCancellationDetails({
          comment: null,
          feedback: null,
          reason: "payment_failed",
        }),
      );
      expect(await drainBackgroundWork(10_000)).toBe(true);
      const row = await rowOf(id);
      expect(row.status).toBe(SubscriptionStatus.CANCELED);
      expect(row.cancellationTrigger).toBe(CancellationTrigger.PAYMENT_FAILED);
      expect(row.cancellationReason).toBeNull();
      expect(mail).toHaveBeenCalledTimes(CANCELLATION_ALERT_RECIPIENTS.length);
      expect(mail.mock.calls[0]?.[0].subject).toContain("Payment Failed");
    });
  });

  it("in-app: nothing is asked before, the answer goes into the one operator mail", async () => {
    const mail = stubMail();
    await withSubscriber(
      PaymentProvider.STRIPE,
      async ({ id, userId, providerId }) => {
        const calls: { method: string; path: string; body: string }[] = [];
        const echoed = {
          ...stripePortalCancel,
          id: providerId,
          cancel_at: null,
          cancel_at_period_end: true,
          cancellation_details: {
            comment: null,
            feedback: null,
            feedback_option: null,
            reason: "cancellation_requested",
          },
          items: periodItems(),
        };
        vi.spyOn(StripeProvider, "getStripe").mockReturnValue(
          recordingStripe(calls, echoed),
        );
        const result = await SubscriptionRepository.cancelSubscription(
          { cancelAtPeriodEnd: true },
          userId,
          logger,
          "en-US",
        );
        expect(await drainBackgroundWork(10_000)).toBe(true);
        expect(result.success).toBe(true);
        expect(new URLSearchParams(calls[0]?.body).get("cancel_at_period_end")).toBe(
          "true",
        );

        const saved = await CancellationAnswerRepository.save(
          {
            reasons: [CancellationReason.TOO_EXPENSIVE],
            followUpText: "  Prefer a flat price  ",
          },
          customer(userId),
          logger,
          "en-US",
        );
        expect(saved.success).toBe(true);

        // The webhook Stripe sends for our own update.
        await SubscriptionRepository.handleSubscriptionUpdated(
          providerId,
          logger,
        );
        expect(await drainBackgroundWork(10_000)).toBe(true);

        const row = await rowOf(id);
        expect(row.cancelAtPeriodEnd).toBe(true);
        expect(row.cancellationReason).toBe(CancellationReason.TOO_EXPENSIVE);
        expect(row.cancellationComment).toBe("Prefer a flat price");
        expect(row.cancellationSource).toBe(CancellationSource.IN_APP);
        expect(row.cancellationTrigger).toBe(
          CancellationTrigger.CUSTOMER_REQUEST,
        );
        expect(mail).not.toHaveBeenCalled();
        await reportAnswers();
        await reportAnswers();
        expect(mail).toHaveBeenCalledTimes(
          CANCELLATION_ALERT_RECIPIENTS.length,
        );
        expect(mail.mock.calls[0]?.[0].text).toContain("Prefer a flat price");
      },
    );
  });

  it("never mails outside production, but still claims the alert", async () => {
    const mail = vi.spyOn(EmailSendingRepository, "sendEmail");
    await withSubscriber(PaymentProvider.STRIPE, async ({ id, providerId }) => {
      await SubscriptionRepository.handleSubscriptionCanceled(
        providerId,
        logger,
        "en-US",
        undefined,
      );
      expect(await drainBackgroundWork(10_000)).toBe(true);
      expect((await rowOf(id)).cancellationAlertedAt).not.toBeNull();
      expect(mail).not.toHaveBeenCalled();
    });
  });

  it("releases the alert claim when no inbox accepted the mail", async () => {
    vi.spyOn(cancellationAlertConfig, "mailEnabled").mockReturnValue(true);
    vi.spyOn(EmailSendingRepository, "sendEmail").mockImplementation(async () =>
      fail({
        message: scopedTranslation
          .scopedT("en-US")
          .t("errors.cancel_failed", { error: "smtp down" }),
        errorType: ErrorResponseTypes.EMAIL_ERROR,
      }),
    );
    await withSubscriber(PaymentProvider.STRIPE, async ({ id, providerId }) => {
      await SubscriptionRepository.handleSubscriptionCanceled(
        providerId,
        logger,
        "en-US",
        undefined,
      );
      expect(await drainBackgroundWork(10_000)).toBe(true);
      expect((await rowOf(id)).cancellationAlertedAt).toBeNull();
    });
  });
});

it("composes a subject without the customer's email", () => {
  const now = new Date("2026-11-29T12:00:00.000Z");
  const alert = composeCancellationAlert(
    {
      id: "00000000-0000-4000-8000-000000000001",
      userId: "00000000-0000-4000-8000-000000000002",
      deletedUserRef: null,
      status: SubscriptionStatus.ACTIVE,
      planId: SubscriptionPlan.PRO,
      billingInterval: BillingInterval.YEARLY,
      currentPeriodStart: null,
      currentPeriodEnd: new Date("2026-12-29T12:00:00.000Z"),
      cancelAtPeriodEnd: true,
      cancelAt: null,
      canceledAt: now,
      endedAt: null,
      cancellationReason: CancellationReason.UNUSED,
      cancellationFeedback: "unused",
      cancellationComment: null,
      cancellationTrigger: CancellationTrigger.CUSTOMER_REQUEST,
      cancellationSource: CancellationSource.IN_APP,
      cancellationAlertedAt: now,
      paymentFailedAt: null,
      gracePeriodEndsAt: null,
      trialStart: null,
      trialEnd: null,
      productId: "subscription",
      interval: "year",
      provider: PaymentProvider.WHOP,
      providerSubscriptionId: "mem_x",
      providerPriceId: null,
      providerProductId: null,
      catalogProductId: null,
      createdAt: new Date("2026-10-30T12:00:00.000Z"),
      updatedAt: now,
    },
    [{ currency: "USD", gross: "100.00", refunded: "0.00", net: "100.00" }],
    now,
  );
  expect(alert.subject).toBe(
    "[unbottled churn] Pro yearly · USD 100.00 · Not Using It Enough",
  );
  expect(alert.body).toContain("after 30 days");
  expect(alert.body).toContain("Paid after refunds: USD 100.00");
  expect(alert.body).toContain("Access until December 29, 2026.");
  expect(alert.body).not.toContain("Customer Request");
});

it("names an issuer-alert refund in subject and body, never as a normal churn", () => {
  const now = new Date("2026-12-11T19:29:04.000Z");
  const alert = composeCancellationAlert(
    {
      id: "00000000-0000-4000-8000-000000000001",
      userId: "00000000-0000-4000-8000-000000000002",
      deletedUserRef: null,
      status: SubscriptionStatus.CANCELED,
      planId: SubscriptionPlan.PLUS,
      billingInterval: BillingInterval.MONTHLY,
      currentPeriodStart: null,
      currentPeriodEnd: now,
      cancelAtPeriodEnd: false,
      cancelAt: null,
      canceledAt: now,
      endedAt: now,
      cancellationReason: null,
      cancellationFeedback: null,
      cancellationComment: null,
      cancellationTrigger: CancellationTrigger.ISSUER_ALERT_REFUND,
      cancellationSource: CancellationSource.PROVIDER,
      cancellationAlertedAt: now,
      paymentFailedAt: null,
      gracePeriodEndsAt: null,
      trialStart: null,
      trialEnd: null,
      productId: "subscription_plus",
      interval: "month",
      provider: PaymentProvider.WHOP,
      providerSubscriptionId: "mem_x",
      providerPriceId: null,
      providerProductId: null,
      catalogProductId: null,
      createdAt: new Date("2026-12-02T21:24:17.000Z"),
      updatedAt: now,
    },
    [{ currency: "USD", gross: "20.00", refunded: "20.00", net: "0.00" }],
    now,
    {
      providerRefundId: "rf_fixture",
      amount: "20.00",
      currency: "USD",
      refundedAt: new Date("2026-12-11T19:29:02.000Z"),
    },
  );
  expect(alert.subject).toBe(
    "[unbottled churn] Plus monthly · USD 0.00 · Refunded after card issuer dispute alert",
  );
  expect(alert.body).toContain("Refunded: USD 20.00");
  expect(alert.body).toContain("No follow-up needed.");
  expect(alert.body).not.toContain("rf_fixture");
});

it("labels protective-refund cancellations as non-churn with trigger, case id and per-currency gross/refunded/net", () => {
  const now = new Date("2026-12-14T10:00:00.000Z");
  const caseId = "00000000-0000-4000-8000-000000000099";
  const base = {
    id: "00000000-0000-4000-8000-000000000001",
    userId: "00000000-0000-4000-8000-000000000002",
    deletedUserRef: null,
    status: SubscriptionStatus.CANCELED,
    planId: SubscriptionPlan.PLUS,
    billingInterval: BillingInterval.MONTHLY,
    currentPeriodStart: null,
    currentPeriodEnd: now,
    cancelAtPeriodEnd: false,
    cancelAt: null,
    canceledAt: now,
    endedAt: now,
    cancellationReason: null,
    cancellationFeedback: null,
    cancellationComment: null,
    cancellationTrigger: CancellationTrigger.PROTECTIVE_REFUND,
    cancellationSource: CancellationSource.ADMIN,
    cancellationAlertedAt: now,
    paymentFailedAt: null,
    gracePeriodEndsAt: null,
    trialStart: null,
    trialEnd: null,
    productId: "subscription_plus",
    interval: "month",
    provider: PaymentProvider.WHOP,
    providerSubscriptionId: "mem_fixture_prot",
    providerPriceId: null,
    providerProductId: null,
    catalogProductId: null,
    createdAt: new Date("2026-12-13T10:00:00.000Z"),
    updatedAt: now,
  };
  const adminAlert = composeCancellationAlert(
    base,
    [
      { currency: "EUR", gross: "10.00", refunded: "0.00", net: "10.00" },
      { currency: "USD", gross: "20.00", refunded: "20.00", net: "0.00" },
    ],
    now,
    null,
    {
      caseId,
      trigger: "manual",
      actorUserId: "00000000-0000-4000-8000-000000000010",
      createdAt: now,
    },
  );
  expect(adminAlert.subject).toContain("[unbottled protective refund]");
  expect(adminAlert.body).toContain("No follow-up needed.");
  expect(adminAlert.body).toContain("Reported via: Admin");
  expect(adminAlert.body).not.toContain(caseId);

  const autoAlert = composeCancellationAlert(
    { ...base, cancellationSource: CancellationSource.SYSTEM },
    [{ currency: "USD", gross: "20.00", refunded: "20.00", net: "0.00" }],
    now,
    null,
    {
      caseId,
      trigger: "blocked_card",
      actorUserId: null,
      createdAt: now,
    },
  );
  expect(autoAlert.subject).toContain("protective refund");
  expect(autoAlert.body).toContain("Reported via: System");
});

it("keeps a dispute or protective-refund trigger when the provider's cancel webhook comes later", () => {
  expect(
    mergeTrigger(
      CancellationTrigger.ISSUER_ALERT_REFUND,
      CancellationTrigger.CUSTOMER_REQUEST,
    ),
  ).toBe(CancellationTrigger.ISSUER_ALERT_REFUND);
  expect(
    mergeTrigger(
      CancellationTrigger.PROTECTIVE_REFUND,
      CancellationTrigger.CUSTOMER_REQUEST,
    ),
  ).toBe(CancellationTrigger.PROTECTIVE_REFUND);
  expect(
    mergeTrigger(
      CancellationTrigger.CUSTOMER_REQUEST,
      CancellationTrigger.ISSUER_ALERT_REFUND,
    ),
  ).toBe(CancellationTrigger.ISSUER_ALERT_REFUND);
  expect(
    mergeTrigger(
      CancellationTrigger.CUSTOMER_REQUEST,
      CancellationTrigger.PROTECTIVE_REFUND,
    ),
  ).toBe(CancellationTrigger.PROTECTIVE_REFUND);
  expect(mergeTrigger(CancellationTrigger.PAYMENT_DISPUTED, null)).toBe(
    CancellationTrigger.PAYMENT_DISPUTED,
  );
});

it("keeps refund cancellations separate from renewal and customer cancellation mail", async () => {
  const mail = stubMail();
  await withSubscriber(
    PaymentProvider.WHOP,
    async ({ id, userId, providerId }) => {
      const caseId = crypto.randomUUID();
      try {
        const [refundedTx] = await db
          .insert(paymentTransactions)
          .values({
            userId,
            amount: "20.00",
            currency: "USD",
            status: PaymentStatus.REFUNDED,
            provider: PaymentProvider.WHOP,
          })
          .returning({ id: paymentTransactions.id });
        const [partialTx] = await db
          .insert(paymentTransactions)
          .values({
            userId,
            amount: "15.00",
            currency: "EUR",
            status: PaymentStatus.SUCCEEDED,
            provider: PaymentProvider.WHOP,
          })
          .returning({ id: paymentTransactions.id });
        if (!refundedTx || !partialTx) {
          throw new Error("missing fixture transactions");
        }
        await db.insert(paymentRefunds).values([
          {
            userId,
            transactionId: refundedTx.id,
            providerRefundId: `rf_full_${crypto.randomUUID()}`,
            amount: "20.00",
            currency: "USD",
            status: RefundStatus.SUCCEEDED,
            metadata: { source: "protective" },
          },
          {
            userId,
            transactionId: partialTx.id,
            providerRefundId: `rf_part_${crypto.randomUUID()}`,
            amount: "5.00",
            currency: "EUR",
            status: RefundStatus.SUCCEEDED,
          },
        ]);

        expect(await revenueToDate(userId)).toEqual([
          { currency: "EUR", gross: "15.00", refunded: "5.00", net: "10.00" },
          { currency: "USD", gross: "20.00", refunded: "20.00", net: "0.00" },
        ]);

        await db.insert(protectiveRefundCases).values({
          id: caseId,
          userId,
          actorUserId: null,
          scope: "user",
          trigger: "manual",
        });
        await db.insert(protectiveRefundMemberships).values({
          caseId,
          userId,
          provider: PaymentProvider.WHOP,
          providerSubscriptionId: providerId,
          localSubscriptionId: id,
          membershipKey: `${PaymentProvider.WHOP}:${providerId}`,
        });

        // The provider cancel webhook arrives without a reason. Keep the
        // protective cause without sending another notice for the same refund.
        await SubscriptionRepository.handleProviderSubscriptionState(
          {
            id: providerId,
            status: "canceled",
            cancel_at_period_end: false,
            current_period_start: Math.floor(Date.now() / 1000) - 86_400,
            current_period_end: Math.floor(Date.now() / 1000),
          },
          logger,
          "en-US",
        );
        expect(await drainBackgroundWork(10_000)).toBe(true);

        const row = await rowOf(id);
        expect(row.cancellationTrigger).toBe(
          CancellationTrigger.PROTECTIVE_REFUND,
        );
        expect(row.cancellationSource).toBe(CancellationSource.ADMIN);
        // The confirmed refund owns its ops and customer notices.
        expect(mail).not.toHaveBeenCalled();
      } finally {
        await db
          .delete(protectiveRefundMemberships)
          .where(eq(protectiveRefundMemberships.caseId, caseId));
        await db
          .delete(protectiveRefundCases)
          .where(eq(protectiveRefundCases.id, caseId));
        await db
          .delete(paymentRefunds)
          .where(eq(paymentRefunds.userId, userId));
        await db
          .delete(paymentTransactions)
          .where(eq(paymentTransactions.userId, userId));
      }
    },
  );
}, 120_000);

describe("churn enrichment: what this user experienced", () => {
  const MODEL = ChatModelId.KIMI_K3_1_PRO_UNCENSORED;
  const PRIVATE_PROMPT = "my secret prompt about the divorce lawyer";
  const PRIVATE_ANSWER = "private answer text that must never be mailed";

  it("adds pain points from errors, failed media, failed tools and credits, and never reads chat content", async () => {
    const mail = stubMail();
    vi.spyOn(cancellationAlertConfig, "mailEnabled").mockReturnValue(true);
    vi.spyOn(WhopProvider.prototype, "cancelSubscription").mockResolvedValue(
      success(),
    );
    await withSubscriber(PaymentProvider.WHOP, async ({ userId }) => {
      const fingerprint = `churn-enrich-${crypto.randomUUID()}`;
      const fixedFingerprint = `${fingerprint}-fixed`;
      let walletId: string | null = null;
      let threadId: string | null = null;
      let companyId: string | undefined;
      try {
        await db
          .update(creditWallets)
          .set({ balance: 0, freeCreditsRemaining: 0 })
          .where(eq(creditWallets.userId, userId));
        const [wallet] = await db
          .select({ id: creditWallets.id })
          .from(creditWallets)
          .where(eq(creditWallets.userId, userId))
          .limit(1);
        walletId = wallet?.id ?? null;
        if (!walletId) {
          throw new Error("wallet missing");
        }
        await db.insert(creditTransactions).values([
          {
            walletId,
            amount: -4,
            balanceAfter: 0,
            type: CreditTransactionType.USAGE,
            feature: MODEL,
            modelId: MODEL,
          },
          {
            walletId,
            amount: -2,
            balanceAfter: 0,
            type: CreditTransactionType.USAGE,
            feature: "generate_image",
          },
          {
            walletId,
            amount: -1,
            balanceAfter: 0,
            type: CreditTransactionType.USAGE,
            modelId: MODEL,
            messageId: crypto.randomUUID(),
            metadata: {
              cost: 1,
              channel: CreditUsageChannel.INCOGNITO,
              threadId: crypto.randomUUID(),
            },
          },
        ]);
        const [thread] = await db
          .insert(chatThreads)
          .values({
            userId,
            title: PRIVATE_PROMPT,
            rootFolderId: DefaultFolderId.PRIVATE,
          })
          .returning({ id: chatThreads.id });
        threadId = thread?.id ?? null;
        if (!threadId) {
          throw new Error("thread missing");
        }
        const promptId = crypto.randomUUID();
        const firstAnswer = new Date();
        await db.insert(chatMessages).values([
          {
            id: promptId,
            threadId,
            role: ChatMessageRole.USER,
            content: PRIVATE_PROMPT,
            authorId: userId,
          },
          {
            threadId,
            role: ChatMessageRole.ASSISTANT,
            isAI: true,
            parentId: promptId,
            createdAt: firstAnswer,
            model: MODEL,
            content: PRIVATE_ANSWER,
            metadata: { finishReason: "content-filter" },
          },
          {
            threadId,
            role: ChatMessageRole.ASSISTANT,
            isAI: true,
            parentId: promptId,
            createdAt: new Date(firstAnswer.getTime() + 1),
            model: ChatModelId.GEMINI_4_CARBON,
            content: PRIVATE_ANSWER,
          },
          {
            threadId,
            role: ChatMessageRole.ERROR,
            errorType: "TIMEOUT_ERROR",
            content: PRIVATE_ANSWER,
          },
          {
            threadId,
            role: ChatMessageRole.ERROR,
            errorType: "TIMEOUT_ERROR",
            content: PRIVATE_ANSWER,
          },
        ]);
        await db.insert(studioGenerations).values([
          {
            userId,
            kind: "video",
            model: "m",
            title: PRIVATE_PROMPT,
            status: "failed",
          },
          {
            userId,
            kind: "video",
            model: "m",
            title: PRIVATE_PROMPT,
            status: "failed",
          },
          {
            userId,
            kind: "image",
            model: "m",
            title: PRIVATE_PROMPT,
            status: "completed",
          },
        ]);
        await db.insert(errorLogs).values([
          {
            message: `Provider timeout for ${MODEL}`,
            fingerprint,
            resolved: false,
          },
          {
            message: "Video route returned 500",
            fingerprint: fixedFingerprint,
            resolved: true,
          },
        ]);
        const today = new Date(new Date().toISOString().slice(0, 10));
        await db.insert(errorLogDaily).values([
          { fingerprint, day: today, occurrences: 3, userIds: [userId] },
          {
            fingerprint: fixedFingerprint,
            day: today,
            occurrences: 1,
            userIds: [userId],
          },
        ]);
        const company = await createProjectsCompany({
          ownerUserId: userId,
          name: "Churn mail test",
        });
        if (!company) {
          return expect.fail("Expected a disposable Projects company");
        }
        ({ companyId } = company);
        const projectId = crypto.randomUUID();
        const taskId = crypto.randomUUID();
        await db
          .insert(projects)
          .values({ id: projectId, companyId, name: "Churn mail tests" });
        await db.insert(projectTasks).values({
          id: taskId,
          companyId,
          projectId,
          title: "Test fix task",
          status: ProjectTaskStatus.DONE,
        });
        await db.insert(contacts).values({
          name: "Churner",
          email: "churner@example.test",
          subject: ContactSubject.BUG_REPORT,
          feedbackTaskIds: [taskId],
          message: PRIVATE_PROMPT,
          status: ContactStatus.IN_PROGRESS,
          userId,
        });

        const result = await SubscriptionRepository.cancelSubscription(
          { cancelAtPeriodEnd: true },
          userId,
          logger,
          "en-US",
        );
        expect(await drainBackgroundWork(10_000)).toBe(true);
        expect(result.success).toBe(true);
        await reportAnswers();

        const text =
          mail.mock.calls.find(([sent]) =>
            sent.subject.startsWith("[unbottled churn]"),
          )?.[0].text ?? "";
        expect(text).toContain("What went wrong");
        expect(text).toContain("Failed media generations: 2");
        expect(text).toContain("Answers that failed: 2");
        expect(text).toContain("Answers cut short: 1");
        expect(text).toContain("Model changes within chats: 1");
        expect(text).toContain("Additional answers to the same prompt: 1");
        expect(text).toContain(`/tools/projects-task?arg.taskId=${taskId}`);
        expect(text).toContain("Marked resolved");
        expect(text).toContain("Paid after refunds:");
        expect(text).not.toContain("Video route returned 500");
        expect(text).not.toContain(userId);
        // Metadata only: no prompt, title, answer or ticket text.
        expect(text).not.toContain(PRIVATE_PROMPT);
        expect(text).not.toContain(PRIVATE_ANSWER);
        expect(text).not.toContain("churner@example.test");
        expect(text).not.toMatch(/\b\d{1,3}(?:\.\d{1,3}){3}\b/);
      } finally {
        if (companyId) {
          await deleteProjectsCompany(companyId);
        }
        await db
          .delete(errorLogs)
          .where(
            inArray(errorLogs.fingerprint, [fingerprint, fixedFingerprint]),
          );
        await db.delete(contacts).where(eq(contacts.userId, userId));
        await db
          .delete(studioGenerations)
          .where(eq(studioGenerations.userId, userId));
        if (threadId) {
          await db.delete(chatThreads).where(eq(chatThreads.id, threadId));
        }
        if (walletId) {
          await db
            .delete(creditTransactions)
            .where(eq(creditTransactions.walletId, walletId));
        }
      }
    });
  }, 30_000);

  it("still sends the base alert when the enrichment query fails", async () => {
    const mail = stubMail();
    vi.spyOn(cancellationAlertConfig, "mailEnabled").mockReturnValue(true);
    vi.spyOn(WhopProvider.prototype, "cancelSubscription").mockResolvedValue(
      success(),
    );
    const errorSpy = vi.spyOn(logger, "error");
    await withSubscriber(PaymentProvider.WHOP, async ({ userId }) => {
      const executeSpy = vi
        .spyOn(db, "execute")
        .mockRejectedValue(new Error("boom"));
      const result = await SubscriptionRepository.cancelSubscription(
        { cancelAtPeriodEnd: true },
        userId,
        logger,
        "en-US",
      );
      expect(await drainBackgroundWork(10_000)).toBe(true);
      expect(result.success).toBe(true);
      await reportAnswers();
      executeSpy.mockRestore();
      const alerts = mail.mock.calls.filter(([sent]) =>
        sent.subject.startsWith("[unbottled churn]"),
      );
      expect(alerts).toHaveLength(CANCELLATION_ALERT_RECIPIENTS.length);
      const text = alerts[0]?.[0].text ?? "";
      expect(text).toContain("Paid after refunds:");
      expect(text).toContain("Some activity records were unavailable.");
      expect(text).not.toContain("Turn errors:");
      expect(errorSpy).toHaveBeenCalledWith(
        "Churn enrichment section failed",
        expect.objectContaining({ section: "chat" }),
      );
    });
  });
});
