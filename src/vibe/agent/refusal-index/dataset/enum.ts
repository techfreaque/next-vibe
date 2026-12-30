import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "../i18n";

/** Outcome of one publish run. */
export const {
  enum: DatasetPublishStatus,
  options: DatasetPublishStatusOptions,
  Value: DatasetPublishStatusValue,
} = createEnumOptions(scopedTranslation, {
  PUBLISHED: "dataset.status.published",
  UNCHANGED: "dataset.status.unchanged",
  WOULD_PUBLISH: "dataset.status.wouldPublish",
  NOT_CONFIGURED: "dataset.status.notConfigured",
  NOT_PRODUCTION: "dataset.status.notProduction",
});
