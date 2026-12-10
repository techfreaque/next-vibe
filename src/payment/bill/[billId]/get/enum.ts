import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/** Where a bill stands against a bank payment that is already booked. */
export const {
  enum: ExistingBookingState,
  options: ExistingBookingStateOptions,
  Value: ExistingBookingStateValue,
} = createEnumOptions(scopedTranslation, {
  /** The bill is the evidence of that booking; nothing was posted twice. */
  LINKED: "enums.existingBooking.LINKED",
  /** Approving attaches the bill to the one matching booking. */
  ON_APPROVAL: "enums.existingBooking.ON_APPROVAL",
  /** Several booked payments match; approval needs a pick. */
  CHOOSE: "enums.existingBooking.CHOOSE",
});

export const ExistingBookingStateDB = [
  ExistingBookingState.LINKED,
  ExistingBookingState.ON_APPROVAL,
  ExistingBookingState.CHOOSE,
] as const;
