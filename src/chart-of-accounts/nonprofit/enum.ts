/**
 * Non-profit accounting enums. Values are translation keys.
 *
 * Activity spheres differ by country (see profile.ts); one enum holds them
 * all so statements and settings share the labels.
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

export const {
  enum: NonprofitSphere,
  options: NonprofitSphereOptions,
  Value: NonprofitSphereValue,
} = createEnumOptions(scopedTranslation, {
  MAIN: "enums.sphere.main",
  BUSINESS: "enums.sphere.business",
  IDEAL: "enums.sphere.ideal",
  ASSET_MANAGEMENT: "enums.sphere.assetManagement",
  PURPOSE_OPERATION: "enums.sphere.purposeOperation",
  COMMERCIAL: "enums.sphere.commercial",
  STATUTORY_UNPAID: "enums.sphere.statutoryUnpaid",
  STATUTORY_PAID: "enums.sphere.statutoryPaid",
  MISSION: "enums.sphere.mission",
  TRADING: "enums.sphere.trading",
});
export const NonprofitSphereDB = [
  NonprofitSphere.MAIN,
  NonprofitSphere.BUSINESS,
  NonprofitSphere.IDEAL,
  NonprofitSphere.ASSET_MANAGEMENT,
  NonprofitSphere.PURPOSE_OPERATION,
  NonprofitSphere.COMMERCIAL,
  NonprofitSphere.STATUTORY_UNPAID,
  NonprofitSphere.STATUTORY_PAID,
  NonprofitSphere.MISSION,
  NonprofitSphere.TRADING,
] as const;
export type NonprofitSphereType = typeof NonprofitSphereValue;

/** Checks shown with the statements. */
export const {
  enum: NonprofitControl,
  options: NonprofitControlOptions,
  Value: NonprofitControlValue,
} = createEnumOptions(
  scopedTranslation,
  {
    NOT_MARKED: "enums.control.notMarked",
    SPHERE_WITHOUT_DIMENSION: "enums.control.sphereWithoutDimension",
    TAXABLE_PROFIT: "enums.control.taxableProfit",
    THRESHOLD_EXCEEDED: "enums.control.thresholdExceeded",
    NOT_BALANCED: "enums.control.notBalanced",
    NO_COUNTRY_PROFILE: "enums.control.noCountryProfile",
  },
  {
    NOT_MARKED: "warning",
    SPHERE_WITHOUT_DIMENSION: "warning",
    TAXABLE_PROFIT: "info",
    THRESHOLD_EXCEEDED: "danger",
    NOT_BALANCED: "danger",
    NO_COUNTRY_PROFILE: "info",
  },
);
export const NonprofitControlDB = [
  NonprofitControl.NOT_MARKED,
  NonprofitControl.SPHERE_WITHOUT_DIMENSION,
  NonprofitControl.TAXABLE_PROFIT,
  NonprofitControl.THRESHOLD_EXCEEDED,
  NonprofitControl.NOT_BALANCED,
  NonprofitControl.NO_COUNTRY_PROFILE,
] as const;
export type NonprofitControlType = typeof NonprofitControlValue;
