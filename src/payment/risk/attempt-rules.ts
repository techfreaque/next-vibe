import {
  ATTEMPT_REVIEW_WINDOW_MINUTES,
  CARD_IDENTITY_WINDOW_DAYS,
  CARD_TESTING_WINDOW_HOURS,
  type CheckoutIdentities,
  type PaymentAttemptActivity,
  type PaymentAttemptAmount,
  type PurchaseCluster,
  RAPID_CARD_MIN_CARDS,
} from "./attempt-activity";
import {
  areSamePersonNames,
  type CardholderNameEvidence,
  countDistinctCardholders,
  hasMultipleUnrelatedCardholderNames,
} from "./card-identity/names";
import type { AttemptBilling } from "./whop-attempts";

export {
  ATTEMPT_REVIEW_WINDOW_MINUTES,
  CARD_IDENTITY_WINDOW_DAYS,
  CARD_TESTING_WINDOW_HOURS,
  isCardTesting,
  type PaymentAttemptActivity,
  paymentAttemptActivitySchema,
} from "./attempt-activity";

const processorBlockCodes = new Set([
  "suspected_fraud",
  "high_risk",
  "card_velocity_exceeded",
  "merchant_blacklist",
]);
const hardFraudCodes = new Set([
  "fraudulent",
  "suspected_fraud",
  "high_risk",
  "lost",
  "lost_card",
  "stolen",
  "stolen_card",
  "pickup_card",
  "pickup",
  "fraud",
]);
const softDeclineCodes = new Set([
  "bank_declined",
  "generic",
  "generic_decline",
  "do_not_honor",
]);
const cardProblemCodes = new Set([
  "insufficient_funds",
  "expired",
  "expired_card",
  "invalid_account",
  "incorrect_cvc",
  "incorrect_number",
  "3ds",
  "3ds_required",
  "3ds_failed",
  "3ds_authentication_failed",
  "authentication_failed",
  "three_d_secure_failed",
  "authentication_required",
  "authentication_not_handled",
  "payment_intent_authentication_failure",
]);

/** The bank or the payment provider declined because it suspects fraud. */
export function isFraudDecline(code: string | null): boolean {
  return code !== null && hardFraudCodes.has(code.toLowerCase());
}

export function isProcessorBlock(code: string | null): boolean {
  return code !== null && processorBlockCodes.has(code.toLowerCase());
}

export const PURCHASE_CLUSTER_WINDOW_MS = 4 * 3_600_000;
export const PURCHASE_CLUSTER_MIN_EUR_MINOR = 7_500;

interface HighValueSubscriptionAttempt {
  id: string;
  userId: string;
  checkoutIp?: string | null;
}

export interface PaymentAttemptObservation {
  attemptedAt: Date;
  price?: PaymentAttemptAmount;
  highValueSubscription?: HighValueSubscriptionAttempt;
  cardIdentity: string | null | undefined;
  cardDisplayKey?: string | null;
  providerAccount: string | null | undefined;
  cardholderKey: string | null | undefined;
  cardholderTokens?: readonly string[];
  /** In-memory name evidence for comparison and internal mail. */
  cardholderName?: string | null;
  accountName?: string | null;
  failureCode: string | null;
  whopRiskScore?: number | null;
  failed: boolean;
  /** True for open/pending/processing attempts (not yet paid or declined). */
  open?: boolean;
  /** True when observed on a related account rather than the subject account itself. */
  relatedAccount?: boolean;
  sameDevice?: boolean;
}

function attemptNameEvidence(
  attempt: PaymentAttemptObservation,
): CardholderNameEvidence {
  return {
    rawName: attempt.cardholderName,
    tokens: attempt.cardholderTokens,
    key: attempt.cardholderKey,
    accountName: attempt.accountName,
  };
}

/** Only observed, named subscription attempts count. A broad account link
 * needs checkout or card evidence, or an issuer fraud decline on that peer. */
