/** What an administrator reads about a failed answer. No server imports. */

import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";

import {
  CUT_OFF_TURNS,
  isContextRefusalCause,
  StreamErrorType,
  TURN_PAUSES,
} from "../../ai-stream/repository/run-state/constants";
import type { AiSummaryTranslationKey } from "../i18n";
import type { Advice, Failure } from "./constants";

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

export type Reason = Extract<
  AiSummaryTranslationKey,
  `failures.reasons.${string}`
>;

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
  [
    /hit your .*limit|quota (?:reached|is ahead|is exhausted)|no current quota/i,
    "failures.reasons.planLimit",
  ],
  [/model is not supported/i, "failures.reasons.notInPlan"],
  [
    /exited: exit|connection to the local agent was lost/i,
    "failures.reasons.agentStopped",
  ],
];

/** Every reason with a sentence of its own. */
export const REASON_KEYS: readonly Reason[] = [
  ...new Set<Reason>([
    ...Object.values(REASONS),
    ...AGENT_REASONS.map(([, reason]) => reason),
    "failures.reasons.timeout",
    "failures.reasons.restart",
    "failures.reasons.unknown",
  ]),
];

/** The reason in a report of an agent, where it is a known one. */
export function agentReasonOf(text: string): Reason | undefined {
  return AGENT_REASONS.find(([pattern]) => pattern.test(text))?.[1];
}

/** Reasons that end without anybody doing something. */
const PASSING: ReadonlySet<Reason> = new Set<Reason>([
  "failures.reasons.busy",
  "failures.reasons.connection",
  "failures.reasons.timeout",
  "failures.reasons.planLimit",
  "failures.reasons.agentStopped",
]);

const ADVICE_OF: Partial<Record<Reason, Advice>> = {
  // The turn is over and the server is back: another model changes nothing.
  "failures.reasons.restart": "passed",
  "failures.reasons.notInPlan": "agentAccount",
  "failures.reasons.notSaved": "errorLog",
};

/** The next step of an administrator. */
export function adviceFor(
  failure: Failure,
  reason: Reason | undefined,
  /** Null: no model was stored, so there is none to replace. */
  model: string | null,
): Advice {
  if (reason && PASSING.has(reason)) {
    return "wait";
  }
  if (reason && ADVICE_OF[reason]) {
    return ADVICE_OF[reason];
  }
  if (failure === "account") {
    return "account";
  }
  return model ? "otherModel" : "errorLog";
}

/** Whether somebody has to do something, or it ends by itself. */
export function needsPerson(advice: Advice): boolean {
  return advice !== "passed" && advice !== "wait";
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
