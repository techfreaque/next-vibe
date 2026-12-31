/** What an administrator reads about a failed answer. No server imports. */

import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";

import {
  CUT_OFF_TURNS,
  isContextRefusalCause,
  StreamErrorType,
  TURN_PAUSES,
} from "../../ai-stream/repository/run-state/constants";
import type { AiSummaryTranslationKey } from "../i18n";
import type { Failure } from "./constants";

const { PAYMENT_REQUIRED } = ErrorResponseTypes;
/** A task reached the credit cap a person gave it. */
const BUDGET_CAUSE = "abort:budget_exceeded";

/** What is stored with a failed answer. Old rows hold only a part of it. */
export interface StoredFailure {
  errorType: string | null;
  key: string | null;
  cause: string | null;
}

/** Null where nothing failed: a pause, a stop, a limit, a text that is too long. */
export function failureOf({
  errorType,
  key,
  cause,
}: StoredFailure): Failure | null {
  if (
    errorType === String(PAYMENT_REQUIRED.errorCode) ||
    errorType === PAYMENT_REQUIRED.errorKey ||
    key === PAYMENT_REQUIRED.errorKey ||
    cause === BUDGET_CAUSE ||
    isContextRefusalCause(cause) ||
    (errorType !== null &&
      (TURN_PAUSES.has(errorType) || CUT_OFF_TURNS.has(errorType)))
  ) {
    return null;
  }
  if (errorType === StreamErrorType.PROVIDER_ACCOUNT_HELD) {
    return "account";
  }
  return errorType === StreamErrorType.CONTENT_FILTERED || errorType === "422"
    ? "refused"
    : "error";
}

type Reason = Extract<AiSummaryTranslationKey, `failures.reasons.${string}`>;

/** Causes are the keys of the message the person saw (ai-stream i18n). */
const REASONS: Record<string, Reason> = {
  "errors.providerAccountHeld": "failures.reasons.account",
  "errors.providerCreditsUnavailable": "failures.reasons.account",
  "errors.providerModelFamilyPaused": "failures.reasons.paused",
  "errors.providerModelDown": "failures.reasons.modelDown",
  "errors.modelUnavailable": "failures.reasons.modelDown",
  "errors.providerBusy": "failures.reasons.busy",
  "errors.rateLimitExceeded": "failures.reasons.busy",
  "errors.upstreamConnectionClosed": "failures.reasons.connection",
  "errors.connectionFailed": "failures.reasons.connection",
  "errors.noResponse": "failures.reasons.empty",
  "errors.emptyAnswer": "failures.reasons.empty",
  "errors.emptyAnswerBilled": "failures.reasons.empty",
  "errors.emptyAnswerFree": "failures.reasons.empty",
  "errors.outputLimitBeforeAnswer": "failures.reasons.outputLimit",
  "errors.outputLimitBeforeAnswerBilled": "failures.reasons.outputLimit",
  "errors.outputLimitBeforeAnswerFree": "failures.reasons.outputLimit",
  "errors.reasoningBudgetExhausted": "failures.reasons.outputLimit",
  "errors.invalidRequest": "failures.reasons.invalid",
  "errors.contentFiltered": "failures.reasons.refused",
  "errors.answerNotSaved": "failures.reasons.notSaved",
};

/** What a person's own coding agent reports, in its own English. */
const AGENT_REASONS: readonly (readonly [RegExp, Reason])[] = [
  [/hit your .*limit/i, "failures.reasons.planLimit"],
  [/model is not supported/i, "failures.reasons.notInPlan"],
];

/** The reason in a report of an agent, where it is a known one. */
export function agentReasonOf(text: string): Reason | undefined {
  return AGENT_REASONS.find(([pattern]) => pattern.test(text))?.[1];
}

type Advice = Extract<AiSummaryTranslationKey, `failures.advice.${string}`>;

/** Reasons that end without anybody doing something. */
const PASSING: ReadonlySet<Reason> = new Set<Reason>([
  "failures.reasons.busy",
  "failures.reasons.connection",
  "failures.reasons.timeout",
  "failures.reasons.planLimit",
]);

/** The next step of an administrator. */
export function adviceFor(
  failure: Failure,
  reason: Reason | undefined,
): Advice {
  // The turn is over and the server is back: another model changes nothing.
  if (reason === "failures.reasons.restart") {
    return "failures.advice.passed";
  }
  if (reason && PASSING.has(reason)) {
    return "failures.advice.wait";
  }
  return failure === "account"
    ? "failures.advice.account"
    : "failures.advice.otherModel";
}

/** Undefined: no cause was stored that says more than "it failed". */
export function reasonOf({
  errorType,
  cause,
}: Pick<StoredFailure, "errorType" | "cause">): Reason | undefined {
  if (cause !== null && Object.hasOwn(REASONS, cause)) {
    return REASONS[cause];
  }
  switch (errorType) {
    case StreamErrorType.PROVIDER_ACCOUNT_HELD:
      return "failures.reasons.account";
    case StreamErrorType.CONTENT_FILTERED:
      return "failures.reasons.refused";
    case StreamErrorType.TIMEOUT_ERROR:
      return "failures.reasons.timeout";
    case StreamErrorType.STREAM_OWNER_LOST:
      return "failures.reasons.restart";
    default:
      return undefined;
  }
}
