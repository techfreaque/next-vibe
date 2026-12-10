import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/** How an approved bill reached the books. */
export const {
  enum: BillSettlement,
  options: BillSettlementOptions,
  Value: BillSettlementValue,
} = createEnumOptions(scopedTranslation, {
  /** Posted to accounts payable, paid later. */
  LEDGER: "enums.billSettlement.LEDGER",
  /** Its bank payment was already booked; the bill is that booking's evidence. */
  EXISTING_BOOKING: "enums.billSettlement.EXISTING_BOOKING",
});

export const BillSettlementDB = [
  BillSettlement.LEDGER,
  BillSettlement.EXISTING_BOOKING,
] as const;
