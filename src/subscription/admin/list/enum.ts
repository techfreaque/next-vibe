import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/** Summary-card drill: which upcoming change, or recent cancellations, to show. */
export const {
  enum: SubscriptionFocus,
  options: SubscriptionFocusOptions,
  Value: SubscriptionFocusValue,
} = createEnumOptions(scopedTranslation, {
  RENEWING_SOON: "enums.focus.renewingSoon",
  ENDING: "enums.focus.ending",
  CANCELED_RECENTLY: "enums.focus.canceledRecently",
});
