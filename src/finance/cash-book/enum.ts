import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

export const {
  enum: CashAction,
  options: CashActionOptions,
  Value: CashActionValue,
} = createEnumOptions(scopedTranslation, {
  OPEN: "actions.open",
  IN: "actions.in",
  OUT: "actions.out",
});

export const CashDirectionDB = [CashAction.IN, CashAction.OUT] as const;
