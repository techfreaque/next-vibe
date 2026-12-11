/**
 * Landed cost enums. Stored values are the translation keys.
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/** How the cost is spread over the lots. */
export const { enum: LandedCostMethod, options: LandedCostMethodOptions } =
  createEnumOptions(scopedTranslation, {
    VALUE: "enums.method.value",
    QUANTITY: "enums.method.quantity",
    WEIGHT: "enums.method.weight",
  });
export const LandedCostMethodDB = [
  LandedCostMethod.VALUE,
  LandedCostMethod.QUANTITY,
  LandedCostMethod.WEIGHT,
] as const;
export type LandedCostMethodValue = (typeof LandedCostMethodDB)[number];
