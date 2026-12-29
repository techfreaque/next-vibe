import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import type { GrowthExperimentId } from "./constants";
import { scopedTranslation } from "./i18n";

export const {
  enum: ExperimentFilter,
  options: ExperimentFilterOptions,
  Value: ExperimentFilterValue,
} = createEnumOptions(scopedTranslation, {
  ALL: "enums.experiment.all",
  MODEL_STARTER_V1: "enums.experiment.modelStarterV1",
  PRICING_GUEST_SIGNUP_V1: "enums.experiment.pricingGuestSignupV1",
  LOW_CREDIT_PACK_NUDGE_V1: "enums.experiment.lowCreditPackNudgeV1",
  GUEST_CREDIT_WALL_V1: "enums.experiment.guestCreditWallV1",
});

export const ExperimentFilterById: Record<
  GrowthExperimentId,
  typeof ExperimentFilterValue
> = {
  "model-starter-v1": ExperimentFilter.MODEL_STARTER_V1,
  "pricing-guest-signup-v1": ExperimentFilter.PRICING_GUEST_SIGNUP_V1,
  "low-credit-pack-nudge-v1": ExperimentFilter.LOW_CREDIT_PACK_NUDGE_V1,
  "guest-credit-wall-v1": ExperimentFilter.GUEST_CREDIT_WALL_V1,
};

export const {
  enum: ExperimentGateStatus,
  options: ExperimentGateStatusOptions,
  Value: ExperimentGateStatusValue,
} = createEnumOptions(scopedTranslation, {
  UNDERPOWERED: "enums.gateStatus.underpowered",
  INSTRUMENTATION_ALERT: "enums.gateStatus.instrumentationAlert",
  WINNER: "enums.gateStatus.winner",
  RETIRE: "enums.gateStatus.retire",
  KEEP_RUNNING: "enums.gateStatus.keepRunning",
});