export function detectPurchaseCluster(
  attempts: Iterable<PaymentAttemptObservation>,
  current: PaymentAttemptObservation | undefined,
  observedAt: Date,
): PurchaseCluster | undefined {
  const subject = current?.highValueSubscription;
  if (!subject || !current || current.failed || current.open) {
    return undefined;
  }
  const end = observedAt.getTime();
  const start = end - PURCHASE_CLUSTER_WINDOW_MS;
  const recent = [...attempts].filter(
    (attempt) =>
      attempt.highValueSubscription &&
      !attempt.open &&
      attempt.attemptedAt.getTime() >= start &&
      attempt.attemptedAt.getTime() <= end,
  );
  const corroborated = new Set([subject.userId]);
  for (const attempt of recent) {
    const purchase = attempt.highValueSubscription;
    if (
      purchase &&
      ((subject.checkoutIp && purchase.checkoutIp === subject.checkoutIp) ||
        (current.cardIdentity &&
          attempt.cardIdentity === current.cardIdentity) ||
        (attempt.failed &&
          hardFraudCodes.has(attempt.failureCode?.toLowerCase() ?? "")))
    ) {
      corroborated.add(purchase.userId);
    }
  }
  const named = new Map<string, CardholderNameEvidence>();
  for (const attempt of recent) {
    const purchase = attempt.highValueSubscription;
    const name = attemptNameEvidence(attempt);
    if (
      purchase &&
      corroborated.has(purchase.userId) &&
      countDistinctCardholders([name]) > 0
    ) {
      named.set(purchase.id, name);
    }
  }
  const names = countDistinctCardholders(named.values());
  return named.has(subject.id) && named.size >= 3 && names >= 2
    ? { payments: named.size, names }
    : undefined;
}

function isInsufficientFunds(attempt: PaymentAttemptObservation): boolean {
  return attempt.failureCode?.toLowerCase() === "insufficient_funds";
}

function isRecentOwnDecline(
  attempt: PaymentAttemptObservation,
  comparedAt: Date,
): boolean {
  const elapsed = comparedAt.getTime() - attempt.attemptedAt.getTime();
  return (
    attempt.failed &&
    !attempt.relatedAccount &&
    elapsed > 0 &&
    elapsed <= ATTEMPT_REVIEW_WINDOW_MINUTES * 60_000
  );
}

function countAttemptCards(
  attempts: readonly PaymentAttemptObservation[],
): number {
  const identities = new Set<string>();
  const aliases = new Set<string>();
  const partial = new Set<string>();
  for (const { cardIdentity, cardDisplayKey } of attempts) {
    if (cardIdentity) {
      identities.add(cardIdentity);
      if (cardDisplayKey) {
        aliases.add(cardDisplayKey);
      }
    } else if (cardDisplayKey) {
      partial.add(cardDisplayKey);
    }
  }
  return (
    identities.size + [...partial].filter((key) => !aliases.has(key)).length
  );
}

/** A quote can show a step down before there is any card authorization. */
export function findLowerAmountAfterInsufficientFunds(
  failures: Iterable<PaymentAttemptObservation>,
  price: PaymentAttemptAmount | undefined,
  comparedAt: Date,
): PaymentAttemptActivity["lowerAfterInsufficientFunds"] {
  if (!price) {
    return undefined;
  }
  const amounts = new Set<number>();
  const higher: PaymentAttemptObservation[] = [];
  for (const attempt of failures) {
    if (
      isRecentOwnDecline(attempt, comparedAt) &&
      isInsufficientFunds(attempt) &&
      attempt.price?.currency === price.currency &&
      attempt.price.amountMinor > price.amountMinor
    ) {
      amounts.add(attempt.price.amountMinor);
      higher.push(attempt);
    }
  }
  return amounts.size
    ? { higherAmounts: amounts.size, cards: countAttemptCards(higher) }
    : undefined;
}

/** A paid card and its provider account must both be verified before crediting recovery. */
export function findRecoveredCardDeclines(
  failures: Iterable<PaymentAttemptObservation>,
  paid: PaymentAttemptObservation | undefined,
): Set<PaymentAttemptObservation> {
  const recovered = new Set<PaymentAttemptObservation>();
  if (
    !paid?.cardIdentity ||
    !paid.providerAccount ||
    paid.failed ||
    paid.open ||
    paid.relatedAccount
  ) {
    return recovered;
  }
  for (const attempt of failures) {
    if (
      !isRecentOwnDecline(attempt, paid.attemptedAt) ||
      attempt.cardIdentity !== paid.cardIdentity ||
      attempt.providerAccount !== paid.providerAccount
    ) {
      continue;
    }
    const code = attempt.failureCode?.toLowerCase() ?? "";
    if (hardFraudCodes.has(code) || isProcessorBlock(code)) {
      return new Set();
    }
    if (
      (softDeclineCodes.has(code) ||
        (isInsufficientFunds(attempt) &&
          paid.price &&
          attempt.price?.currency === paid.price.currency &&
          attempt.price.amountMinor === paid.price.amountMinor)) &&
      areSamePersonNames(
        attemptNameEvidence(attempt),
        attemptNameEvidence(paid),
      ) !== false
    ) {
      recovered.add(attempt);
    }
  }
  return recovered;
}

