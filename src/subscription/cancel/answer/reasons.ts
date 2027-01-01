/**
 * The question after a cancellation: which reasons stand on the page, what is
 * asked next and which ones point to a fault of ours. Pure and client-safe.
 */

import {
  CancellationReason,
  type CancellationReasonValue,
} from "@/subscription/enum";

type Reason = typeof CancellationReasonValue;

/** On the page in changing order, so that the first one is not always picked. */
const ASKED_REASONS = [
  CancellationReason.TOO_EXPENSIVE,
  CancellationReason.LOW_QUALITY,
  CancellationReason.REFUSED,
  CancellationReason.TECHNICAL_ISSUES,
  CancellationReason.MISSING_FEATURES,
  CancellationReason.MEDIA_QUALITY,
  CancellationReason.UNUSED,
  CancellationReason.JUST_TESTING,
  CancellationReason.RENEWAL_ONLY,
  CancellationReason.SWITCHING_SERVICE,
] as const;

/** Rare ones: they open under "something else". */
export const MORE_REASONS = [
  CancellationReason.PAYMENT_TROUBLE,
  CancellationReason.PRIVACY,
  CancellationReason.TAKING_BREAK,
  CancellationReason.TOO_COMPLEX,
] as const;

export type AskedReason =
  | (typeof ASKED_REASONS)[number]
  | (typeof MORE_REASONS)[number]
  | typeof CancellationReason.OTHER;

/** Every reason the page can save. */
export const ANSWER_REASONS = [
  ...ASKED_REASONS,
  ...MORE_REASONS,
  CancellationReason.OTHER,
] as const;

/** Something of ours was broken: worth a look at the account. */
const FAULT_REASONS: readonly Reason[] = [
  CancellationReason.REFUSED,
  CancellationReason.TECHNICAL_ISSUES,
  CancellationReason.PAYMENT_TROUBLE,
];

export function pointsToFault(reasons: readonly Reason[]): boolean {
  return reasons.some((reason) => FAULT_REASONS.includes(reason));
}

/** Reasons only older answers and the payment providers use. */
const FOLDED: Partial<Record<Reason, AskedReason>> = {
  [CancellationReason.CUSTOMER_SERVICE]: CancellationReason.OTHER,
  [CancellationReason.BAD_EXPERIENCE]: CancellationReason.OTHER,
};

function isAsked(reason: Reason): reason is AskedReason {
  return ANSWER_REASONS.some((one) => one === reason);
}

/** An older reason as the page and the figures name it today. */
export function askedReason(reason: Reason): AskedReason {
  return isAsked(reason)
    ? reason
    : (FOLDED[reason] ?? CancellationReason.OTHER);
}

/** Names the reason in links, test ids and translation keys. */
export const REASON_KEYS = {
  [CancellationReason.TOO_EXPENSIVE]: "tooExpensive",
  [CancellationReason.LOW_QUALITY]: "lowQuality",
  [CancellationReason.REFUSED]: "refused",
  [CancellationReason.TECHNICAL_ISSUES]: "technicalIssues",
  [CancellationReason.MISSING_FEATURES]: "missingFeatures",
  [CancellationReason.MEDIA_QUALITY]: "mediaQuality",
  [CancellationReason.UNUSED]: "unused",
  [CancellationReason.JUST_TESTING]: "justTesting",
  [CancellationReason.RENEWAL_ONLY]: "renewalOnly",
  [CancellationReason.SWITCHING_SERVICE]: "switchingService",
  [CancellationReason.PAYMENT_TROUBLE]: "paymentTrouble",
  [CancellationReason.PRIVACY]: "privacy",
  [CancellationReason.TAKING_BREAK]: "takingBreak",
  [CancellationReason.TOO_COMPLEX]: "tooComplex",
  [CancellationReason.OTHER]: "other",
} as const satisfies Record<AskedReason, string>;

export function reasonFromKey(
  key: string | undefined,
): AskedReason | undefined {
  return ANSWER_REASONS.find((reason) => REASON_KEYS[reason] === key);
}

/** The reason the plan itself carries: "something else" only without a better one. */
export function mainReason(
  reasons: readonly AskedReason[],
): AskedReason | undefined {
  return (
    reasons.find((reason) => reason !== CancellationReason.OTHER) ?? reasons[0]
  );
}

/** FNV-1a: the same order for one cancellation in the page and in the mail. */
function rank(seed: string): number {
  let hash = 0x811c9dc5;
  for (let index = 0; index < seed.length; index += 1) {
    hash = Math.imul(hash ^ seed.charCodeAt(index), 0x01000193);
  }
  hash = Math.imul(hash ^ (hash >>> 15), 0x85ebca6b);
  return (hash ^ (hash >>> 13)) >>> 0;
}

/** The reasons in the order of this cancellation, "something else" last. */
export function reasonsInOrder(cancellationId: string): AskedReason[] {
  return [
    ...ASKED_REASONS.toSorted(
      (left, right) =>
        rank(`${cancellationId}:${left}`) - rank(`${cancellationId}:${right}`),
    ),
    CancellationReason.OTHER,
  ];
}

export const OTHER_AIS = [
  "ChatGPT",
  "Claude",
  "Gemini",
  "Grok",
  "Venice",
] as const;

/**
 * What was too expensive, besides the models this customer paid for. The mail
 * link works without an account and cannot name those: it asks for "answers".
 */
export const COST_CHOICES = ["answers", "pictures", "videos", "plan"] as const;

/** One tap after the reason, named by its translation key. */
export const CHOICES = {
  [CancellationReason.TECHNICAL_ISSUES]: ["slow", "error", "cutOff"],
  [CancellationReason.MEDIA_QUALITY]: ["notAsAsked", "looksBad", "failed"],
  [CancellationReason.JUST_TESTING]: ["yes", "partly", "no"],
  [CancellationReason.RENEWAL_ONLY]: ["eachTime", "noSurprise", "creditsLeft"],
  [CancellationReason.MISSING_FEATURES]: ["memory", "tasks", "app", "model"],
  [CancellationReason.UNUSED]: ["onlyOnce", "freeEnough", "otherAi", "noIdea"],
} as const;

/** The choices are the models this customer used. */
export const MODEL_QUESTIONS: readonly AskedReason[] = [
  CancellationReason.REFUSED,
  CancellationReason.LOW_QUALITY,
];

/** Yes or no: a second tap replaces the first. */
export function takesOneChoice(reason: AskedReason): boolean {
  return reason === CancellationReason.JUST_TESTING;
}
