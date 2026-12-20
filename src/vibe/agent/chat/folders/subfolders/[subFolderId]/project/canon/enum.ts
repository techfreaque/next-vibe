import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

export const { enum: CanonKind, options: CanonKindOptions } = createEnumOptions(
  scopedTranslation,
  {
    CHARACTER: "kind.character",
    RELATIONSHIP: "kind.relationship",
    WORLD: "kind.world",
    TIMELINE: "kind.timeline",
  },
);
export const CanonKindDB = [
  CanonKind.CHARACTER,
  CanonKind.RELATIONSHIP,
  CanonKind.WORLD,
  CanonKind.TIMELINE,
] as const;

export const { enum: StoryDetail, options: StoryDetailOptions } =
  createEnumOptions(scopedTranslation, {
    BRIEF: "detail.brief",
    DETAILED: "detail.detailed",
  });
export const StoryDetailDB = [StoryDetail.BRIEF, StoryDetail.DETAILED] as const;

export const { enum: StoryRetention, options: StoryRetentionOptions } =
  createEnumOptions(scopedTranslation, {
    KEEP: "retention.keep",
    REVIEW_ONLY: "retention.reviewOnly",
  });
export const StoryRetentionDB = [
  StoryRetention.KEEP,
  StoryRetention.REVIEW_ONLY,
] as const;
