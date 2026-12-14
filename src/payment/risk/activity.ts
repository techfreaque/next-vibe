import "server-only";

import { and, eq, gte, inArray, lte, or } from "drizzle-orm";
import { db } from "next-vibe/database";
import { z } from "zod";

import { paymentTransactions } from "../db";
import { PaymentProvider, PaymentStatus } from "../enum";
import { whopAttemptEvidenceSchema } from "../providers/whop/attempt-evidence";
import {
  ATTEMPT_REVIEW_WINDOW_MINUTES,
  CARD_IDENTITY_WINDOW_DAYS,
  type PaymentAttemptActivity,
  type PaymentAttemptObservation,
  summarizePaymentAttempts,
} from "./attempt-rules";
import { loadWhopCardholderNameCount } from "./card-identity/global-names";
import {
  type CardPaymentEvidence,
  isCardPaymentMethod,
  loadStripeEvidence,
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

/** Counts from the ledger and signed evidence, without returning card or profile identifiers. */
export async function loadPaymentAttemptActivity({
  userId,
  relatedUserIds = [],
  provider,
  observedAt,
  currentEvidence,
  currentPaymentId,
  earlyWindow,
}: {
  userId: string;
  relatedUserIds?: readonly string[];
  provider: typeof PaymentProvider.WHOP | typeof PaymentProvider.STRIPE;
  observedAt: Date;
  currentEvidence?: CardPaymentEvidence;
  currentPaymentId?: string;
  earlyWindow?: { signedUpAt: Date; currentPaidAt: Date };
}): Promise<
  PaymentAttemptActivity & {
    recentPaidCount: number;
    earlyAvsFailedPayments: number;
  }
> {
  const since = new Date(
    observedAt.getTime() - CARD_IDENTITY_WINDOW_DAYS * 86_400_000,
  );
  const recent = observedAt.getTime() - ATTEMPT_REVIEW_WINDOW_MINUTES * 60_000;
  const accountIds = [...new Set([userId, ...relatedUserIds])];
  const rows = await db
    .select({
      id: paymentTransactions.id,
      userId: paymentTransactions.userId,
      provider: paymentTransactions.provider,
      intent: paymentTransactions.providerPaymentIntentId,
      session: paymentTransactions.providerSessionId,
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
  const [whopEvidence, stripeEvidence] = await Promise.all([
    loadWhopEvidence(whopIntents, { includeAllEvents: true }),
    Promise.all(
      stripeIntents.map(
        async (id) =>
          [id, await loadStripeEvidence(id, { includeUnpaid: true })] as const,
      ),
    ).then((entries) => new Map(entries)),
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
  const attempts = rows.map((row) => {
    const parsed = attemptMetadataSchema.safeParse(row.metadata);
    return { row, metadata: parsed.success ? parsed.data : undefined };
  });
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
    const dedupKey = `${row.userId ?? ""}:${row.provider}:${key}`;
    const isSubjectProvider =
      row.userId === userId && row.provider === provider;
    const relatedAccount = !isSubjectProvider;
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
    if (whop) {
      const obs: PaymentAttemptObservation = {
        cardIdentity: whop.cardFingerprint ?? source?.cardIdentity,
        cardholderName: source?.cardholderName,
        cardholderTokens: whop.cardholderTokens?.length
          ? whop.cardholderTokens
          : source?.cardholderTokens,
        providerAccount: whop.providerAccount ?? source?.providerAccount,
        cardholderKey: whop.cardholderKey ?? source?.cardholderKey,
        attemptedAt: paymentEvidenceDate(whop.attemptedAt) ?? row.createdAt,
        failureCode: row.failureCode,
        failed: (!isOpenStatus && !isPaidStatus) || Boolean(row.failureCode),
        open: isOpenStatus && !row.failureCode,
        relatedAccount,
      };
      if (obs.open) {
        openAttempts.set(dedupKey, obs);
      } else {
        failures.set(dedupKey, obs);
      }
    } else if (
      (row.status === PaymentStatus.FAILED || row.failureCode) &&
      (!row.session ||
        !recordedFailureSessions.has(`${row.userId ?? ""}:${row.session}`))
    ) {
      // Older checkout rows kept the latest decline on the same row as a
      // later paid retry. Count it only until the provider attempt is recorded.
      failures.set(dedupKey, {
        attemptedAt: row.updatedAt,
        cardIdentity: source?.cardIdentity ?? null,
        providerAccount: source?.providerAccount ?? null,
        cardholderName: source?.cardholderName,
        cardholderTokens: source?.cardholderTokens,
        cardholderKey: source?.cardholderKey ?? null,
        failureCode: row.failureCode,
        failed: true,
        relatedAccount,
      });
    } else if (isOpenStatus && source) {
      openAttempts.set(dedupKey, {
        attemptedAt: paymentEvidenceDate(source.paidAt) ?? row.updatedAt,
        cardIdentity: source.cardIdentity,
        providerAccount: source.providerAccount,
        cardholderName: source.cardholderName,
        cardholderTokens: source.cardholderTokens,
        cardholderKey: source.cardholderKey,
        failureCode: null,
        failed: false,
        open: true,
        relatedAccount,
      });
    }
    if (isPaidStatus) {
      if (source && (!source.method || isCardPaymentMethod(source.method))) {
        const attemptedAt = paymentEvidenceDate(source.paidAt) ?? row.updatedAt;
        if (
          isSubjectProvider &&
          earlyWindow &&
          currentEvidence?.cardIdentity &&
          source.cardIdentity === currentEvidence.cardIdentity &&
          (source.avsAddressFailed || source.avsZipFailed) &&
          attemptedAt >= earlyWindow.signedUpAt &&
          attemptedAt.getTime() <= earlyEnd
        ) {
          sameCardAvsFailures.add(key);
        }
        const paidObs: PaymentAttemptObservation = {
          cardIdentity: source.cardIdentity,
          providerAccount: source.providerAccount,
          cardholderName: source.cardholderName,
          cardholderKey: source.cardholderKey,
          cardholderTokens: source.cardholderTokens,
          attemptedAt,
          failureCode: null,
          failed: false,
          relatedAccount,
        };
        paid.set(dedupKey, paidObs);
        if (isSubjectProvider) {
          subjectPaid.set(dedupKey, paidObs);
        }
      }
    }
  }
  if (!currentPaymentId && currentEvidence) {
    const currentObs: PaymentAttemptObservation = {
      cardIdentity: currentEvidence.cardIdentity,
      providerAccount: currentEvidence.providerAccount,
      cardholderName: currentEvidence.cardholderName,
      cardholderKey: currentEvidence.cardholderKey,
      cardholderTokens: currentEvidence.cardholderTokens,
      attemptedAt: paymentEvidenceDate(currentEvidence.paidAt) ?? observedAt,
      failureCode: null,
      failed: false,
    };
    paid.set("current", currentObs);
    subjectPaid.set("current", currentObs);
  }
  return {
    ...(provider === PaymentProvider.WHOP && {
      globalCardholderNames: await loadWhopCardholderNameCount(
        currentEvidence,
        observedAt,
      ),
    }),
    ...summarizePaymentAttempts(
      [...failures.values(), ...openAttempts.values(), ...paid.values()],
      observedAt,
    ),
    earlyAvsFailedPayments: sameCardAvsFailures.size,
    recentPaidCount: [...subjectPaid.values()].filter(
      ({ attemptedAt }) =>
        attemptedAt.getTime() >= recent && attemptedAt <= observedAt,
    ).length,
  };
}
