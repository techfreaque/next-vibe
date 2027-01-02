/**
 * Over-measuring rules of a measurement sheet. Openings up to the size named
 * are not deducted. Only rules a public source states: the figures of
 * VOB/C section 5 as summarised by bauprofessor.de (the norm text itself is
 * sold by DIN). A sheet has none unless somebody chooses one.
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "../i18n";

export const {
  enum: OverMeasureRule,
  options: OverMeasureRuleOptions,
  Value: OverMeasureRuleValue,
} = createEnumOptions(scopedTranslation, {
  NONE: "measurement.rules.none",
  VOB_PLASTER: "measurement.rules.vobPlaster",
  VOB_PAINT: "measurement.rules.vobPaint",
  VOB_TILES: "measurement.rules.vobTiles",
});

export const OverMeasureRuleDB = [
  OverMeasureRule.NONE,
  OverMeasureRule.VOB_PLASTER,
  OverMeasureRule.VOB_PAINT,
  OverMeasureRule.VOB_TILES,
] as const;

/** Largest single opening in m² that stays in, per rule. */
export const OVER_MEASURE_LIMIT: Record<
  (typeof OverMeasureRuleDB)[number],
  number
> = {
  [OverMeasureRule.NONE]: 0,
  [OverMeasureRule.VOB_PLASTER]: 2.5,
  [OverMeasureRule.VOB_PAINT]: 2.5,
  [OverMeasureRule.VOB_TILES]: 0.1,
};
