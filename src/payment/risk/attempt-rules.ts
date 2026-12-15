import {
  ATTEMPT_REVIEW_WINDOW_MINUTES,
  CARD_IDENTITY_WINDOW_DAYS,
  CARD_TESTING_WINDOW_HOURS,
  type PaymentAttemptActivity,
} from "./attempt-activity";
import {
  areSamePersonNames,
  type CardholderNameEvidence,
  countDistinctCardholders,
  hasMultipleUnrelatedCardholderNames,
} from "./card-identity/names";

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

export function isProcessorBlock(code: string | null): boolean {
  return code !== null && processorBlockCodes.has(code.toLowerCase());
}

export interface PaymentAttemptObservation {
  attemptedAt: Date;
  cardIdentity: string | null | undefined;
  providerAccount: string | null | undefined;
  cardholderKey: string | null | undefined;
  cardholderTokens?: readonly string[];
  /** In-memory name evidence for comparison and internal mail. */
  cardholderName?: string | null;
  failureCode: string | null;
  failed: boolean;
  /** True for open/pending/processing attempts (not yet paid or declined). */
  open?: boolean;
  /** True when observed on a related account rather than the subject account itself. */
  relatedAccount?: boolean;
}

function attemptNameEvidence(
  attempt: PaymentAttemptObservation,
): CardholderNameEvidence {
  return {
    rawName: attempt.cardholderName,
    tokens: attempt.cardholderTokens,
    key: attempt.cardholderKey,
  };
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
  const paidAt = paid.attemptedAt.getTime();
  for (const attempt of failures) {
    const elapsed = paidAt - attempt.attemptedAt.getTime();
    if (
      !attempt.failed ||
      attempt.relatedAccount ||
      elapsed <= 0 ||
      elapsed > ATTEMPT_REVIEW_WINDOW_MINUTES * 60_000 ||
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
      (code === "insufficient_funds" || softDeclineCodes.has(code)) &&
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
  let failedAttempts24h = 0;
  const cards = new Set<string>();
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
    if (attempt.relatedAccount) {
      continue;
    }
    if (at >= testing) {
      testingNames.push(nameEvidence);
      if (attempt.failed && !recovered?.has(attempt)) {
        failedAttempts24h++;
      }
    }
    if (attempt.cardIdentity) {
      cards.add(attempt.cardIdentity);
    }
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
  if (recovered?.size) {
    counts.sameCardRecovered = recovered.size;
  }
  counts.cardholderNames24h = countDistinctCardholders(testingNames);
  counts.recentCardCount = cards.size;
  counts.recentWhopAccountCount = profiles.size;
  counts.differentCardholderNames =
    hasMultipleUnrelatedCardholderNames(allNames);
  return counts;
}
