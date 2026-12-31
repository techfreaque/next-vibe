import "server-only";

import { and, eq, gte, inArray, lte, or, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import { z } from "zod";

import { HIGH_RISK_PRE_PAYMENT_FAILURE_CODE } from "../checkout/risk-hold";
import { paymentTransactions } from "../db";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "../enum";
import { decimalToMinor } from "../money";
import { whopAttemptEvidenceSchema } from "../providers/whop/attempt-evidence";
import {
  type PaymentAttemptAmount,
  paymentAttemptAmountSchema,
} from "./attempt-activity";
import {
  ATTEMPT_REVIEW_WINDOW_MINUTES,
  CARD_IDENTITY_WINDOW_DAYS,
  detectPurchaseCluster,
  findLowerAmountAfterInsufficientFunds,
  findRecoveredCardDeclines,
  type PaymentAttemptActivity,
  type PaymentAttemptObservation,
  PURCHASE_CLUSTER_MIN_EUR_MINOR,
  summarizePaymentAttempts,
} from "./attempt-rules";
import { loadWhopCardUse } from "./card-identity/global-names";
import {
  type CardPaymentEvidence,
  isCardPaymentMethod,
  loadStripeEvidence,
  loadWhopDeclineEvidence,
  loadWhopEvidence,
  paymentEvidenceDate,
} from "./provider-evidence";
import { EARLY_PURCHASE_WINDOW_MINUTES } from "./rules";

const attemptMetadataSchema = z.object({
  whopAttempt: whopAttemptEvidenceSchema,
  checkoutSessionId: z.string().optional(),
});

const activityStatuses = [
  PaymentStatus.PENDING,
  PaymentStatus.PROCESSING,
  PaymentStatus.FAILED,
  PaymentStatus.SUCCEEDED,
  PaymentStatus.REFUNDED,
];

const cardProviders = [PaymentProvider.WHOP, PaymentProvider.STRIPE];

export function attemptActivityDate(
  metadata: (typeof paymentTransactions.$inferSelect)["metadata"],
): Date | null {
  const parsed = attemptMetadataSchema.safeParse(metadata);
  return parsed.success
    ? paymentEvidenceDate(parsed.data.whopAttempt.attemptedAt)
    : null;
}

interface CardholderAttempt {
  attemptedAt: Date;
  name: string | null | undefined;
  last4: string | null | undefined;
  country: string | null | undefined;
  status: "failed" | "open" | "paid" | "refunded";
}

/** Counts from the ledger and signed evidence, without returning card or profile identifiers. */
export async function loadPaymentAttemptActivity({
  userId,
  relatedUserIds = [],
  deviceUserIds = [],
  provider,
  observedAt,
  currentEvidence,
  currentPaymentId,
  authorizedPaymentId,
  authorizationPrice,
  checkoutPrice,
  currentPaidPrice,
  earlyWindow,
  includeCardholderAttempts,
}: {
  userId: string;
  relatedUserIds?: readonly string[];
  deviceUserIds?: readonly string[];
  provider: typeof PaymentProvider.WHOP | typeof PaymentProvider.STRIPE;
  observedAt: Date;
  currentEvidence?: CardPaymentEvidence;
  currentPaymentId?: string;
  authorizedPaymentId?: string;
  authorizationPrice?: PaymentAttemptAmount;
  checkoutPrice?: PaymentAttemptAmount;
  currentPaidPrice?: PaymentAttemptAmount;
  earlyWindow?: { signedUpAt: Date; currentPaidAt: Date };
  includeCardholderAttempts?: boolean;
}): Promise<
  PaymentAttemptActivity & {
    recentPaidCount: number;
    earlyAvsFailedPayments: number;
    recoveredAttemptIds: string[];
    cardholderAttempts?: CardholderAttempt[];
  }
> {
  const since = new Date(
    observedAt.getTime() - CARD_IDENTITY_WINDOW_DAYS * 86_400_000,
  );
  const recent = observedAt.getTime() - ATTEMPT_REVIEW_WINDOW_MINUTES * 60_000;
  const deviceUsers = new Set(deviceUserIds);
  const accountIds = [...new Set([userId, ...relatedUserIds, ...deviceUsers])];
  const accountNames = new Map(
    (
      await db
        .select({ id: users.id, name: users.privateName })
        .from(users)
        .where(inArray(users.id, accountIds))
    ).map(({ id, name }) => [id, name]),
  );
  const rows = await db
    .select({
      id: paymentTransactions.id,
      userId: paymentTransactions.userId,
      provider: paymentTransactions.provider,
      intent: paymentTransactions.providerPaymentIntentId,
      session: paymentTransactions.providerSessionId,
      mode: paymentTransactions.mode,
      amount: paymentTransactions.amount,
      currency: paymentTransactions.currency,
      status: paymentTransactions.status,
      createdAt: paymentTransactions.createdAt,
      updatedAt: paymentTransactions.updatedAt,
      metadata: paymentTransactions.metadata,
      failureCode: paymentTransactions.failureCode,
    })
    .from(paymentTransactions)
    .where(
      and(
        inArray(paymentTransactions.userId, accountIds),
        inArray(paymentTransactions.provider, cardProviders),
        inArray(paymentTransactions.status, activityStatuses),
        sql`${paymentTransactions.failureCode} is distinct from ${HIGH_RISK_PRE_PAYMENT_FAILURE_CODE}`,
        or(
          currentPaymentId
            ? eq(paymentTransactions.id, currentPaymentId)
            : undefined,
          and(
            lte(paymentTransactions.createdAt, observedAt),
            or(
              gte(paymentTransactions.createdAt, since),
              gte(paymentTransactions.updatedAt, since),
            ),
          ),
        ),
      ),
    );
  const whopIntents = [
    ...new Set(
      rows.flatMap((row) =>
        row.intent && row.provider === PaymentProvider.WHOP ? [row.intent] : [],
      ),
    ),
  ];
  const stripeIntents = [
    ...new Set(
      rows.flatMap((row) =>
        row.intent && row.provider === PaymentProvider.STRIPE
          ? [row.intent]
          : [],
      ),
    ),
  ];
  const attempts = rows.map((row) => {
    const parsed = attemptMetadataSchema.safeParse(row.metadata);
    return { row, metadata: parsed.success ? parsed.data : undefined };
  });
  const whopFailures = new Map(
    attempts.flatMap(({ row, metadata }) =>
      row.provider === PaymentProvider.WHOP &&
      row.intent &&
      (row.status === PaymentStatus.FAILED || row.failureCode)
        ? [
            [
              row.intent,
              paymentEvidenceDate(metadata?.whopAttempt.attemptedAt) ??
                row.updatedAt,
            ] as const,
          ]
        : [],
    ),
  );
  const [whopEvidence, stripeEvidence, declineEvidence] = await Promise.all([
    loadWhopEvidence(whopIntents, { includeAllEvents: true }),
    Promise.all(
      stripeIntents.map(
        async (id) =>
          [id, await loadStripeEvidence(id, { includeUnpaid: true })] as const,
      ),
    ).then((entries) => new Map(entries)),
    loadWhopDeclineEvidence(whopFailures),
  ]);
  const sameCardAvsFailures = new Set<string>();
  const earlyEnd = earlyWindow
    ? Math.min(
        earlyWindow.signedUpAt.getTime() +
          EARLY_PURCHASE_WINDOW_MINUTES * 60_000,
        earlyWindow.currentPaidAt.getTime(),
      )
    : 0;
  const failures = new Map<string, PaymentAttemptObservation>();
  const openAttempts = new Map<string, PaymentAttemptObservation>();
  const paid = new Map<string, PaymentAttemptObservation>();
  const subjectPaid = new Map<string, PaymentAttemptObservation>();
  let currentAuthorization: PaymentAttemptObservation | undefined;
  let currentPaid: PaymentAttemptObservation | undefined;
  const failureIds = new Map<PaymentAttemptObservation, string>();
  const cardholderAttempts = new Map<string, CardholderAttempt>();
  const recordCardholderAttempt = (
    key: string,
    observation: PaymentAttemptObservation,
    evidence: CardPaymentEvidence | undefined,
    refunded = false,
  ): void => {
    if (
      !includeCardholderAttempts ||
      observation.attemptedAt < since ||
      observation.attemptedAt > observedAt ||
      !(
        observation.cardholderName ||
        evidence?.last4 ||
        observation.cardholderTokens?.length ||
        observation.cardIdentity ||
        observation.providerAccount
      )
    ) {
      return;
    }
    const status = observation.failed
      ? "failed"
      : observation.open
        ? "open"
        : refunded
          ? "refunded"
          : "paid";
    cardholderAttempts.set(`${key}:${status}`, {
      attemptedAt: observation.attemptedAt,
      name: observation.cardholderName,
      last4: evidence?.last4,
      country: evidence?.cardCountry ?? evidence?.country,
      status,
    });
  };
  const recordedFailureSessions = new Set(
    attempts.flatMap(({ row, metadata }) =>
      metadata?.checkoutSessionId
        ? [`${row.userId ?? ""}:${metadata.checkoutSessionId}`]
        : [],
    ),
  );
  for (const { row, metadata } of attempts) {
    const whop = metadata?.whopAttempt;
    const key = row.intent ?? row.id;
    const accountName = accountNames.get(row.userId ?? "");
    const dedupKey = `${row.userId ?? ""}:${row.provider}:${key}`;
    const isSubjectProvider =
      row.userId === userId && row.provider === provider;
    const relatedAccount = !isSubjectProvider;
    const sameDevice =
      row.provider === provider && !!row.userId && deviceUsers.has(row.userId);
    const isPaidStatus =
      row.status === PaymentStatus.SUCCEEDED ||
      row.status === PaymentStatus.REFUNDED;
    const isOpenStatus =
      row.status === PaymentStatus.PENDING ||
      row.status === PaymentStatus.PROCESSING;
    const source =
      row.id === currentPaymentId && currentEvidence
        ? currentEvidence
        : row.provider === PaymentProvider.WHOP
          ? whopEvidence.get(key)
          : stripeEvidence.get(key);
    const failureSource =
      row.provider === PaymentProvider.WHOP
        ? (declineEvidence.get(key) ??
          (row.status === PaymentStatus.FAILED && !source?.paidAt
            ? source
            : undefined))
        : isPaidStatus
          ? undefined
          : source;
    const whopSource =
      isOpenStatus && !row.failureCode ? source : failureSource;
    const subscriptionPaymentId =
      row.id === currentPaymentId
        ? (authorizedPaymentId ?? row.intent)
        : row.intent;
    const ledgerPrice = paymentAttemptAmountSchema.safeParse({
      amountMinor: decimalToMinor(row.amount),
      currency: row.currency.toUpperCase(),
    }).data;
    const highValueSubscription =
      row.userId &&
      subscriptionPaymentId &&
      row.provider === PaymentProvider.WHOP &&
      row.mode === CheckoutMode.SUBSCRIPTION &&
      row.currency.toUpperCase() === "EUR" &&
      (decimalToMinor(row.amount) ?? 0) >= PURCHASE_CLUSTER_MIN_EUR_MINOR
        ? { id: subscriptionPaymentId, userId: row.userId }
        : undefined;

    if (whop) {
      const obs: PaymentAttemptObservation = {
        price:
          whop.price ??
          (!isPaidStatus && !isOpenStatus ? ledgerPrice : undefined),
        // Creation snapshots recover names, but do not prove which card was declined.
        cardIdentity:
          whop.cardNumberKey ??
          (isOpenStatus && !row.failureCode
            ? whopSource?.attemptCardIdentity
            : undefined),
        cardDisplayKey: whop.cardDisplayKey,
        whopRiskScore: whop.riskScore ?? whopSource?.riskScore,
        cardholderName:
          whop.cardholderKey &&
          whopSource?.cardholderKey &&
          whop.cardholderKey !== whopSource.cardholderKey
            ? undefined
            : whopSource?.cardholderName,
        cardholderTokens: whop.cardholderTokens?.length
          ? whop.cardholderTokens
          : whopSource?.cardholderTokens,
        highValueSubscription: highValueSubscription && {
          ...highValueSubscription,
          checkoutIp: whopSource?.checkoutIp,
        },
        providerAccount: whop.providerAccount ?? whopSource?.providerAccount,
        cardholderKey: whop.cardholderKey ?? whopSource?.cardholderKey,
        accountName,
        attemptedAt: paymentEvidenceDate(whop.attemptedAt) ?? row.createdAt,
        failureCode: row.failureCode,
        failed: (!isOpenStatus && !isPaidStatus) || Boolean(row.failureCode),
        open: isOpenStatus && !row.failureCode,
        relatedAccount,
        sameDevice,
      };
      if (obs.failed || obs.open) {
        recordCardholderAttempt(dedupKey, obs, whopSource);
      }
      if (obs.open) {
        openAttempts.set(dedupKey, obs);
      } else if (obs.failed) {
        failures.set(dedupKey, obs);
        failureIds.set(obs, row.id);
      }
    } else if (
      (row.status === PaymentStatus.FAILED || row.failureCode) &&
      (!row.session ||
        !recordedFailureSessions.has(`${row.userId ?? ""}:${row.session}`))
    ) {
      // Older checkout rows kept the latest decline on the same row as a
      // later paid retry. Count it only until the provider attempt is recorded.
      const obs: PaymentAttemptObservation = {
        highValueSubscription: highValueSubscription && {
          ...highValueSubscription,
          checkoutIp: failureSource?.checkoutIp,
        },
        attemptedAt: row.updatedAt,
        cardIdentity:
          row.provider === PaymentProvider.STRIPE
            ? failureSource?.attemptCardIdentity
            : null,
        providerAccount: failureSource?.providerAccount ?? null,
        whopRiskScore: failureSource?.riskScore,
        cardholderName: failureSource?.cardholderName,
        cardholderTokens: failureSource?.cardholderTokens,
        cardholderKey: failureSource?.cardholderKey ?? null,
        accountName,
        failureCode: row.failureCode,
        failed: true,
        relatedAccount,
        sameDevice,
      };
      failures.set(dedupKey, obs);
      failureIds.set(obs, row.id);
      recordCardholderAttempt(dedupKey, obs, failureSource);
    } else if (isOpenStatus && source) {
      const obs: PaymentAttemptObservation = {
        attemptedAt: paymentEvidenceDate(source.paidAt) ?? row.updatedAt,
        cardIdentity: source.attemptCardIdentity,
        cardDisplayKey: source.cardDisplayKey,
        providerAccount: source.providerAccount,
        whopRiskScore: source.riskScore,
        cardholderName: source.cardholderName,
        cardholderTokens: source.cardholderTokens,
        cardholderKey: source.cardholderKey,
        accountName,
        failureCode: null,
        failed: false,
        open: true,
        relatedAccount,
        sameDevice,
      };
      openAttempts.set(dedupKey, obs);
      recordCardholderAttempt(dedupKey, obs, source);
    }
    const isCurrentAuthorization =
      row.id === currentPaymentId && isOpenStatus && currentEvidence?.paidAt;
    if (isPaidStatus || isCurrentAuthorization) {
      if (source && (!source.method || isCardPaymentMethod(source.method))) {
        const attemptedAt = paymentEvidenceDate(source.paidAt) ?? row.updatedAt;
        if (
          isSubjectProvider &&
          earlyWindow &&
          currentEvidence?.attemptCardIdentity &&
          source.attemptCardIdentity === currentEvidence.attemptCardIdentity &&
          source.avsZipFailed &&
          attemptedAt >= earlyWindow.signedUpAt &&
          attemptedAt.getTime() <= earlyEnd
        ) {
          sameCardAvsFailures.add(key);
        }
        const paidObs: PaymentAttemptObservation = {
          highValueSubscription: highValueSubscription && {
            ...highValueSubscription,
            checkoutIp: source.checkoutIp,
          },
          price: isCurrentAuthorization
            ? (authorizationPrice ?? ledgerPrice)
            : ledgerPrice,
          cardIdentity: source.attemptCardIdentity,
          cardDisplayKey: source.cardDisplayKey,
          providerAccount: source.providerAccount,
          whopRiskScore: source.riskScore,
          cardholderName: source.cardholderName,
          cardholderKey: source.cardholderKey,
          cardholderTokens: source.cardholderTokens,
          accountName,
          attemptedAt,
          failureCode: null,
          failed: false,
          relatedAccount,
          sameDevice,
        };
        if (isCurrentAuthorization) {
          currentAuthorization = paidObs;
          continue;
        }
        paid.set(dedupKey, paidObs);
        recordCardholderAttempt(
          dedupKey,
          paidObs,
          source,
          row.status === PaymentStatus.REFUNDED,
        );
        if (row.id === currentPaymentId) {
          currentPaid = paidObs;
        }
        if (isSubjectProvider) {
          subjectPaid.set(dedupKey, paidObs);
        }
      }
    }
  }
  if (
    !currentPaid &&
    !currentPaymentId &&
    currentEvidence &&
    (!currentEvidence.method || isCardPaymentMethod(currentEvidence.method))
  ) {
    const currentObs: PaymentAttemptObservation = {
      cardIdentity: currentEvidence.attemptCardIdentity,
      cardDisplayKey: currentEvidence.cardDisplayKey,
      price: currentPaidPrice,
      providerAccount: currentEvidence.providerAccount,
      whopRiskScore: currentEvidence.riskScore,
      cardholderName: currentEvidence.cardholderName,
      cardholderKey: currentEvidence.cardholderKey,
      cardholderTokens: currentEvidence.cardholderTokens,
      accountName: accountNames.get(userId),
      attemptedAt: paymentEvidenceDate(currentEvidence.paidAt) ?? observedAt,
      failureCode: null,
      failed: false,
    };
    const duplicate = [...subjectPaid.entries()].find(
      ([, obs]) =>
        obs.attemptedAt.getTime() === currentObs.attemptedAt.getTime() &&
        obs.cardIdentity === currentObs.cardIdentity &&
        obs.cardDisplayKey === currentObs.cardDisplayKey &&
        obs.providerAccount === currentObs.providerAccount &&
        obs.cardholderKey === currentObs.cardholderKey,
    );
    if (!duplicate) {
      paid.set("current", currentObs);
      subjectPaid.set("current", currentObs);
      recordCardholderAttempt("current", currentObs, currentEvidence);
    }
    currentPaid = duplicate?.[1] ?? currentObs;
  }
  const clusterSubject = currentPaid ?? currentAuthorization;
  const purchaseCluster = detectPurchaseCluster(
    [
      ...failures.values(),
      ...paid.values(),
      ...(clusterSubject ? [clusterSubject] : []),
    ],
    clusterSubject,
    observedAt,
  );
  const recovered = findRecoveredCardDeclines(
    failures.values(),
    clusterSubject,
  );
  const lowerAfterInsufficientFunds = findLowerAmountAfterInsufficientFunds(
    failures.values(),
    clusterSubject?.price ?? checkoutPrice,
    clusterSubject?.attemptedAt ?? observedAt,
  );
  const cardUse =
    provider === PaymentProvider.WHOP
      ? await loadWhopCardUse(
          currentEvidence,
          accountNames.get(userId),
          observedAt,
        )
      : undefined;
  return {
    purchaseCluster,
    lowerAfterInsufficientFunds,
    recoveredAttemptIds: [...recovered].flatMap((attempt) => {
      const id = failureIds.get(attempt);
      return id ? [id] : [];
    }),
    ...(includeCardholderAttempts && {
      cardholderAttempts: [...cardholderAttempts.values()].toSorted(
        (left, right) =>
          left.attemptedAt.getTime() - right.attemptedAt.getTime(),
      ),
    }),
    ...(cardUse && {
      globalCardholderNames: cardUse.cardholderNames,
      cardBillingCountries: cardUse.billingCountries,
    }),
    ...summarizePaymentAttempts(
      [
        ...failures.values(),
        ...openAttempts.values(),
        ...paid.values(),
        ...(currentAuthorization ? [currentAuthorization] : []),
      ],
      observedAt,
      recovered,
    ),
    earlyAvsFailedPayments: sameCardAvsFailures.size,
    recentPaidCount: [...subjectPaid.values()].filter(
      ({ attemptedAt }) =>
        attemptedAt.getTime() >= recent && attemptedAt <= observedAt,
    ).length,
  };
}
