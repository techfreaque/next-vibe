import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

export const {
  enum: RetentionReview,
  options: RetentionReviewOptions,
  Value: RetentionReviewValue,
} = createEnumOptions(scopedTranslation, {
  JURISDICTION: "retention.jurisdiction",
  DATE: "retention.date",
  CATEGORY: "retention.category",
  EXTENSIONS: "retention.extensions",
});

export const RetentionReviewDB = [
  RetentionReview.JURISDICTION,
  RetentionReview.DATE,
  RetentionReview.CATEGORY,
  RetentionReview.EXTENSIONS,
] as const;