function comparableAddress(billing: AttemptBilling): string {
  return `${billing.line1 ?? ""} ${billing.postalCode ?? ""}`
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/** What one account entered at its checkouts, with or without a decline. */
export function summarizeCheckoutIdentities(
  entered: readonly AttemptBilling[],
  accountName: string | null | undefined,
): CheckoutIdentities {
  const addresses = new Set(entered.map(comparableAddress).filter(Boolean));
  const countries = new Set(
    entered.map(({ country }) => country).filter(Boolean),
  );
  return {
    addresses: addresses.size,
    countries: countries.size,
    names: countDistinctCardholders(
      entered.map(({ name }) => ({ rawName: name, accountName })),
    ),
  };
}

export function summarizePaymentAttempts(
  attempts: Iterable<PaymentAttemptObservation>,
  observedAt: Date,
  recovered?: ReadonlySet<PaymentAttemptObservation>,
): PaymentAttemptActivity {
  const end = observedAt.getTime();
  const recent = end - ATTEMPT_REVIEW_WINDOW_MINUTES * 60_000;
  const historical = end - CARD_IDENTITY_WINDOW_DAYS * 86_400_000;
  const testing = end - CARD_TESTING_WINDOW_HOURS * 3_600_000;
  const testingNames: CardholderNameEvidence[] = [];
  const testingCards: PaymentAttemptObservation[] = [];
  let failedAttempts24h = 0;
  const failedTestingCards: PaymentAttemptObservation[] = [];
  const failedTestingNames: CardholderNameEvidence[] = [];
  const ownAttempts: PaymentAttemptObservation[] = [];
  const rapidAttempts: PaymentAttemptObservation[] = [];
  const profiles = new Set<string>();
  const allNames: CardholderNameEvidence[] = [];
  const profilesWithNames: {
    providerAccount: string;
    name: CardholderNameEvidence;
  }[] = [];
  const counts: PaymentAttemptActivity = {
    observedAt: end,
    processorBlockedAttempts: 0,
    hardFraudDeclines: 0,
    softDeclines: 0,
    cardProblemDeclines: 0,
    otherDeclines: 0,
    recentCardCount: 0,
    recentWhopAccountCount: 0,
    differentCardholderNames: false,
  };
  for (const attempt of attempts) {
    const at = attempt.attemptedAt.getTime();
    if (at < historical || at > end) {
      continue;
    }
    const nameEvidence = attemptNameEvidence(attempt);
    allNames.push(nameEvidence);
    if (
      at >= recent &&
      !attempt.open &&
      (!attempt.relatedAccount || attempt.sameDevice)
    ) {
      rapidAttempts.push(attempt);
    }
    if (attempt.relatedAccount) {
      continue;
    }
    if (at >= testing) {
      testingNames.push(nameEvidence);
      testingCards.push(attempt);
      if (typeof attempt.whopRiskScore === "number") {
        counts.whopRiskScore24h = Math.max(
          counts.whopRiskScore24h ?? 0,
          attempt.whopRiskScore,
        );
      }
      if (attempt.failed && !recovered?.has(attempt)) {
        failedAttempts24h++;
        failedTestingCards.push(attempt);
        failedTestingNames.push(nameEvidence);
      }
    }
    ownAttempts.push(attempt);
    if (attempt.providerAccount) {
      profiles.add(attempt.providerAccount);
      if (
        !attempt.failed &&
        !attempt.open &&
        (attempt.cardholderName || attempt.cardholderTokens?.length)
      ) {
        const { providerAccount } = attempt;
        if (
          profilesWithNames.some(
            (other) =>
              providerAccount !== other.providerAccount &&
              areSamePersonNames(nameEvidence, other.name) === false,
          )
        ) {
          counts.differentWhopAccountNames = true;
        }
        profilesWithNames.push({ providerAccount, name: nameEvidence });
      }
    }
    if (at < recent || !attempt.failed || recovered?.has(attempt)) {
      continue;
    }
    if (isProcessorBlock(attempt.failureCode)) {
      counts.processorBlockedAttempts++;
    }
    const code = attempt.failureCode?.toLowerCase() ?? "";
    if (hardFraudCodes.has(code)) {
      counts.hardFraudDeclines++;
    } else if (softDeclineCodes.has(code)) {
      counts.softDeclines++;
    } else if (cardProblemCodes.has(code)) {
      counts.cardProblemDeclines++;
    } else {
      counts.otherDeclines++;
    }
  }
  counts.failedAttempts24h = failedAttempts24h;
  counts.failedCardholderNames24h =
    countDistinctCardholders(failedTestingNames);
  counts.failedDistinctCards24h = countAttemptCards(failedTestingCards);
  if (recovered?.size) {
    const insufficientFunds = [...recovered].filter(isInsufficientFunds).length;
    if (insufficientFunds) {
      counts.sameAmountAfterInsufficientFunds = insufficientFunds;
    }
    if (recovered.size > insufficientFunds) {
      counts.sameCardRecovered = recovered.size - insufficientFunds;
    }
  }
  counts.cardholderNames24h = countDistinctCardholders(testingNames);
  counts.distinctCards24h = countAttemptCards(testingCards);
  const rapidCards = countAttemptCards(rapidAttempts);
  if (rapidCards >= RAPID_CARD_MIN_CARDS) {
    counts.rapidCardCount = rapidCards;
  }
  counts.recentCardCount = countAttemptCards(ownAttempts);
  counts.recentWhopAccountCount = profiles.size;
  counts.differentCardholderNames =
    hasMultipleUnrelatedCardholderNames(allNames);
  return counts;
}

export const METHOD_REVIEW_WINDOW_MS = 20 * 60_000;

export interface PaymentMethodObservation {
  paymentId: string;
  checkoutId: string | null;
  observedAt: Date;
  methodAt?: Date;
  submissionAt?: Date;
  method: string | null;
  instrument: string | null;
  methodToken?: string | null;
  /** A weaker key bridges sparse card deliveries without merging fingerprints. */
  displayKey: string | null;
  setup: boolean;
}

function methodFamily(method: string | null): string | null {
  return method === "apple_pay" || method === "google_pay" ? "card" : method;
}

/** One alert for three evidenced instruments/methods, or four attempts across
 * method families when at least one of the instruments was not identifiable. */
export function detectPaymentMethodVelocity(
  observations: readonly PaymentMethodObservation[],
  observedAt: Date,
): boolean {
  const end = observedAt.getTime();
  const recent = observations.filter((observation) => {
    const time = (observation.methodAt ?? observation.observedAt).getTime();
    return (
      observation.observedAt.getTime() <= end &&
      time >= end - METHOD_REVIEW_WINDOW_MS &&
      time <= end
    );
  });
  const resolved = recent.map((entry) => {
    if (entry.instrument || !entry.method) {
      return entry;
    }
    const aliases = new Set(
      recent.flatMap((other) =>
        other.instrument &&
        methodFamily(other.method) === methodFamily(entry.method) &&
        ((entry.methodToken && entry.methodToken === other.methodToken) ||
          (entry.displayKey && entry.displayKey === other.displayKey) ||
          (!entry.methodToken && other.paymentId === entry.paymentId))
          ? [other.instrument]
          : [],
      ),
    );
    return {
      ...entry,
      instrument:
        aliases.size === 1
          ? ([...aliases][0] ?? null)
          : (entry.methodToken ?? null),
    };
  });
  const payments = resolved.filter(({ setup }) => !setup);
  const setups = resolved.filter(({ setup }) => setup);
  const related = (
    left: PaymentMethodObservation,
    right: PaymentMethodObservation,
  ): boolean =>
    left.checkoutId !== null &&
    left.checkoutId === right.checkoutId &&
    left.method === right.method &&
    (!left.instrument ||
      !right.instrument ||
      left.instrument === right.instrument);
  const attempts = [
    ...payments.map((payment) => {
      const setup = setups.find(
        (candidate) => related(payment, candidate) && candidate.instrument,
      );
      return setup && !payment.instrument
        ? { ...payment, instrument: setup.instrument }
        : payment;
    }),
    ...setups.filter(
      (setup) => !payments.some((payment) => related(setup, payment)),
    ),
  ];
  const families = new Set(
    attempts.flatMap(({ method }) => {
      const family = methodFamily(method);
      return family ? [family] : [];
    }),
  );
  const instruments = new Set<string>();
  const knownFamilies = new Set<string>();
  for (const attempt of attempts) {
    const { instrument, displayKey } = attempt;
    const family = methodFamily(attempt.method);
    if (!family) {
      continue;
    }
    const aliases = displayKey
      ? attempts.filter(
          (other) =>
            other.displayKey === displayKey && other.instrument !== null,
        )
      : [];
    const key = instrument ?? aliases[0]?.instrument ?? displayKey;
    if (key) {
      instruments.add(`${family}:${key}`);
      knownFamilies.add(family);
    }
  }
  const minimumInstruments =
    instruments.size +
    [...families].filter((family) => !knownFamilies.has(family)).length;
  const timestamped = new Set(
    attempts
      .filter(({ submissionAt }) => submissionAt)
      .map(({ paymentId }) => paymentId),
  );
  const submitted = new Set(
    attempts.flatMap(({ method, paymentId, submissionAt }) => {
      if (!method || (!submissionAt && timestamped.has(paymentId))) {
        return [];
      }
      return [
        submissionAt ? `${paymentId}:${submissionAt.getTime()}` : paymentId,
      ];
    }),
  );
  return (
    minimumInstruments >= 3 ||
    (families.size >= 2 &&
      minimumInstruments >= 2 &&
      submitted.size >= 4 &&
      attempts.some(
        ({ method, instrument, displayKey }) =>
          method && !instrument && !displayKey,
      ))
  );
}
