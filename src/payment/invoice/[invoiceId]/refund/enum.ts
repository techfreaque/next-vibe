import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/** What happens with money a customer paid beyond the invoice. */
export const {
  enum: CustomerCreditUse,
  options: CustomerCreditUseOptions,
  Value: CustomerCreditUseValue,
} = createEnumOptions(scopedTranslation, {
  PAY_BACK: "enums.use.payBack",
  NEXT_INVOICE: "enums.use.nextInvoice",
});
