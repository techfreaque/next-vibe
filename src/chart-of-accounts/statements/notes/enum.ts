import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

export const {
  enum: StatementNoteStatus,
  options: StatementNoteStatusOptions,
  Value: StatementNoteStatusValue,
} = createEnumOptions(scopedTranslation, {
  DRAFT: "status.draft",
  REVIEWED: "status.reviewed",
});

export const StatementNoteStatusDB = [
  StatementNoteStatus.DRAFT,
  StatementNoteStatus.REVIEWED,
] as const;
