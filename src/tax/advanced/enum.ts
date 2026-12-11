import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

export const { enum: CapitalGoodKind, options: capitalGoodKindOptions } =
  createEnumOptions(scopedTranslation, {
    MOVABLE: "kind.MOVABLE",
    IMMOVABLE: "kind.IMMOVABLE",
  });
export const capitalGoodKinds = [
  CapitalGoodKind.MOVABLE,
  CapitalGoodKind.IMMOVABLE,
] as const;

export const { enum: AdvanceFrequency, options: advanceFrequencyOptions } =
  createEnumOptions(scopedTranslation, {
    NONE: "frequency.NONE",
    QUARTERLY: "frequency.QUARTERLY",
    MONTHLY: "frequency.MONTHLY",
  });
export const advanceFrequencies = [
  AdvanceFrequency.NONE,
  AdvanceFrequency.QUARTERLY,
  AdvanceFrequency.MONTHLY,
] as const;
