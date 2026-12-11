/**
 * Ledger trend and forecast enums. Values are translation keys.
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

export const {
  enum: TrendDirection,
  options: TrendDirectionOptions,
  Value: TrendDirectionValue,
} = createEnumOptions(scopedTranslation, {
  UP: "enums.direction.up",
  DOWN: "enums.direction.down",
  FLAT: "enums.direction.flat",
});
export const TrendDirectionDB = [
  TrendDirection.UP,
  TrendDirection.DOWN,
  TrendDirection.FLAT,
] as const;

export const {
  enum: ForecastMethod,
  options: ForecastMethodOptions,
  Value: ForecastMethodValue,
} = createEnumOptions(scopedTranslation, {
  LINEAR: "enums.method.linear",
  SEASONAL: "enums.method.seasonal",
  AVERAGE: "enums.method.average",
});
export const ForecastMethodDB = [
  ForecastMethod.LINEAR,
  ForecastMethod.SEASONAL,
  ForecastMethod.AVERAGE,
] as const;

export type TrendDirectionType = typeof TrendDirectionValue;
export type ForecastMethodType = typeof ForecastMethodValue;
