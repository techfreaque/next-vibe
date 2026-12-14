import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/** What we did with a held card payment. */
export const { enum: HoldDecision, Value: HoldDecisionValue } =
  createEnumOptions(scopedTranslation, {
    CAPTURE: "decision.capture",
    VOID: "decision.void",
  });
export const HoldDecisionDB = [
  HoldDecision.CAPTURE,
  HoldDecision.VOID,
] as const;

/** Why: our score, or a fallback that always captures. */
export const { enum: HoldReason, Value: HoldReasonValue } = createEnumOptions(
  scopedTranslation,
  {
    SCORE: "reason.score",
    SCORING_FAILED: "reason.scoringFailed",
    NO_CHECKOUT: "reason.noCheckout",
  },
);
export const HoldReasonDB = [
  HoldReason.SCORE,
  HoldReason.SCORING_FAILED,
  HoldReason.NO_CHECKOUT,
] as const;

/** What happened at Whop. */
export const { enum: HoldOutcome, Value: HoldOutcomeValue } = createEnumOptions(
  scopedTranslation,
  {
    PENDING: "outcome.pending",
    CAPTURED: "outcome.captured",
    VOIDED: "outcome.voided",
    /** Whop captured first (automatic capture) before our void. */
    CAPTURED_BEFORE_VOID: "outcome.capturedBeforeVoid",
    /** The hold was released elsewhere before our capture. */
    RELEASED_BEFORE_CAPTURE: "outcome.releasedBeforeCapture",
  },
);
export const HoldOutcomeDB = [
  HoldOutcome.PENDING,
  HoldOutcome.CAPTURED,
  HoldOutcome.VOIDED,
  HoldOutcome.CAPTURED_BEFORE_VOID,
  HoldOutcome.RELEASED_BEFORE_CAPTURE,
] as const;

/** What applying our rule set changes at Whop. */
export const { enum: WhopRuleChange, Value: WhopRuleChangeValue } =
  createEnumOptions(scopedTranslation, {
    CREATE: "change.create",
    REPLACE: "change.replace",
    UNCHANGED: "change.unchanged",
  });
export const WhopRuleChangeDB = [
  WhopRuleChange.CREATE,
  WhopRuleChange.REPLACE,
  WhopRuleChange.UNCHANGED,
] as const;
